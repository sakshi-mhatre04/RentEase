import mongoose from "mongoose";
import Maintenance from "../models/Maintenance.js";

// ========================================
// GET VENDOR MAINTENANCE REQUESTS
// ========================================

export const getVendorMaintenanceRequests = async (req, res) => {
    try {
        const filter = {};

        // Vendors can see only their own requests.
        // Admins can see all requests.
        if (req.user.role === "vendor") {
            filter.vendor = req.user._id;
        }

        const maintenanceRequests = await Maintenance.find(filter)
            .populate("customer", "name email phone")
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


// ========================================
// UPDATE MAINTENANCE REQUEST STATUS
// ========================================

export const updateMaintenanceStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status, resolutionNotes } = req.body;

        // Validate request ID
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid maintenance request ID"
            });
        }

        // Validate status
        const allowedStatuses = [
            "Under Review",
            "In Progress",
            "Resolved",
            "Rejected"
        ];

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid maintenance status"
            });
        }

        // Validate resolution notes
        if (
            resolutionNotes !== undefined &&
            (typeof resolutionNotes !== "string" ||
                resolutionNotes.trim().length > 1000)
        ) {
            return res.status(400).json({
                success: false,
                message: "Resolution notes must be text under 1000 characters"
            });
        }

        // Find maintenance request
        const maintenance = await Maintenance.findById(id);

        if (!maintenance) {
            return res.status(404).json({
                success: false,
                message: "Maintenance request not found"
            });
        }

        // Verify vendor ownership
        if (
            req.user.role === "vendor" &&
            maintenance.vendor.toString() !== req.user._id.toString()
        ) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to manage this request"
            });
        }

        // Validate status transitions
        const validTransitions = {
            "Submitted": ["Under Review", "Rejected"],
            "Under Review": ["In Progress", "Rejected"],
            "In Progress": ["Resolved", "Rejected"]
        };

        const nextStatuses = validTransitions[maintenance.status] || [];

        if (!nextStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: `Cannot change status from ${maintenance.status} to ${status}`
            });
        }

        // Update request
        maintenance.status = status;

        if (resolutionNotes !== undefined) {
            maintenance.resolutionNotes = resolutionNotes.trim();
        }

        if (status === "Resolved") {
            maintenance.resolvedAt = new Date();
        }

        await maintenance.save();

        // Return populated request
        const updatedRequest = await Maintenance.findById(id)
            .populate("customer", "name email phone")
            .populate("rental", "rentalNumber rentalStatus")
            .populate("product", "name category image")
            .populate("vendor", "name email");

        return res.status(200).json({
            success: true,
            message: "Maintenance request updated successfully",
            maintenance: updatedRequest
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};