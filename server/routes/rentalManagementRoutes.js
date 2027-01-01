import express from "express";

import {
    getVendorRentals,
    updateRentalStatus
} from "../controllers/rentalManagementController.js";

import {
    protect,
    authorizeRoles
} from "../middleware/authMiddleware.js";

const router = express.Router();

// Only authenticated vendors and admins can access these routes
router.use(protect, authorizeRoles("vendor", "admin"));

// Get vendor rental orders
router.get("/vendor/orders", getVendorRentals);

// Update rental status
router.put("/update-status/:id", updateRentalStatus);

export default router;