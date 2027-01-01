import express from "express";

import {
    getDashboardStats,
    getAllUsers,
    updateUserStatus,
    getAllAdminProducts,
    getAllAdminRentals,
    getAllAdminMaintenanceRequests
} from "../controllers/adminController.js";

import {
    protect,
    authorizeRoles
} from "../middleware/authMiddleware.js";

const router = express.Router();

// All admin routes require admin authentication
router.use(protect, authorizeRoles("admin"));

// 1. Dashboard Statistics
router.get("/dashboard", getDashboardStats);

// 2. Get All Users
router.get("/users", getAllUsers);

// 3. Activate / Deactivate User
router.put("/users/:id/status", updateUserStatus);

// 4. Get All Products
router.get("/products", getAllAdminProducts);

// 5. Get All Rental Bookings
router.get("/rentals", getAllAdminRentals);

// 6. Get All Maintenance Requests
router.get("/maintenance", getAllAdminMaintenanceRequests);

export default router;