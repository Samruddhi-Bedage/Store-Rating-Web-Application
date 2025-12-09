// routes/userRoutes.js (New file)

const express = require('express');
const auth = require('../middlewares/authMiddleware');
const userController = require('../controllers/userController');

const router = express.Router();

// All logged-in users can update their password
router.put('/change-password', auth, userController.changePassword); 

module.exports = router;