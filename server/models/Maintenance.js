import mongoose from "mongoose";

const maintenanceSchema = new mongoose.Schema(
    {
        customer: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        rental: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Rental",
            required: true
        },

        product: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Product",
            required: true
        },

        issueTitle: {
            type: String,
            required: true,
            trim: true
        },

        issueDescription: {
            type: String,
            required: true,
            trim: true
        },

        priority: {
            type: String,
            enum: ["Low", "Medium", "High", "Urgent"],
            default: "Medium"
        },

        status: {
            type: String,
            enum: [
                "Submitted",
                "Under Review",
                "In Progress",
                "Resolved",
                "Rejected"
            ],
            default: "Submitted"
        },

        vendor: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        resolutionNotes: {
            type: String,
            default: ""
        },

        resolvedAt: {
            type: Date,
            default: null
        }
    },
    {
        timestamps: true
    }
);

const Maintenance = mongoose.model(
    "Maintenance",
    maintenanceSchema
);

export default Maintenance;