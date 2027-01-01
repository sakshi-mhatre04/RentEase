import mongoose from "mongoose";
import Cart from "../models/Cart.js";
import Product from "../models/Product.js";

// ==========================================
// GET CUSTOMER CART
// ==========================================

export const getCart = async (req, res) => {
    try {
        let cart = await Cart.findOne({ user: req.user._id })
            .populate("items.product");

        if (!cart) {
            cart = await Cart.create({
                user: req.user._id,
                items: []
            });
        }

        return res.status(200).json({
            success: true,
            cart
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// ==========================================
// ADD PRODUCT TO CART
// ==========================================

export const addToCart = async (req, res) => {
    try {
        const {
            productId,
            quantity = 1,
            rentalDuration
        } = req.body;

        // Validate required fields
        if (!productId || rentalDuration === undefined) {
            return res.status(400).json({
                success: false,
                message: "Product ID and rental duration are required"
            });
        }

        // Validate product ID
        if (!mongoose.Types.ObjectId.isValid(productId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid product ID"
            });
        }

        // Validate quantity and duration
        if (
            !Number.isInteger(quantity) ||
            quantity < 1 ||
            !Number.isInteger(rentalDuration) ||
            rentalDuration < 1
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid quantity or rental duration"
            });
        }

        // Find product
        const product = await Product.findById(productId);

        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        }

        // Prevent adding inactive products
        // Older products without isActive remain supported.
        if (product.isActive === false) {
            return res.status(400).json({
                success: false,
                message: "This product is currently inactive and cannot be added to cart"
            });
        }

        // Check availability
        if (
            !product.isAvailable ||
            product.availableStock < 1
        ) {
            return res.status(400).json({
                success: false,
                message: "Product is currently unavailable"
            });
        }

        // Validate rental duration
        if (!product.rentalDurations.includes(rentalDuration)) {
            return res.status(400).json({
                success: false,
                message: "Selected rental duration is not available"
            });
        }

        // Validate available stock
        if (quantity > product.availableStock) {
            return res.status(400).json({
                success: false,
                message: "Requested quantity exceeds available stock"
            });
        }

        // Find or create customer cart
        let cart = await Cart.findOne({
            user: req.user._id
        });

        if (!cart) {
            cart = new Cart({
                user: req.user._id,
                items: []
            });
        }

        // Check whether product already exists in cart
        const existingItem = cart.items.find(
            item =>
                item.product.toString() === productId &&
                item.rentalDuration === rentalDuration
        );

        if (existingItem) {

            const newQuantity =
                existingItem.quantity + quantity;

            if (newQuantity > product.availableStock) {
                return res.status(400).json({
                    success: false,
                    message: "Requested quantity exceeds available stock"
                });
            }

            existingItem.quantity = newQuantity;

        } else {

            cart.items.push({
                product: productId,
                quantity,
                rentalDuration
            });
        }

        await cart.save();

        await cart.populate("items.product");

        return res.status(200).json({
            success: true,
            message: "Product added to cart successfully",
            cart
        });

    } catch (error) {
        console.error("Add To Cart Error:", error);

        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// ==========================================
// UPDATE CART ITEM
// ==========================================

export const updateCartItem = async (req, res) => {
    try {
        const { itemId } = req.params;
        const { quantity, rentalDuration } = req.body;

        // Find customer cart
        const cart = await Cart.findOne({
            user: req.user._id
        });

        if (!cart) {
            return res.status(404).json({
                success: false,
                message: "Cart not found"
            });
        }

        // Find cart item
        const item = cart.items.id(itemId);

        if (!item) {
            return res.status(404).json({
                success: false,
                message: "Cart item not found"
            });
        }

        // Find associated product
        const product = await Product.findById(item.product);

        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        }

        // Prevent updating inactive products
        if (product.isActive === false) {
            return res.status(400).json({
                success: false,
                message: "This product is inactive and cannot be updated in your cart"
            });
        }

        // Check product availability
        if (
            !product.isAvailable ||
            product.availableStock < 1
        ) {
            return res.status(400).json({
                success: false,
                message: "Product is unavailable"
            });
        }

        // Determine updated quantity and duration
        const newQuantity =
            quantity === undefined
                ? item.quantity
                : quantity;

        const newDuration =
            rentalDuration === undefined
                ? item.rentalDuration
                : rentalDuration;

        // Validate quantity
        if (
            !Number.isInteger(newQuantity) ||
            newQuantity < 1
        ) {
            return res.status(400).json({
                success: false,
                message: "Quantity must be a positive integer"
            });
        }

        // Validate rental duration
        if (
            !Number.isInteger(newDuration) ||
            !product.rentalDurations.includes(newDuration)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid rental duration"
            });
        }

        // Validate stock
        if (newQuantity > product.availableStock) {
            return res.status(400).json({
                success: false,
                message: "Requested quantity exceeds available stock"
            });
        }

        // Update cart item
        item.quantity = newQuantity;
        item.rentalDuration = newDuration;

        await cart.save();

        await cart.populate("items.product");

        return res.status(200).json({
            success: true,
            message: "Cart item updated successfully",
            cart
        });

    } catch (error) {
        console.error("Update Cart Error:", error);

        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// ==========================================
// REMOVE ITEM FROM CART
// ==========================================

export const removeCartItem = async (req, res) => {
    try {
        const { itemId } = req.params;

        const cart = await Cart.findOne({
            user: req.user._id
        });

        if (!cart) {
            return res.status(404).json({
                success: false,
                message: "Cart not found"
            });
        }

        const item = cart.items.id(itemId);

        if (!item) {
            return res.status(404).json({
                success: false,
                message: "Cart item not found"
            });
        }

        item.deleteOne();

        await cart.save();

        return res.status(200).json({
            success: true,
            message: "Product removed from cart successfully",
            cart
        });

    } catch (error) {
        console.error("Remove Cart Item Error:", error);

        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// ==========================================
// CLEAR CUSTOMER CART
// ==========================================

export const clearCart = async (req, res) => {
    try {
        const cart = await Cart.findOne({
            user: req.user._id
        });

        if (!cart) {
            return res.status(404).json({
                success: false,
                message: "Cart not found"
            });
        }

        cart.items = [];

        await cart.save();

        return res.status(200).json({
            success: true,
            message: "Cart cleared successfully",
            cart
        });

    } catch (error) {
        console.error("Clear Cart Error:", error);

        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};