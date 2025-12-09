// routes/ownerRoutes.js

const express = require('express');
const auth = require('../middlewares/authMiddleware');
const role = require('../middlewares/roleMiddleware');
const ownerController = require('../controllers/ownerController');

const router = express.Router();

const OWNER_ROLE = ["STORE_OWNER"]; // Role for authorization

// Dashboard: Store details and Average Rating
router.get('/dashboard', auth, role(OWNER_ROLE), ownerController.getOwnerDashboard);

// List all submitted ratings and rater details
router.get('/ratings', auth, role(OWNER_ROLE), ownerController.listRatingUsers);

module.exports = router;