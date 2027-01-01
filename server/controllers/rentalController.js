import mongoose from "mongoose";
import crypto from "crypto";

import Rental from "../models/Rental.js";
import Cart from "../models/Cart.js";
import Product from "../models/Product.js";


// ==========================================
// CREATE RENTAL BOOKING
// ==========================================

export const createRental = async (req, res) => {
    let session;

    try {
        session = await mongoose.startSession();

        const {
            deliveryAddress,
            deliveryDate,
            paymentMethod = "Not Selected"
        } = req.body;

        // Validate required fields
        if (
            typeof deliveryAddress !== "string" ||
            !deliveryAddress.trim() ||
            !deliveryDate
        ) {
            return res.status(400).json({
                success: false,
                message: "Delivery address and delivery date are required"
            });
        }

        // Validate payment method
        if (
            !["Cash on Delivery", "Online", "Not Selected"].includes(paymentMethod)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid payment method"
            });
        }

        // Validate delivery date
        const requestedDate = new Date(deliveryDate);

        if (Number.isNaN(requestedDate.getTime())) {
            return res.status(400).json({
                success: false,
                message: "Invalid delivery date"
            });
        }

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        if (requestedDate < today) {
            return res.status(400).json({
                success: false,
                message: "Delivery date cannot be in the past"
            });
        }

        let rentalNumber;

        // Variables populated inside transaction
        let totalRentalAmount = 0;
        let totalSecurityDeposit = 0;
        let rentalItems = [];

        // ==========================================
        // TRANSACTION
        // ==========================================

        await session.withTransaction(async () => {

            // 1. Get customer cart inside transaction
            const cart = await Cart.findOne({
                user: req.user._id
            }).session(session);

            if (!cart || cart.items.length === 0) {
                throw new Error("Your cart is empty");
            }

            rentalItems = [];
            totalRentalAmount = 0;
            totalSecurityDeposit = 0;

            // 2. Group cart quantities by product
            const productQuantities = new Map();

            for (const item of cart.items) {

                if (
                    !Number.isInteger(item.quantity) ||
                    item.quantity <= 0
                ) {
                    throw new Error("Invalid product quantity in cart");
                }

                const productId = item.product.toString();

                const existingQuantity =
                    productQuantities.get(productId) || 0;

                productQuantities.set(
                    productId,
                    existingQuantity + item.quantity
                );
            }

            // 3. Fetch current product information
            const products = new Map();

            for (const productId of productQuantities.keys()) {

                const product = await Product.findById(productId)
                    .session(session);

                if (!product) {
                    throw new Error("One or more cart products no longer exist");
                }

                // Prevent booking inactive products
                if (product.isActive === false) {
                    throw new Error(
                        `${product.name} is currently disabled by the vendor`
                    );
                }

                // Check product availability
                if (
                    !product.isAvailable ||
                    product.availableStock <= 0
                ) {
                    throw new Error(
                        `${product.name} is currently unavailable`
                    );
                }

                products.set(productId, product);
            }

            // 4. Calculate rental charges using current product prices
            for (const item of cart.items) {

                const productId = item.product.toString();
                const product = products.get(productId);

                const duration = Number(item.rentalDuration);

                if (
                    !Number.isInteger(duration) ||
                    !product.rentalDurations.includes(duration)
                ) {
                    throw new Error(
                        `${product.name} does not support the selected rental duration`
                    );
                }

                const itemRentalAmount =
                    product.rentalPrice *
                    duration *
                    item.quantity;

                const itemSecurityDeposit =
                    product.securityDeposit *
                    item.quantity;

                totalRentalAmount += itemRentalAmount;
                totalSecurityDeposit += itemSecurityDeposit;

                rentalItems.push({
                    product: product._id,
                    productName: product.name,
                    quantity: item.quantity,
                    rentalDuration: duration,
                    monthlyRentalPrice: product.rentalPrice,
                    securityDeposit: product.securityDeposit,
                    totalRentalAmount: itemRentalAmount,
                    totalSecurityDeposit: itemSecurityDeposit
                });
            }

            // 5. Reserve inventory once per product
            for (const [productId, totalQuantity] of productQuantities) {

                const product = products.get(productId);

                const updatedProduct =
                    await Product.findOneAndUpdate(
                        {
                            _id: product._id,

                            // Support older products without isActive field
                            isActive: { $ne: false },

                            isAvailable: true,

                            availableStock: {
                                $gte: totalQuantity
                            }
                        },
                        {
                            $inc: {
                                availableStock: -totalQuantity
                            }
                        },
                        {
                            new: true,
                            session
                        }
                    );

                if (!updatedProduct) {
                    throw new Error(
                        `${product.name} does not have enough available stock`
                    );
                }

                // Update availability based on remaining stock
                await Product.updateOne(
                    {
                        _id: updatedProduct._id
                    },
                    {
                        $set: {
                            isAvailable: updatedProduct.availableStock > 0
                        }
                    },
                    {
                        session
                    }
                );
            }

            // 6. Calculate final payable amount
            const totalPayableAmount =
                totalRentalAmount + totalSecurityDeposit;

            // 7. Generate unique rental number
            rentalNumber =
                "RENT-" +
                Date.now() +
                "-" +
                crypto.randomBytes(3).toString("hex").toUpperCase();

            // 8. Create rental booking
            await Rental.create(
                [
                    {
                        rentalNumber,
                        customer: req.user._id,
                        items: rentalItems,
                        deliveryAddress: deliveryAddress.trim(),
                        deliveryDate: requestedDate,
                        totalRentalAmount,
                        totalSecurityDeposit,
                        totalPayableAmount,
                        rentalStatus: "Pending",
                        paymentStatus: "Pending",
                        paymentMethod
                    }
                ],
                {
                    session
                }
            );

            // 9. Clear cart after successful booking
            cart.items = [];

            await cart.save({
                session
            });
        });

        // ==========================================
        // FETCH CREATED RENTAL
        // ==========================================

        const rental = await Rental.findOne({
            rentalNumber
        }).populate("customer", "name email phone");

        return res.status(201).json({
            success: true,
            message: "Rental booking created successfully",
            rental
        });

    } catch (error) {

        console.error("Create Rental Error:", error);

        return res.status(400).json({
            success: false,
            message: error.message
        });

    } finally {

        if (session) {
            await session.endSession();
        }
    }
};


// ==========================================
// GET CUSTOMER RENTAL HISTORY
// ==========================================

export const getMyRentals = async (req, res) => {
    try {
        const rentals = await Rental.find({
            customer: req.user._id
        })
            .populate("items.product", "name image category")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            totalRentals: rentals.length,
            rentals
        });

    } catch (error) {

        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// ==========================================
// GET SINGLE RENTAL DETAILS
// ==========================================

export const getRentalById = async (req, res) => {
    try {
        const { id } = req.params;

        // Validate rental ID
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid rental ID"
            });
        }

        // Find rental belonging to logged-in customer
        const rental = await Rental.findOne({
            _id: id,
            customer: req.user._id
        })
            .populate("customer", "name email phone")
            .populate("items.product", "name image category");

        if (!rental) {
            return res.status(404).json({
                success: false,
                message: "Rental booking not found"
            });
        }

        return res.status(200).json({
            success: true,
            rental
        });

    } catch (error) {

        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// ==========================================
// CANCEL RENTAL BOOKING
// ==========================================

export const cancelRental = async (req, res) => {
    let session;

    try {
        session = await mongoose.startSession();

        const { id } = req.params;

        // Validate rental ID
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid rental ID"
            });
        }

        let cancelledRental;

        // ==========================================
        // CANCELLATION TRANSACTION
        // ==========================================

        await session.withTransaction(async () => {

            // 1. Find rental belonging to logged-in customer
            const rental = await Rental.findOne({
                _id: id,
                customer: req.user._id
            }).session(session);

            if (!rental) {
                throw new Error("Rental booking not found");
            }

            // 2. Only pending bookings can be cancelled
            if (rental.rentalStatus !== "Pending") {
                throw new Error(
                    "Only pending bookings can be cancelled"
                );
            }

            // 3. Prevent cancellation of paid bookings
            if (rental.paymentStatus === "Paid") {
                throw new Error(
                    "Paid bookings cannot be cancelled directly. Please contact support for a refund."
                );
            }

            // 4. Group quantities by product
            const productQuantities = new Map();
            const productNames = new Map();

            for (const item of rental.items) {

                const productId = item.product.toString();

                const existingQuantity =
                    productQuantities.get(productId) || 0;

                productQuantities.set(
                    productId,
                    existingQuantity + item.quantity
                );

                productNames.set(
                    productId,
                    item.productName
                );
            }

            // 5. Restore stock safely
            for (const [productId, quantity] of productQuantities) {

                const updatedProduct =
                    await Product.findOneAndUpdate(
                        {
                            _id: productId,

                            // Prevent stock from exceeding total stock
                            $expr: {
                                $lte: [
                                    {
                                        $add: [
                                            "$availableStock",
                                            quantity
                                        ]
                                    },
                                    "$stock"
                                ]
                            }
                        },
                        {
                            $inc: {
                                availableStock: quantity
                            }
                        },
                        {
                            new: true,
                            session
                        }
                    );

                if (!updatedProduct) {
                    throw new Error(
                        `Unable to restore stock for ${productNames.get(productId)}. Please check product inventory.`
                    );
                }

                // Availability depends on stock.
                // Do not change isActive here.
                await Product.updateOne(
                    {
                        _id: updatedProduct._id
                    },
                    {
                        $set: {
                            isAvailable: updatedProduct.availableStock > 0
                        }
                    },
                    {
                        session
                    }
                );
            }

            // 6. Update rental status
            rental.rentalStatus = "Cancelled";

            await rental.save({
                session
            });

            cancelledRental = rental;
        });

        return res.status(200).json({
            success: true,
            message: "Rental booking cancelled successfully. Product stock restored.",
            rental: cancelledRental
        });

    } catch (error) {

        console.error("Cancel Rental Error:", error);

        return res.status(400).json({
            success: false,
            message: error.message
        });

    } finally {

        if (session) {
            await session.endSession();
        }
    }
};