// controllers/adminController.js

// FIX 1: Import Sequelize and Op directly from the 'sequelize' package
const { Sequelize, Op } = require("sequelize"); 
const { User, Store, Rating } = require("../models");
const bcrypt = require("bcryptjs");

// Helper function for password validation
const validatePassword = (password) => {
    // 8-16 characters, must include at least one uppercase letter and one special character
    const regex = /^(?=.*[A-Z])(?=.*[!@#$%^&*])(?=.{8,16}$)/;
    return regex.test(password);
};

// --- System Administrator Functionalities ---

// @desc    Get dashboard statistics
// @route   GET /api/admin/dashboard
// @access  ADMIN
exports.dashboard = async (req, res) => {
    try {
        const totalUsers = await User.count();
        const totalStores = await Store.count();
        const totalRatings = await Rating.count();

        res.json({ totalUsers, totalStores, totalRatings });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// @desc    Add a new user (ADMIN, NORMAL, STORE_OWNER)
// @route   POST /api/admin/add-user
// @access  ADMIN
exports.addUser = async (req, res) => {
    try {
        const { name, email, address, password, role } = req.body;
        
        // 1. Password Validation Check (REQUIRED)
        if (!validatePassword(password)) {
            return res.status(400).json({ 
                message: "Password must be 8-16 characters, include at least one uppercase letter and one special character." 
            });
        }

        // 2. Check existence
        const existing = await User.findOne({ where: { email } });
        if (existing) return res.status(400).json({ message: "Email already exists" });

        // 3. Hash password
        const hash = await bcrypt.hash(password, 10);

        // 4. Create User (Sequelize model handles Name/Address/Email format validation)
        const user = await User.create({
            name, email, address, password: hash, role
        });

        res.status(201).json({ message: "User created successfully", user });
    } catch (err) {
        // Handle Sequelize Validation Errors (e.g., Min/Max length violations)
        if (err.name === 'SequelizeValidationError') {
            const messages = err.errors.map(e => e.message);
            return res.status(400).json({ message: messages.join(', ') });
        }
        res.status(500).json({ message: err.message });
    }
};

// @desc    Add a new store and assign a Store Owner
// @route   POST /api/admin/add-store
// @access  ADMIN
exports.addStore = async (req, res) => {
    try {
        const { name, email, address, ownerId } = req.body; 

        // 1. Check if store already exists
        const exists = await Store.findOne({ where: { email } });
        if (exists) return res.status(400).json({ message: "Store with this email already exists" });

        // 2. Check if owner exists and has the correct role
        const owner = await User.findOne({ 
            where: { id: ownerId, role: 'STORE_OWNER' } 
        });
        if (!owner) {
            return res.status(400).json({ message: "Invalid Owner ID or User is not a Store Owner" });
        }

        // 3. Check if owner already owns a store (One owner, one store constraint)
        const storeExists = await Store.findOne({ where: { ownerId } });
        if (storeExists) {
            return res.status(400).json({ message: "This owner is already assigned to a store." });
        }

        const store = await Store.create({ name, email, address, ownerId });

        res.status(201).json({ message: "Store created and assigned to owner", store });
    } catch (err) {
        // Handle Sequelize Validation Errors
        if (err.name === 'SequelizeValidationError') {
            const messages = err.errors.map(e => e.message);
            return res.status(400).json({ message: messages.join(', ') });
        }
        res.status(500).json({ message: err.message });
    }
};

// @desc    List all users with filtering and sorting
// @route   GET /api/admin/users
// @access  ADMIN
exports.getUsers = async (req, res) => {
    try {
        const { name, email, address, role, sortBy = 'id', sortOrder = 'ASC' } = req.query;

        const where = {};
        
        // Dynamic search/filter based on partial matches
        if (name) where.name = { [Op.like]: `%${name}%` };
        if (email) where.email = { [Op.like]: `%${email}%` };
        if (address) where.address = { [Op.like]: `%${address}%` };
        if (role) where.role = role;

        const users = await User.findAll({ 
            where,
            order: [[sortBy, sortOrder.toUpperCase()]], // Sorting
            attributes: ['id', 'name', 'email', 'address', 'role'] 
        });

        res.json(users);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// @desc    List all stores with filtering
// @route   GET /api/admin/stores
// @access  ADMIN
exports.getStores = async (req, res) => {
    try {
        const { name, email, address, sortBy = 'id', sortOrder = 'ASC' } = req.query;

        const where = {};
        if (name) where.name = { [Op.like]: `%${name}%` };
        if (email) where.email = { [Op.like]: `%${email}%` };
        if (address) where.address = { [Op.like]: `%${address}%` };

        // Fetch stores and their owners to include Name, Email, Address, Rating
        const stores = await Store.findAll({ 
            where,
            order: [[sortBy, sortOrder.toUpperCase()]],
            include: [{
                model: User,
                as: 'owner',
                attributes: ['id', 'name', 'email'] // Include owner details
            }]
        });

        // Map and include overall rating for each store
        const storesWithRating = await Promise.all(stores.map(async (store) => {
            const result = await Rating.findOne({
                attributes: [
                    [Sequelize.fn('AVG', Sequelize.col('rating')), 'overallRating']
                ],
                where: { storeId: store.id }
            });

            return {
                id: store.id,
                name: store.name,
                email: store.email,
                address: store.address,
                // Attach the calculated rating
                rating: result ? parseFloat(result.getDataValue('overallRating')).toFixed(2) : 0, 
                owner: store.owner ? store.owner.name : 'Unassigned'
            };
        }));


        res.json(storesWithRating);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};


// @desc    Get details of a specific user
// @route   GET /api/admin/users/:id
// @access  ADMIN
exports.getUserDetails = async (req, res) => {
    try {
        const { id } = req.params;

        // Fetch the user
        const user = await User.findByPk(id, {
            attributes: ['id', 'name', 'email', 'address', 'role']
        });

        if (!user) return res.status(404).json({ message: "User not found" });
        
        let response = user.toJSON();
        
        // Conditional logic for STORE_OWNER to include store rating
        if (response.role === 'STORE_OWNER') {
            const store = await Store.findOne({ where: { ownerId: id } });
            
            if (store) {
                // Calculate the average rating for the owned store
                const result = await Rating.findOne({
                    attributes: [
                        [Sequelize.fn('AVG', Sequelize.col('rating')), 'overallRating']
                    ],
                    where: { storeId: store.id }
                });
                
                // Add the rating to the response object
                response.storeRating = result ? parseFloat(result.getDataValue('overallRating')).toFixed(2) : 0;
            } else {
                response.storeRating = 'N/A (No Store Assigned)';
            }
        }

        res.json(response);

    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Error fetching user details." });
    }
};