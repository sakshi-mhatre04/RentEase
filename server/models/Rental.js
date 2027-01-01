import mongoose from "mongoose";

// RENTAL ITEM SCHEMA
const rentalItemSchema = new mongoose.Schema(
    {
        product: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Product",
            required: true
        },

        productName: {
            type: String,
            required: true
        },

        quantity: {
            type: Number,
            required: true,
            min: 1
        },

        rentalDuration: {
            type: Number,
            required: true,
            min: 1
        },

        monthlyRentalPrice: {
            type: Number,
            required: true,
            min: 0
        },

        securityDeposit: {
            type: Number,
            required: true,
            min: 0
        },

        totalRentalAmount: {
            type: Number,
            required: true,
            min: 0
        },

        totalSecurityDeposit: {
            type: Number,
            required: true,
            min: 0
        }
    }
);

// RENTAL SCHEMA
const rentalSchema = new mongoose.Schema(
    {
        rentalNumber: {
            type: String,
            unique: true,
            required: true
        },

        customer: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        items: {
            type: [rentalItemSchema],
            required: true,
            validate: {
                validator: function (items) {
                    return items.length > 0;
                },
                message: "A rental must contain at least one product"
            }
        },

        deliveryAddress: {
            type: String,
            required: true,
            trim: true
        },

        deliveryDate: {
            type: Date,
            required: true
        },

        rentalStartDate: {
            type: Date,
            default: null
        },

        // Expected rental completion date
        expectedEndDate: {
            type: Date,
            default: null
        },

        // Actual rental completion date
        rentalEndDate: {
            type: Date,
            default: null
        },

        totalRentalAmount: {
            type: Number,
            required: true,
            min: 0
        },

        totalSecurityDeposit: {
            type: Number,
            required: true,
            min: 0
        },

        totalPayableAmount: {
            type: Number,
            required: true,
            min: 0
        },

        rentalStatus: {
            type: String,
            enum: [
                "Pending",
                "Confirmed",
                "Out for Delivery",
                "Active",
                "Completed",
                "Cancelled"
            ],
            default: "Pending"
        },

        paymentStatus: {
            type: String,
            enum: [
                "Pending",
                "Paid",
                "Failed",
                "Refunded"
            ],
            default: "Pending"
        },

        paymentMethod: {
            type: String,
            enum: [
                "Cash on Delivery",
                "Online",
                "Not Selected"
            ],
            default: "Not Selected"
        }
    },
    {
        timestamps: true
    }
);

const Rental = mongoose.model("Rental", rentalSchema);

export default Rental;