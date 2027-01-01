import mongoose from "mongoose";
import Rental from "../models/Rental.js";
import Product from "../models/Product.js";

// ==========================================
// CALCULATE RENTAL END DATE
// ==========================================

const calculateRentalEndDate = (startDate, months) => {
    const date = new Date(startDate);
    const originalDay = date.getDate();

    date.setDate(1);
    date.setMonth(date.getMonth() + months);

    const lastDayOfMonth = new Date(
        date.getFullYear(),
        date.getMonth() + 1,
        0
    ).getDate();

    date.setDate(Math.min(originalDay, lastDayOfMonth));

    return date;
};

// ==========================================
// GET VENDOR RENTAL ORDERS
// ==========================================

export const getVendorRentals = async (req, res) => {
    try {
        let rentals;

        // Admin can view all rental orders.
        if (req.user.role === "admin") {

            rentals = await Rental.find()
                .populate("customer", "name email phone")
                .populate(
                    "items.product",
                    "name category subCategory image vendor"
                )
                .sort({ createdAt: -1 });

        } else {

            // Find products belonging to this vendor.
            const vendorProducts = await Product.find({
                vendor: req.user._id
            }).select("_id");

            const vendorProductIds = vendorProducts.map(
                product => product._id.toString()
            );

            if (vendorProductIds.length === 0) {
                return res.status(200).json({
                    success: true,
                    totalRentals: 0,
                    rentals: []
                });
            }

            // Find rentals containing this vendor's products.
            const matchingRentals = await Rental.find({
                "items.product": {
                    $in: vendorProducts.map(product => product._id)
                }
            })
                .populate("customer", "name email phone")
                .populate(
                    "items.product",
                    "name category subCategory image vendor"
                )
                .sort({ createdAt: -1 });

            // Only show orders where every item belongs
            // to this vendor. This prevents one vendor
            // from managing another vendor's products.
            rentals = matchingRentals.filter(rental =>
                rental.items.every(item =>
                    item.product?.vendor?.toString() ===
                    req.user._id.toString()
                )
            );
        }

        return res.status(200).json({
            success: true,
            totalRentals: rentals.length,
            rentals
        });

    } catch (error) {

        console.error("Get Vendor Rentals Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch rental orders",
            error: error.message
        });
    }
};

// ==========================================
// UPDATE RENTAL STATUS
// ==========================================

export const updateRentalStatus = async (req, res) => {
    let session;

    try {
        const { id } = req.params;
        const { rentalStatus } = req.body;

        // 1. Validate Rental ID

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid rental ID"
            });
        }

        // 2. Validate Requested Status

        const allowedStatuses = [
            "Confirmed",
            "Out for Delivery",
            "Active",
            "Completed"
        ];

        if (!allowedStatuses.includes(rentalStatus)) {
            return res.status(400).json({
                success: false,
                message: "Invalid rental status"
            });
        }

        session = await mongoose.startSession();

        let updatedRental;

        await session.withTransaction(async () => {

            // 3. Find Rental

            const rental = await Rental.findById(id).session(session);

            if (!rental) {
                throw new Error("Rental not found");
            }

            // 4. Verify Vendor Ownership

            if (req.user.role === "vendor") {

                for (const item of rental.items) {

                    const product = await Product.findById(
                        item.product
                    ).session(session);

                    if (!product) {
                        throw new Error(
                            "A product associated with this rental was not found"
                        );
                    }

                    if (
                        !product.vendor ||
                        product.vendor.toString() !==
                        req.user._id.toString()
                    ) {
                        throw new Error(
                            "You are not authorized to manage this rental"
                        );
                    }
                }
            }

            // 5. Validate Status Transitions

            const validTransitions = {
                Pending: "Confirmed",
                Confirmed: "Out for Delivery",
                "Out for Delivery": "Active",
                Active: "Completed"
            };

            if (validTransitions[rental.rentalStatus] !== rentalStatus) {
                throw new Error(
                    `Cannot change rental status from ${rental.rentalStatus} to ${rentalStatus}`
                );
            }

            const currentDate = new Date();

            // 6. When Rental Becomes Active

            if (rentalStatus === "Active") {

                if (!rental.deliveryDate) {
                    throw new Error(
                        "Delivery date is missing for this rental"
                    );
                }

                const deliveryDate = new Date(rental.deliveryDate);

                if (Number.isNaN(deliveryDate.getTime())) {
                    throw new Error("Invalid rental delivery date");
                }

                if (currentDate < deliveryDate) {
                    throw new Error(
                        `This rental cannot become Active before its scheduled delivery date (${deliveryDate.toDateString()})`
                    );
                }

                const maximumDuration = Math.max(
                    ...rental.items.map(item => item.rentalDuration)
                );

                if (
                    !Number.isFinite(maximumDuration) ||
                    maximumDuration <= 0
                ) {
                    throw new Error("Invalid rental duration");
                }

                rental.rentalStartDate = currentDate;

                rental.expectedEndDate = calculateRentalEndDate(
                    currentDate,
                    maximumDuration
                );
            }

            // 7. When Rental Is Completed

            if (rentalStatus === "Completed") {

                if (!rental.rentalStartDate) {
                    throw new Error(
                        "Rental start date is missing"
                    );
                }

                let expectedEndDate = rental.expectedEndDate;

                if (!expectedEndDate) {

                    const maximumDuration = Math.max(
                        ...rental.items.map(item => item.rentalDuration)
                    );

                    if (
                        !Number.isFinite(maximumDuration) ||
                        maximumDuration <= 0
                    ) {
                        throw new Error("Invalid rental duration");
                    }

                    expectedEndDate = calculateRentalEndDate(
                        rental.rentalStartDate,
                        maximumDuration
                    );
                }

                if (currentDate < new Date(expectedEndDate)) {
                    throw new Error(
                        `This rental cannot be completed before ${new Date(expectedEndDate).toDateString()}.`
                    );
                }

                // Combine quantities for duplicate products.

                const productQuantities = new Map();

                for (const item of rental.items) {

                    const productId = item.product.toString();

                    const currentQuantity =
                        productQuantities.get(productId) || 0;

                    productQuantities.set(
                        productId,
                        currentQuantity + item.quantity
                    );
                }

                // Restore product stock.

                for (const [productId, quantity] of productQuantities) {

                    const updatedProduct =
                        await Product.findOneAndUpdate(
                            {
                                _id: productId,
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
                            "Unable to restore product stock. Please check product inventory."
                        );
                    }

                    await Product.updateOne(
                        {
                            _id: productId
                        },
                        {
                            $set: {
                                isAvailable:
                                    updatedProduct.availableStock > 0
                            }
                        },
                        { session }
                    );
                }

                rental.rentalEndDate = currentDate;
            }

            // 8. Save Rental

            rental.rentalStatus = rentalStatus;

            await rental.save({ session });

            updatedRental = rental;
        });

        // 9. Success Response

        return res.status(200).json({
            success: true,
            message: `Rental status updated to ${rentalStatus} successfully`,
            rental: updatedRental
        });

    } catch (error) {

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