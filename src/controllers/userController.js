// controllers/userController.js

const { User } = require('../models');
const bcrypt = require('bcryptjs');

// Helper function for password validation (must be handled before hashing)
const validatePassword = (password) => {
    // 8-16 characters, 1 Uppercase, 1 Special character
    const regex = /^(?=.*[A-Z])(?=.*[!@#$%^&*])(?=.{8,16}$)/;
    return regex.test(password);
};

// @desc    Update user's password
// @route   PUT /api/users/change-password
// @access  Protected (All Roles)
exports.changePassword = async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body;
        const userId = req.user.id; // User ID is attached by the auth middleware

        const user = await User.findByPk(userId);
        if (!user) return res.status(404).json({ message: "User not found" });

        // 1. Verify current password
        const isMatch = await bcrypt.compare(currentPassword, user.password);
        if (!isMatch) return res.status(400).json({ message: "Invalid current password" });

        // 2. Validate new password strength
        if (!validatePassword(newPassword)) {
            return res.status(400).json({ 
                message: "New password must be 8-16 characters, include at least one uppercase letter and one special character." 
            });
        }
        
        // 3. Hash and update
        const hash = await bcrypt.hash(newPassword, 10);
        user.password = hash;
        await user.save();

        res.json({ message: "Password updated successfully" });

    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};