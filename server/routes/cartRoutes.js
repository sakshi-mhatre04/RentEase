import express from "express";

import {
    getCart,
    addToCart,
    updateCartItem,
    removeCartItem,
    clearCart
} from "../controllers/cartController.js";

import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// All cart routes require customer authentication
router.use(protect);

// Get customer cart
router.get("/", getCart);

// Add product to cart
router.post("/add", addToCart);

// Update cart item
router.put("/update/:itemId", updateCartItem);

// Remove one cart item
router.delete("/remove/:itemId", removeCartItem);

// Clear entire cart
router.delete("/clear", clearCart);

export default router;