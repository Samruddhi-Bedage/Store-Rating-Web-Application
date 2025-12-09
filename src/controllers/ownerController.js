// controllers/ownerController.js

const { Store, Rating, User, Sequelize } = require("../models");
const { Op } = Sequelize;

// @desc    Get the Store Owner's dashboard data (Store details and Average Rating)
// @route   GET /api/owner/dashboard
// @access  STORE_OWNER
exports.getOwnerDashboard = async (req, res) => {
    try {
        const ownerId = req.user.id; // Get owner ID from JWT token

        // 1. Find the store owned by the user
        const store = await Store.findOne({ where: { ownerId } });

        if (!store) {
            // A Store Owner user might not have a store assigned yet
            return res.status(404).json({ 
                message: "No store found assigned to this owner. Please contact an Administrator.",
                storeAssigned: false
            });
        }
        
        // 2. Calculate the average rating for that store
        const ratingResult = await Rating.findOne({
            attributes: [
                [Sequelize.fn('AVG', Sequelize.col('rating')), 'averageRating'],
                [Sequelize.fn('COUNT', Sequelize.col('rating')), 'totalRatings']
            ],
            where: { storeId: store.id }
        });

        const averageRating = ratingResult.getDataValue('averageRating') 
                              ? parseFloat(ratingResult.getDataValue('averageRating')).toFixed(2) 
                              : 0;
        const totalRatings = ratingResult.getDataValue('totalRatings') || 0;


        res.json({ 
            storeName: store.name,
            storeId: store.id,
            storeAddress: store.address,
            averageRating: averageRating,
            totalRatings: totalRatings
        });

    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error fetching dashboard data." });
    }
};

// @desc    View a list of ratings submitted for the owner's store
// @route   GET /api/owner/ratings
// @access  STORE_OWNER
exports.listRatingUsers = async (req, res) => {
    try {
        const ownerId = req.user.id;

        // 1. Find the store owned by the user
        const store = await Store.findOne({ where: { ownerId } });
        if (!store) return res.status(404).json({ message: "Store not found for this owner." });

        // 2. Find all ratings for this store, including the rater's details
        const ratings = await Rating.findAll({
            where: { storeId: store.id },
            attributes: ['id', 'rating', 'createdAt'],
            include: [{
                model: User,
                as: 'rater', // Must match the alias 'as' in models/index.js
                attributes: ['name', 'email', 'address'], // Rater's required details
            }],
            order: [['createdAt', 'DESC']]
        });
        
        // Format the output
        const ratingList = ratings.map(rating => ({
            ratingId: rating.id,
            ratingValue: rating.rating,
            submittedAt: rating.createdAt,
            rater: {
                name: rating.rater.name,
                email: rating.rater.email,
                address: rating.rater.address,
            }
        }));

        res.json(ratingList);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error fetching ratings list." });
    }
};