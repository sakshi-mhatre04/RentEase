import express from "express";
import cors from "cors";
import dotenv from "dotenv";

import connectDB from "./config/db.js";

// Import Routes
import authRoutes from "./routes/authRoutes.js";
import productRoutes from "./routes/productRoutes.js";
import cartRoutes from "./routes/cartRoutes.js";
import rentalRoutes from "./routes/rentalRoutes.js";
import rentalManagementRoutes from "./routes/rentalManagementRoutes.js";
import maintenanceRoutes from "./routes/maintenanceRoutes.js";
import vendorMaintenanceRoutes from "./routes/vendorMaintenanceRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";

// Load Environment Variables
dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api/rentals", rentalRoutes);
app.use("/api/rental-management", rentalManagementRoutes);
app.use("/api/maintenance", maintenanceRoutes);
app.use("/api/vendor/maintenance", vendorMaintenanceRoutes);
app.use("/api/admin", adminRoutes);

// Home Route
app.get("/", (req, res) => {
    res.status(200).send("Welcome to RentEase Backend API!");
});

// Health Check Route
app.get("/api/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "RentEase API is running successfully!"
    });
});

// Server Port
const PORT = process.env.PORT || 5000;

// Start Server
const startServer = async () => {
    try {
        await connectDB();

        app.listen(PORT, "0.0.0.0", () => {
            console.log(`RentEase server is running on port ${PORT}`);
        });

    } catch (error) {
        console.error("Server startup failed:", error.message);
        process.exit(1);
    }
};

// Initialize Application
startServer();