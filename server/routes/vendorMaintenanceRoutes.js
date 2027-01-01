import express from "express";

import {
    getVendorMaintenanceRequests,
    updateMaintenanceStatus
} from "../controllers/vendorMaintenanceController.js";

import {
    protect,
    authorizeRoles
} from "../middleware/authMiddleware.js";

const router = express.Router();

// Only authenticated vendors and admins can access these routes
router.use(protect, authorizeRoles("vendor", "admin"));

// Get maintenance requests
router.get("/", getVendorMaintenanceRequests);

// Update maintenance request status
router.put("/update-status/:id", updateMaintenanceStatus);

export default router;