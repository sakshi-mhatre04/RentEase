import mongoose from "mongoose";

const productSchema = new mongoose.Schema(
    {
        // PRODUCT BASIC INFORMATION
        name: {
            type: String,
            required: [true, "Product name is required"],
            trim: true
        },

        description: {
            type: String,
            required: [true, "Product description is required"]
        },

        category: {
            type: String,
            required: true,
            enum: ["Furniture", "Appliances", "Electronics"]
        },

        subCategory: {
            type: String,
            required: true,
            trim: true
        },

        brand: {
            type: String,
            default: ""
        },

        // PRODUCT IMAGE
        image: {
            type: String,
            default: ""
        },

        // RENTAL PRICING
        rentalPrice: {
            type: Number,
            required: true,
            min: 1
        },

        securityDeposit: {
            type: Number,
            required: true,
            min: 0
        },

        rentalDurations: {
            type: [Number],
            required: true,
            validate: {
                validator: function (durations) {
                    return durations.length > 0 &&
                        durations.every(duration =>
                            Number.isInteger(duration) && duration > 0
                        );
                },
                message: "At least one valid rental duration is required"
            }
        },

        // PRODUCT INVENTORY
        stock: {
            type: Number,
            required: true,
            min: 0,
            default: 1
        },

        availableStock: {
            type: Number,
            required: true,
            min: 0,
            default: 1
        },

        // TRUE WHEN AT LEAST ONE UNIT IS AVAILABLE
        isAvailable: {
            type: Boolean,
            default: true
        },

        // VENDOR-CONTROLLED PRODUCT VISIBILITY
        // FALSE means the vendor has disabled the product.
        isActive: {
            type: Boolean,
            default: true
        },

        // PRODUCT LOCATION
        serviceAreas: {
            type: [String],
            default: []
        },

        // VENDOR INFORMATION
        vendor: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        }
    },
    {
        timestamps: true
    }
);

// Create Product Model
const Product = mongoose.model("Product", productSchema);

export default Product;