import mongoose from "mongoose";

import Maintenance from "../models/Maintenance.js";
import Rental from "../models/Rental.js";
import Product from "../models/Product.js";

// ========================================
// CREATE MAINTENANCE REQUEST
// ========================================

export const createMaintenanceRequest = async (req, res) => {
    try {
        const {
            rentalId,
            productId,
            issueTitle,
            issueDescription,
            priority
        } = req.body;

        // Validate required fields
        if (!rentalId || !productId || !issueTitle || !issueDescription) {
            return res.status(400).json({
                success: false,
                message: "Please provide all required fields"
            });
        }

        // Validate IDs
        if (
            !mongoose.Types.ObjectId.isValid(rentalId) ||
            !mongoose.Types.ObjectId.isValid(productId)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid rental ID or product ID"
            });
        }

        // Validate title and description
        if (
            typeof issueTitle !== "string" ||
            typeof issueDescription !== "string" ||
            !issueTitle.trim() ||
            !issueDescription.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: "Issue title and description must be valid text"
            });
        }

        if (issueTitle.trim().length > 100 || issueDescription.trim().length > 1000) {
            return res.status(400).json({
                success: false,
                message: "Title must be under 100 characters and description under 1000 characters"
            });
        }

        // Validate priority
        const allowedPriorities = ["Low", "Medium", "High", "Urgent"];

        const selectedPriority = priority || "Medium";

        if (!allowedPriorities.includes(selectedPriority)) {
            return res.status(400).json({
                success: false,
                message: "Invalid maintenance priority"
            });
        }

        // Find rental belonging to logged-in customer
        const rental = await Rental.findOne({
            _id: rentalId,
            customer: req.user._id
        });

        if (!rental) {
            return res.status(404).json({
                success: false,
                message: "Rental booking not found"
            });
        }

        // Only active rentals can receive maintenance requests
        if (rental.rentalStatus !== "Active") {
            return res.status(400).json({
                success: false,
                message: "Maintenance requests are allowed only for active rentals"
            });
        }

        // Check whether product belongs to this rental
        const rentalItem = rental.items.find(
            item => item.product.toString() === productId
        );

        if (!rentalItem) {
            return res.status(400).json({
                success: false,
                message: "This product does not belong to the selected rental"
            });
        }

        // Find product and its vendor
        const product = await Product.findById(productId);

        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        }

        // Create maintenance request
        const maintenance = await Maintenance.create({
            customer: req.user._id,
            rental: rental._id,
            product: product._id,
            vendor: product.vendor,
            issueTitle: issueTitle.trim(),
            issueDescription: issueDescription.trim(),
            priority: selectedPriority
        });

        const populatedRequest = await Maintenance.findById(
            maintenance._id
        )
            .populate("customer", "name email phone")
            .populate("rental", "rentalNumber rentalStatus")
            .populate("product", "name category image")
            .populate("vendor", "name email");

        return res.status(201).json({
            success: true,
            message: "Maintenance request submitted successfully",
            maintenance: populatedRequest
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// ========================================
// GET CUSTOMER MAINTENANCE REQUESTS
// ========================================

export const getMyMaintenanceRequests = async (req, res) => {
    try {
        const maintenanceRequests = await Maintenance.find({
            customer: req.user._id
        })
            .populate("rental", "rentalNumber rentalStatus")
            .populate("product", "name category image")
            .populate("vendor", "name email")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            totalRequests: maintenanceRequests.length,
            maintenanceRequests
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};