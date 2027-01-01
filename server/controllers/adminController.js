import User from "../models/User.js";
import Product from "../models/Product.js";
import Rental from "../models/Rental.js";
import Maintenance from "../models/Maintenance.js";

// 1. Get Admin Dashboard Statistics
export const getDashboardStats = async (req, res) => {
    try {
        const [
            totalUsers,
            totalCustomers,
            totalVendors,
            totalProducts,
            totalRentals,
            activeRentals,
            pendingRentals,
            completedRentals,
            totalMaintenanceRequests,
            pendingMaintenanceRequests,
            resolvedMaintenanceRequests
        ] = await Promise.all([
            User.countDocuments(),
            User.countDocuments({ role: "customer" }),
            User.countDocuments({ role: "vendor" }),
            Product.countDocuments(),
            Rental.countDocuments(),
            Rental.countDocuments({ rentalStatus: "Active" }),
            Rental.countDocuments({ rentalStatus: "Pending" }),
            Rental.countDocuments({ rentalStatus: "Completed" }),
            Maintenance.countDocuments(),
            Maintenance.countDocuments({
                status: { $in: ["Submitted", "Under Review", "In Progress"] }
            }),
            Maintenance.countDocuments({ status: "Resolved" })
        ]);

        res.status(200).json({
            success: true,
            dashboard: {
                users: {
                    total: totalUsers,
                    customers: totalCustomers,
                    vendors: totalVendors
                },
                products: {
                    total: totalProducts
                },
                rentals: {
                    total: totalRentals,
                    active: activeRentals,
                    pending: pendingRentals,
                    completed: completedRentals
                },
                maintenance: {
                    total: totalMaintenanceRequests,
                    pending: pendingMaintenanceRequests,
                    resolved: resolvedMaintenanceRequests
                }
            }
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to fetch dashboard statistics",
            error: error.message
        });
    }
};


// 2. Get All Users
export const getAllUsers = async (req, res) => {
    try {
        const { role, search, page = 1, limit = 10 } = req.query;

        const filter = {};

        if (role && ["customer", "vendor", "admin"].includes(role)) {
            filter.role = role;
        }

        if (search) {
            const searchText = search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

            filter.$or = [
                { name: { $regex: searchText, $options: "i" } },
                { email: { $regex: searchText, $options: "i" } },
                { phone: { $regex: searchText, $options: "i" } }
            ];
        }

        const currentPage = Math.max(1, Number(page) || 1);
        const perPage = Math.min(100, Math.max(1, Number(limit) || 10));

        const [users, totalUsers] = await Promise.all([
            User.find(filter)
                .select("-password")
                .sort({ createdAt: -1 })
                .skip((currentPage - 1) * perPage)
                .limit(perPage),

            User.countDocuments(filter)
        ]);

        res.status(200).json({
            success: true,
            totalUsers,
            currentPage,
            totalPages: Math.ceil(totalUsers / perPage),
            users
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to fetch users",
            error: error.message
        });
    }
};


// 3. Activate or Deactivate a User
export const updateUserStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { isActive } = req.body;

        if (typeof isActive !== "boolean") {
            return res.status(400).json({
                success: false,
                message: "isActive must be true or false"
            });
        }

        const user = await User.findById(id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        if (user._id.toString() === req.user._id.toString()) {
            return res.status(400).json({
                success: false,
                message: "You cannot deactivate your own account"
            });
        }

        user.isActive = isActive;
        await user.save();

        res.status(200).json({
            success: true,
            message: `User ${isActive ? "activated" : "deactivated"} successfully`,
            user: {
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                isActive: user.isActive
            }
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to update user status",
            error: error.message
        });
    }
};


// 4. Get All Products (Including Unavailable Products)
export const getAllAdminProducts = async (req, res) => {
    try {
        const { category, search, page = 1, limit = 10 } = req.query;

        const filter = {};

        if (category) {
            filter.category = category;
        }

        if (search) {
            const searchText = search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

            filter.$or = [
                { name: { $regex: searchText, $options: "i" } },
                { brand: { $regex: searchText, $options: "i" } },
                { subCategory: { $regex: searchText, $options: "i" } }
            ];
        }

        const currentPage = Math.max(1, Number(page) || 1);
        const perPage = Math.min(100, Math.max(1, Number(limit) || 10));

        const [products, totalProducts] = await Promise.all([
            Product.find(filter)
                .populate("vendor", "name email")
                .sort({ createdAt: -1 })
                .skip((currentPage - 1) * perPage)
                .limit(perPage),

            Product.countDocuments(filter)
        ]);

        res.status(200).json({
            success: true,
            totalProducts,
            currentPage,
            totalPages: Math.ceil(totalProducts / perPage),
            products
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to fetch products",
            error: error.message
        });
    }
};


// 5. Get All Rental Bookings
export const getAllAdminRentals = async (req, res) => {
    try {
        const { rentalStatus, page = 1, limit = 10 } = req.query;

        const filter = {};

        if (rentalStatus) {
            const allowedStatuses = [
                "Pending",
                "Confirmed",
                "Out for Delivery",
                "Active",
                "Completed",
                "Cancelled"
            ];

            if (!allowedStatuses.includes(rentalStatus)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid rental status"
                });
            }

            filter.rentalStatus = rentalStatus;
        }

        const currentPage = Math.max(1, Number(page) || 1);
        const perPage = Math.min(100, Math.max(1, Number(limit) || 10));

        const [rentals, totalRentals] = await Promise.all([
            Rental.find(filter)
                .populate("customer", "name email phone")
                .populate("items.product", "name category image")
                .sort({ createdAt: -1 })
                .skip((currentPage - 1) * perPage)
                .limit(perPage),

            Rental.countDocuments(filter)
        ]);

        res.status(200).json({
            success: true,
            totalRentals,
            currentPage,
            totalPages: Math.ceil(totalRentals / perPage),
            rentals
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to fetch rental bookings",
            error: error.message
        });
    }
};


// 6. Get All Maintenance Requests
export const getAllAdminMaintenanceRequests = async (req, res) => {
    try {
        const { status, priority, page = 1, limit = 10 } = req.query;

        const filter = {};

        const allowedStatuses = [
            "Submitted",
            "Under Review",
            "In Progress",
            "Resolved",
            "Rejected"
        ];

        const allowedPriorities = ["Low", "Medium", "High", "Urgent"];

        if (status) {
            if (!allowedStatuses.includes(status)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid maintenance status"
                });
            }

            filter.status = status;
        }

        if (priority) {
            if (!allowedPriorities.includes(priority)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid maintenance priority"
                });
            }

            filter.priority = priority;
        }

        const currentPage = Math.max(1, Number(page) || 1);
        const perPage = Math.min(100, Math.max(1, Number(limit) || 10));

        const [maintenanceRequests, totalRequests] = await Promise.all([
            Maintenance.find(filter)
                .populate("customer", "name email phone")
                .populate("rental", "rentalNumber rentalStatus deliveryDate")
                .populate("product", "name category image")
                .populate("vendor", "name email")
                .sort({ createdAt: -1 })
                .skip((currentPage - 1) * perPage)
                .limit(perPage),

            Maintenance.countDocuments(filter)
        ]);

        res.status(200).json({
            success: true,
            totalRequests,
            currentPage,
            totalPages: Math.ceil(totalRequests / perPage),
            maintenanceRequests
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to fetch maintenance requests",
            error: error.message
        });
    }
};