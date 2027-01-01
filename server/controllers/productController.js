import mongoose from "mongoose";

import Product from "../models/Product.js";
import Rental from "../models/Rental.js";

// ==========================================
// GET VENDOR'S OWN PRODUCTS
// ==========================================

export const getVendorProducts = async (req, res) => {
    try {
        const products = await Product.find({
            vendor: req.user._id
        })
            .populate("vendor", "name")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            totalProducts: products.length,
            products
        });

    } catch (error) {
        console.error("Get Vendor Products Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch your products"
        });
    }
};


// ==========================================
// ADD NEW PRODUCT
// ==========================================

export const addProduct = async (req, res) => {
    try {
        const {
            name,
            description,
            category,
            subCategory,
            brand,
            image,
            rentalPrice,
            securityDeposit,
            rentalDurations,
            stock,
            serviceAreas
        } = req.body;

        // Check required fields
        if (
            !name?.trim() ||
            !description?.trim() ||
            !category ||
            !subCategory?.trim() ||
            rentalPrice === undefined ||
            securityDeposit === undefined ||
            rentalDurations === undefined ||
            stock === undefined
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide all required product details"
            });
        }

        // Validate numeric values
        const price = Number(rentalPrice);
        const deposit = Number(securityDeposit);
        const totalStock = Number(stock);

        if (!Number.isFinite(price) || price <= 0) {
            return res.status(400).json({
                success: false,
                message: "Rental price must be greater than zero"
            });
        }

        if (!Number.isFinite(deposit) || deposit < 0) {
            return res.status(400).json({
                success: false,
                message: "Security deposit cannot be negative"
            });
        }

        if (!Number.isInteger(totalStock) || totalStock < 0) {
            return res.status(400).json({
                success: false,
                message: "Stock must be a non-negative whole number"
            });
        }

        // Validate rental durations
        if (
            !Array.isArray(rentalDurations) ||
            rentalDurations.length === 0 ||
            !rentalDurations.every(
                duration =>
                    Number.isInteger(Number(duration)) &&
                    Number(duration) > 0
            )
        ) {
            return res.status(400).json({
                success: false,
                message: "Provide valid rental durations"
            });
        }

        // Create product
        const product = await Product.create({
            name: name.trim(),
            description: description.trim(),
            category,
            subCategory: subCategory.trim(),
            brand,
            image,
            rentalPrice: price,
            securityDeposit: deposit,
            rentalDurations: rentalDurations.map(Number),
            stock: totalStock,
            availableStock: totalStock,
            isAvailable: totalStock > 0,
            isActive: true,
            serviceAreas,
            vendor: req.user._id
        });

        return res.status(201).json({
            success: true,
            message: "Product added successfully",
            product
        });

    } catch (error) {
        console.error("Add Product Error:", error);

        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
};


// ==========================================
// GET ALL PUBLIC PRODUCTS
// ==========================================

export const getAllProducts = async (req, res) => {
    try {
        const {
            category,
            subCategory,
            search,
            minPrice,
            maxPrice,
            page = 1,
            limit = 12
        } = req.query;

        // Show active products with available stock.
        const filter = {
            isActive: { $ne: false },
            isAvailable: true,
            availableStock: { $gt: 0 }
        };

        if (category) {
            filter.category = category;
        }

        if (subCategory) {
            filter.subCategory = subCategory;
        }

        if (search) {
            filter.$or = [
                { name: { $regex: search, $options: "i" } },
                { description: { $regex: search, $options: "i" } },
                { brand: { $regex: search, $options: "i" } }
            ];
        }

        if (minPrice !== undefined || maxPrice !== undefined) {
            filter.rentalPrice = {};

            if (minPrice !== undefined) {
                filter.rentalPrice.$gte = Number(minPrice);
            }

            if (maxPrice !== undefined) {
                filter.rentalPrice.$lte = Number(maxPrice);
            }
        }

        const currentPage = Math.max(1, Number(page) || 1);

        const pageSize = Math.min(
            50,
            Math.max(1, Number(limit) || 12)
        );

        const skip = (currentPage - 1) * pageSize;

        const [products, totalProducts] = await Promise.all([
            Product.find(filter)
                .populate("vendor", "name")
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(pageSize),

            Product.countDocuments(filter)
        ]);

        return res.status(200).json({
            success: true,
            totalProducts,
            currentPage,
            totalPages: Math.ceil(totalProducts / pageSize),
            products
        });

    } catch (error) {
        console.error("Get Products Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch products"
        });
    }
};


// ==========================================
// GET SINGLE PRODUCT
// ==========================================

export const getProductById = async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid product ID"
            });
        }

        const product = await Product.findOne({
            _id: req.params.id,
            isActive: { $ne: false }
        }).populate("vendor", "name");

        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found or currently unavailable"
            });
        }

        return res.status(200).json({
            success: true,
            product
        });

    } catch (error) {
        console.error("Get Product Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch product"
        });
    }
};


// ==========================================
// UPDATE PRODUCT
// ==========================================

export const updateProduct = async (req, res) => {
    try {
        const productId = req.params.id;

        // Validate product ID
        if (!mongoose.Types.ObjectId.isValid(productId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid product ID"
            });
        }

        // Find existing product
        const product = await Product.findById(productId);

        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        }

        // Check product ownership
        if (
            product.vendor.toString() !== req.user._id.toString() &&
            req.user.role !== "admin"
        ) {
            return res.status(403).json({
                success: false,
                message: "You are not allowed to update this product"
            });
        }

        // Prevent direct availableStock modification
        if (req.body.availableStock !== undefined) {
            return res.status(400).json({
                success: false,
                message: "Available stock is managed automatically by the system"
            });
        }

        // Prevent manual isAvailable modification
        if (req.body.isAvailable !== undefined) {
            return res.status(400).json({
                success: false,
                message: "Product availability is managed automatically by the system"
            });
        }

        // Validate isActive
        if (
            req.body.isActive !== undefined &&
            typeof req.body.isActive !== "boolean"
        ) {
            return res.status(400).json({
                success: false,
                message: "isActive must be true or false"
            });
        }

        // Allowed fields
        const allowedFields = [
            "name",
            "description",
            "category",
            "subCategory",
            "brand",
            "image",
            "rentalPrice",
            "securityDeposit",
            "rentalDurations",
            "serviceAreas",
            "isActive"
        ];

        const updateData = {};

        // Prepare normal product field updates
        allowedFields.forEach(field => {
            if (req.body[field] !== undefined) {
                updateData[field] = req.body[field];
            }
        });

        // Calculate inventory changes
        if (req.body.stock !== undefined) {
            const newStock = Number(req.body.stock);

            if (
                !Number.isInteger(newStock) ||
                newStock < 0
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Stock must be a non-negative whole number"
                });
            }

            const currentlyRented =
                product.stock - product.availableStock;

            if (newStock < currentlyRented) {
                return res.status(400).json({
                    success: false,
                    message: `Cannot reduce stock below ${currentlyRented}. Currently rented products must be accounted for.`
                });
            }

            const newAvailableStock = newStock - currentlyRented;

            updateData.stock = newStock;
            updateData.availableStock = newAvailableStock;

            // Availability depends only on stock
            updateData.isAvailable = newAvailableStock > 0;
        }

        // Build atomic update filter
        const updateFilter = {
            _id: productId
        };

        // Check ownership again in database operation
        if (req.user.role !== "admin") {
            updateFilter.vendor = req.user._id;
        }

        // Verify inventory has not changed since it was read
        if (req.body.stock !== undefined) {
            updateFilter.stock = product.stock;
            updateFilter.availableStock = product.availableStock;
        }

        // Perform atomic update
        const updatedProduct = await Product.findOneAndUpdate(
            updateFilter,
            {
                $set: updateData
            },
            {
                new: true,
                runValidators: true
            }
        ).populate("vendor", "name");

        // Detect concurrent inventory changes
        if (!updatedProduct) {
            return res.status(409).json({
                success: false,
                message: "Product inventory was changed by another operation. Please refresh the product and try again."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Product updated successfully",
            product: updatedProduct
        });

    } catch (error) {
        console.error("Update Product Error:", error);

        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
};


// ==========================================
// DELETE PRODUCT
// ==========================================

export const deleteProduct = async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid product ID"
            });
        }

        const product = await Product.findById(req.params.id);

        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        }

        // Check product ownership
        if (
            product.vendor.toString() !== req.user._id.toString() &&
            req.user.role !== "admin"
        ) {
            return res.status(403).json({
                success: false,
                message: "You are not allowed to delete this product"
            });
        }

        // Check for ongoing rentals
        const ongoingRental = await Rental.findOne({
            "items.product": product._id,
            rentalStatus: {
                $in: [
                    "Pending",
                    "Confirmed",
                    "Out for Delivery",
                    "Active"
                ]
            }
        });

        if (ongoingRental) {
            return res.status(400).json({
                success: false,
                message: "Cannot delete this product because it has an ongoing rental"
            });
        }

        await product.deleteOne();

        return res.status(200).json({
            success: true,
            message: "Product deleted successfully"
        });

    } catch (error) {
        console.error("Delete Product Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to delete product"
        });
    }
};