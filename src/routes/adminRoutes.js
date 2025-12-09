// routes/adminRoutes.js (Updated with new detail route)

const express = require("express");
const auth = require("../middlewares/authMiddleware");
const role = require("../middlewares/roleMiddleware");
const adminController = require("../controllers/adminController");

const router = express.Router();

const ADMIN_ROLE = ["ADMIN"]; // Use consistent naming

// Admin Dashboard
router.get("/dashboard", auth, role(ADMIN_ROLE), adminController.dashboard);

// Add User
router.post("/add-user", auth, role(ADMIN_ROLE), adminController.addUser);

// Add Store
router.post("/add-store", auth, role(ADMIN_ROLE), adminController.addStore);

// List Users with filters and sorting
router.get("/users", auth, role(ADMIN_ROLE), adminController.getUsers);

// Get User Details
router.get("/users/:id", auth, role(ADMIN_ROLE), adminController.getUserDetails);

// List Stores with filters and sorting
router.get("/stores", auth, role(ADMIN_ROLE), adminController.getStores);

module.exports = router;