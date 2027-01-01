import express from "express";

import {
    addProduct,
    getAllProducts,
    getProductById,
    getVendorProducts,
    updateProduct,
    deleteProduct
} from "../controllers/productController.js";

import {
    protect,
    authorizeRoles
} from "../middleware/authMiddleware.js";

const router = express.Router();

// ==========================================
// PUBLIC PRODUCT ROUTES
// ==========================================

// Get all publicly available products
router.get("/", getAllProducts);

// ==========================================
// PROTECTED VENDOR / ADMIN ROUTES
// ==========================================

// Get products belonging to logged-in vendor
router.get(
    "/vendor/my-products",
    protect,
    authorizeRoles("vendor", "admin"),
    getVendorProducts
);

// Add new product
router.post(
    "/",
    protect,
    authorizeRoles("vendor", "admin"),
    addProduct
);

// Update product
router.put(
    "/:id",
    protect,
    authorizeRoles("vendor", "admin"),
    updateProduct
);

// Delete product
router.delete(
    "/:id",
    protect,
    authorizeRoles("vendor", "admin"),
    deleteProduct
);

// Get single product
router.get("/:id", getProductById);

export default router;