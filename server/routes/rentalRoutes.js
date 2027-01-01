import express from "express";

import {
    createRental,
    getMyRentals,
    getRentalById,
    cancelRental
} from "../controllers/rentalController.js";

import {
    protect,
    authorizeRoles
} from "../middleware/authMiddleware.js";

const router = express.Router();

// All rental routes require customer authentication
router.use(protect, authorizeRoles("customer"));

// Create a new rental booking
router.post("/create", createRental);

// Get all rentals belonging to the logged-in customer
router.get("/my-rentals", getMyRentals);

// Cancel a pending rental booking
router.put("/cancel/:id", cancelRental);

// Get details of a single rental
router.get("/:id", getRentalById);

export default router;