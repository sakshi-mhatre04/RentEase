import express from "express";

import {
    createMaintenanceRequest,
    getMyMaintenanceRequests
} from "../controllers/maintenanceController.js";

import {
    protect,
    authorizeRoles
} from "../middleware/authMiddleware.js";

const router = express.Router();

// Only authenticated customers can access these routes
router.use(protect, authorizeRoles("customer"));

// Submit a maintenance request
router.post("/create", createMaintenanceRequest);

// Get all maintenance requests of logged-in customer
router.get("/my-requests", getMyMaintenanceRequests);

export default router;