import { useEffect, useState } from "react";

import {
    LayoutDashboard,
    Users,
    Package,
    ShoppingBag,
    Wrench,
    ArrowLeft,
    RefreshCw,
    UserRound,
    Clock,
    CheckCircle,
    AlertCircle,
    XCircle,
    ShieldCheck,
    Search,
    Filter,
    IndianRupee,
    TrendingUp
} from "lucide-react";

import API from "../services/api";
import { useAuth } from "../context/AuthContext";

function AdminDashboard({ onClose }) {

    const { user: currentUser } = useAuth();

    const [activeTab, setActiveTab] = useState("overview");

    const [dashboard, setDashboard] = useState(null);
    const [users, setUsers] = useState([]);
    const [products, setProducts] = useState([]);
    const [rentals, setRentals] = useState([]);
    const [maintenance, setMaintenance] = useState([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [updatingUserId, setUpdatingUserId] = useState(null);
    const [actionMessage, setActionMessage] = useState("");
    const [actionError, setActionError] = useState("");

    // User filters
    const [searchTerm, setSearchTerm] = useState("");
    const [roleFilter, setRoleFilter] = useState("All");
    const [statusFilter, setStatusFilter] = useState("All");

    // Product filters
    const [productSearch, setProductSearch] = useState("");
    const [productCategory, setProductCategory] = useState("All");
    const [productStatus, setProductStatus] = useState("All");

    // Rental filters
    const [rentalSearch, setRentalSearch] = useState("");
    const [rentalStatusFilter, setRentalStatusFilter] = useState("All");
    const [paymentStatusFilter, setPaymentStatusFilter] = useState("All");

    // Maintenance filters
    const [maintenanceSearch, setMaintenanceSearch] = useState("");
    const [maintenanceStatusFilter, setMaintenanceStatusFilter] = useState("All");
    const [maintenancePriorityFilter, setMaintenancePriorityFilter] = useState("All");

    // ==========================================
    // FETCH ADMIN DATA
    // ==========================================

    const fetchAdminData = async () => {

        try {

            setLoading(true);
            setError("");

            const [
                dashboardResponse,
                usersResponse,
                productsResponse,
                rentalsResponse,
                maintenanceResponse
            ] = await Promise.all([
                API.get("/admin/dashboard"),
                API.get("/admin/users"),
                API.get("/admin/products"),
                API.get("/admin/rentals"),
                API.get("/admin/maintenance")
            ]);

            setDashboard(dashboardResponse.data);

            setUsers(usersResponse.data.users || []);
            setProducts(productsResponse.data.products || []);
            setRentals(rentalsResponse.data.rentals || []);

            setMaintenance(
                maintenanceResponse.data.maintenanceRequests || []
            );

        } catch (err) {

            console.error("Admin Dashboard Error:", err);

            setError(
                err.response?.data?.message ||
                "Unable to load admin dashboard data."
            );

        } finally {

            setLoading(false);

        }
    };

    useEffect(() => {
        fetchAdminData();
    }, []);

    // ==========================================
    // USER STATUS UPDATE
    // ==========================================

    const handleUserStatusChange = async (selectedUser) => {

        if (selectedUser.role === "admin") {
            setActionError("Admin accounts cannot be changed here.");
            return;
        }

        const currentUserId = currentUser?._id || currentUser?.id;

        if (
            currentUserId &&
            String(selectedUser._id) === String(currentUserId)
        ) {
            setActionError("You cannot change your own account status.");
            return;
        }

        const newStatus = selectedUser.isActive === false;
        const action = newStatus ? "activate" : "deactivate";

        const confirmed = window.confirm(
            `Are you sure you want to ${action} ${selectedUser.name}?`
        );

        if (!confirmed) return;

        try {

            setUpdatingUserId(selectedUser._id);
            setActionMessage("");
            setActionError("");

            const response = await API.put(
                `/admin/users/${selectedUser._id}/status`,
                { isActive: newStatus }
            );

            setUsers((previousUsers) =>
                previousUsers.map((user) =>
                    user._id === selectedUser._id
                        ? { ...user, isActive: newStatus }
                        : user
                )
            );

            setActionMessage(
                response.data.message ||
                `User ${action}d successfully.`
            );

        } catch (err) {

            console.error("User Status Update Error:", err);

            setActionError(
                err.response?.data?.message ||
                `Unable to ${action} user.`
            );

        } finally {

            setUpdatingUserId(null);

        }
    };

    // ==========================================
    // FILTER USERS
    // ==========================================

    const filteredUsers = users.filter((user) => {

        const search = searchTerm.trim().toLowerCase();

        const matchesSearch =
            user.name?.toLowerCase().includes(search) ||
            user.email?.toLowerCase().includes(search);

        const matchesRole =
            roleFilter === "All" ||
            user.role === roleFilter.toLowerCase();

        const matchesStatus =
            statusFilter === "All" ||
            (statusFilter === "Active"
                ? user.isActive !== false
                : user.isActive === false);

        return matchesSearch && matchesRole && matchesStatus;
    });

    // ==========================================
    // FILTER PRODUCTS
    // ==========================================

    const filteredProducts = products.filter((product) => {

        const search = productSearch.trim().toLowerCase();

        const matchesSearch =
            product.name?.toLowerCase().includes(search) ||
            product.brand?.toLowerCase().includes(search) ||
            product.vendor?.name?.toLowerCase().includes(search);

        const matchesCategory =
            productCategory === "All" ||
            product.category === productCategory;

        const matchesStatus =
            productStatus === "All" ||
            (productStatus === "Active"
                ? product.isActive !== false
                : product.isActive === false);

        return matchesSearch && matchesCategory && matchesStatus;
    });

    // ==========================================
    // FILTER RENTALS
    // ==========================================

    const filteredRentals = rentals.filter((rental) => {

        const search = rentalSearch.trim().toLowerCase();

        const matchesSearch =
            rental.rentalNumber?.toLowerCase().includes(search) ||
            rental.customer?.name?.toLowerCase().includes(search) ||
            rental.customer?.email?.toLowerCase().includes(search);

        const matchesRentalStatus =
            rentalStatusFilter === "All" ||
            rental.rentalStatus === rentalStatusFilter;

        const matchesPaymentStatus =
            paymentStatusFilter === "All" ||
            rental.paymentStatus === paymentStatusFilter;

        return (
            matchesSearch &&
            matchesRentalStatus &&
            matchesPaymentStatus
        );
    });

    // ==========================================
    // FILTER MAINTENANCE
    // ==========================================

    const filteredMaintenance = maintenance.filter((request) => {

        const search = maintenanceSearch.trim().toLowerCase();

        const matchesSearch =
            request.issueTitle?.toLowerCase().includes(search) ||
            request.customer?.name?.toLowerCase().includes(search) ||
            request.customer?.email?.toLowerCase().includes(search) ||
            request.product?.name?.toLowerCase().includes(search);

        const matchesStatus =
            maintenanceStatusFilter === "All" ||
            request.status === maintenanceStatusFilter;

        const matchesPriority =
            maintenancePriorityFilter === "All" ||
            request.priority === maintenancePriorityFilter;

        return (
            matchesSearch &&
            matchesStatus &&
            matchesPriority
        );
    });

    // ==========================================
    // BASIC STATISTICS
    // ==========================================

    const activeUsers = users.filter(
        (user) => user.isActive !== false
    ).length;

    const activeProducts = products.filter(
        (product) => product.isActive !== false
    ).length;

    const activeRentals = rentals.filter(
        (rental) => rental.rentalStatus === "Active"
    ).length;

    const pendingRentals = rentals.filter(
        (rental) => rental.rentalStatus === "Pending"
    ).length;

    const pendingMaintenance = maintenance.filter(
        (request) =>
            request.status !== "Resolved" &&
            request.status !== "Rejected"
    ).length;

    // ==========================================
    // ADMIN ANALYTICS
    // ==========================================

    // Revenue from paid rentals only

    const paidRevenue = rentals
        .filter((rental) => rental.paymentStatus === "Paid")
        .reduce(
            (total, rental) =>
                total + Number(rental.totalPayableAmount || 0),
            0
        );

    // Pending payment value

    const pendingRevenue = rentals
        .filter((rental) => rental.paymentStatus === "Pending")
        .reduce(
            (total, rental) =>
                total + Number(rental.totalPayableAmount || 0),
            0
        );

    // Currency formatting

    const formatCurrency = (amount) => {

        return new Intl.NumberFormat("en-IN", {
            style: "currency",
            currency: "INR",
            maximumFractionDigits: 0
        }).format(amount);

    };

    // Format dates safely for dashboard cards and tables.
    const formatDate = (value) => {

        if (!value) return "—";

        const date = new Date(value);

        if (Number.isNaN(date.getTime())) return "—";

        return date.toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });

    };

    // Rental status breakdown

    const rentalStatusData = [
        "Pending",
        "Confirmed",
        "Out for Delivery",
        "Active",
        "Completed",
        "Cancelled"
    ].map((status) => ({
        label: status,
        count: rentals.filter(
            (rental) => rental.rentalStatus === status
        ).length
    }));

    // Payment status breakdown

    const paymentStatusData = [
        "Paid",
        "Pending",
        "Failed",
        "Refunded"
    ].map((status) => ({
        label: status,
        count: rentals.filter(
            (rental) => rental.paymentStatus === status
        ).length
    }));

    // Maintenance priority breakdown

    const maintenancePriorityData = [
        "High",
        "Medium",
        "Low"
    ].map((priority) => ({
        label: priority,
        count: maintenance.filter(
            (request) => request.priority === priority
        ).length
    }));

    // Monthly rental performance - last six months

    const monthlyRentalData = (() => {

        const months = [];

        const currentDate = new Date();

        for (let i = 5; i >= 0; i--) {

            const date = new Date(
                currentDate.getFullYear(),
                currentDate.getMonth() - i,
                1
            );

            const year = date.getFullYear();
            const month = date.getMonth();

            const monthRentals = rentals.filter((rental) => {

                if (!rental.createdAt) return false;

                const rentalDate = new Date(rental.createdAt);

                return (
                    !Number.isNaN(rentalDate.getTime()) &&
                    rentalDate.getFullYear() === year &&
                    rentalDate.getMonth() === month
                );

            });

            const paidAmount = monthRentals
                .filter(
                    (rental) => rental.paymentStatus === "Paid"
                )
                .reduce(
                    (total, rental) =>
                        total + Number(rental.totalPayableAmount || 0),
                    0
                );

            months.push({
                label: date.toLocaleDateString("en-IN", {
                    month: "short",
                    year: "2-digit"
                }),
                count: monthRentals.length,
                revenue: paidAmount
            });

        }

        return months;

    })();

    const maxMonthlyRentals = Math.max(
        1,
        ...monthlyRentalData.map((item) => item.count)
    );

    const maxPriorityCount = Math.max(
        1,
        ...maintenancePriorityData.map((item) => item.count)
    );

    const maxRentalStatusCount = Math.max(
        1,
        ...rentalStatusData.map((item) => item.count)
    );

    const maxPaymentStatusCount = Math.max(
        1,
        ...paymentStatusData.map((item) => item.count)
    );

    // ==========================================
    // NAVIGATION TABS
    // ==========================================

    const tabs = [
        { id: "overview", label: "Overview", icon: LayoutDashboard },
        { id: "users", label: "Users", icon: Users },
        { id: "products", label: "Products", icon: Package },
        { id: "rentals", label: "Rentals", icon: ShoppingBag },
        { id: "maintenance", label: "Maintenance", icon: Wrench }
    ];

    // ==========================================
    // STAT CARD
    // ==========================================

    const StatCard = ({ title, value, icon: Icon, color }) => (

        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">

            <div className="flex justify-between items-center">

                <div>

                    <p className="text-sm text-slate-500 font-medium">
                        {title}
                    </p>

                    <h3 className="text-3xl font-bold text-slate-900 mt-2">
                        {value}
                    </h3>

                </div>

                <div className={`${color} p-4 rounded-xl`}>
                    <Icon size={25} />
                </div>

            </div>

        </div>
    );

    // ==========================================
    // STATUS BADGE
    // ==========================================

    const StatusBadge = ({ status }) => {

        const styles = {
            Active: "bg-green-100 text-green-700",
            Inactive: "bg-red-100 text-red-700",
            Pending: "bg-yellow-100 text-yellow-700",
            Confirmed: "bg-blue-100 text-blue-700",
            "Out for Delivery": "bg-purple-100 text-purple-700",
            Completed: "bg-green-100 text-green-700",
            Cancelled: "bg-red-100 text-red-700",
            Paid: "bg-green-100 text-green-700",
            Failed: "bg-red-100 text-red-700",
            Refunded: "bg-blue-100 text-blue-700",
            Submitted: "bg-yellow-100 text-yellow-700",
            "Under Review": "bg-blue-100 text-blue-700",
            "In Progress": "bg-purple-100 text-purple-700",
            Resolved: "bg-green-100 text-green-700",
            Rejected: "bg-red-100 text-red-700",
            Low: "bg-green-100 text-green-700",
            Medium: "bg-orange-100 text-orange-700",
            High: "bg-red-100 text-red-700"
        };

        return (

            <span
                className={`px-3 py-1 rounded-full text-xs font-semibold ${
                    styles[status] || "bg-slate-100 text-slate-600"
                }`}
            >
                {status || "Unknown"}
            </span>

        );
    };

    // ==========================================
    // ANALYTICS BAR
    // ==========================================

    const AnalyticsBar = ({ label, count, maximum, color }) => {

        const percentage =
            maximum > 0 ? (count / maximum) * 100 : 0;

        return (

            <div className="mb-5">

                <div className="flex justify-between items-center mb-2">

                    <span className="text-sm font-medium text-slate-700">
                        {label}
                    </span>

                    <span className="text-sm font-bold text-slate-900">
                        {count}
                    </span>

                </div>

                <div className="w-full bg-slate-100 rounded-full h-3 overflow-hidden">

                    <div
                        className={`${color} h-3 rounded-full transition-all duration-500`}
                        style={{
                            width: `${percentage}%`
                        }}
                    />

                </div>

            </div>

        );
    };

    // ==========================================
    // LOADING SCREEN
    // ==========================================

    if (loading) {

        return (

            <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50">

                <div className="w-12 h-12 border-4 border-blue-700 border-t-transparent rounded-full animate-spin"></div>

                <p className="text-slate-500 mt-4">
                    Loading Admin Dashboard...
                </p>

            </div>

        );
    }

    // ==========================================
    // ERROR SCREEN
    // ==========================================

    if (error) {

        return (

            <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 px-6">

                <AlertCircle size={45} className="text-red-500" />

                <h2 className="text-xl font-bold mt-4">
                    Unable to Load Dashboard
                </h2>

                <p className="text-slate-500 mt-2 text-center">
                    {error}
                </p>

                <button
                    onClick={fetchAdminData}
                    className="mt-6 bg-blue-700 text-white px-6 py-3 rounded-xl"
                >
                    Try Again
                </button>

                <button
                    onClick={onClose}
                    className="mt-3 text-slate-600 font-semibold"
                >
                    Back to Home
                </button>

            </div>

        );
    }

    // ==========================================
    // MAIN DASHBOARD
    // ==========================================

    return (

        <div className="min-h-screen bg-slate-50">

            {/* HEADER */}

            <header className="bg-white border-b sticky top-0 z-40">

                <div className="max-w-7xl mx-auto px-6 py-5 flex flex-wrap justify-between items-center gap-4">

                    <div>

                        <h1 className="text-2xl md:text-3xl font-bold text-blue-700">
                            RentEase Admin
                        </h1>

                        <p className="text-sm text-slate-500 mt-1">
                            Platform Management Dashboard
                        </p>

                    </div>

                    <div className="flex gap-3">

                        <button
                            onClick={fetchAdminData}
                            className="flex items-center gap-2 border px-4 py-2.5 rounded-xl hover:bg-slate-50"
                        >
                            <RefreshCw size={17} />
                            Refresh
                        </button>

                        <button
                            onClick={onClose}
                            className="flex items-center gap-2 bg-blue-700 text-white px-4 py-2.5 rounded-xl hover:bg-blue-800"
                        >
                            <ArrowLeft size={17} />
                            Home
                        </button>

                    </div>

                </div>

            </header>

            <main className="max-w-7xl mx-auto px-6 py-8">

                {/* WELCOME */}

                <div className="bg-gradient-to-r from-blue-700 to-indigo-700 text-white rounded-2xl p-7 md:p-9 mb-8">

                    <p className="text-blue-100">
                        Administration
                    </p>

                    <h2 className="text-3xl font-bold mt-2">
                        Welcome to RentEase!
                    </h2>

                    <p className="text-blue-100 mt-3">
                        Monitor users, products, rentals and maintenance requests from one place.
                    </p>

                </div>

                {/* NAVIGATION */}

                <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2 pb-3 mb-8">

                    {tabs.map((tab) => {

                        const Icon = tab.icon;

                        return (

                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={`flex items-center justify-center sm:justify-start gap-2 px-3 sm:px-5 py-3 rounded-xl whitespace-nowrap text-sm sm:text-base font-semibold transition ${
                                    activeTab === tab.id
                                        ? "bg-blue-700 text-white"
                                        : "bg-white border text-slate-600 hover:bg-blue-50"
                                }`}
                            >
                                <Icon size={18} />
                                {tab.label}
                            </button>

                        );

                    })}

                </div>

                {/* ================================== */}
                {/* OVERVIEW AND ANALYTICS */}
                {/* ================================== */}

                {activeTab === "overview" && (

                    <>

                        <h2 className="text-2xl font-bold mb-6">
                            Dashboard Overview
                        </h2>

                        {/* MAIN STATISTICS */}

                        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">

                            <StatCard
                                title="Total Users"
                                value={users.length}
                                icon={Users}
                                color="bg-blue-100 text-blue-700"
                            />

                            <StatCard
                                title="Active Users"
                                value={activeUsers}
                                icon={UserRound}
                                color="bg-green-100 text-green-700"
                            />

                            <StatCard
                                title="Total Products"
                                value={products.length}
                                icon={Package}
                                color="bg-purple-100 text-purple-700"
                            />

                            <StatCard
                                title="Active Products"
                                value={activeProducts}
                                icon={CheckCircle}
                                color="bg-green-100 text-green-700"
                            />

                            <StatCard
                                title="Active Rentals"
                                value={activeRentals}
                                icon={ShoppingBag}
                                color="bg-blue-100 text-blue-700"
                            />

                            <StatCard
                                title="Pending Rentals"
                                value={pendingRentals}
                                icon={Clock}
                                color="bg-yellow-100 text-yellow-700"
                            />

                            <StatCard
                                title="Maintenance Requests"
                                value={maintenance.length}
                                icon={Wrench}
                                color="bg-orange-100 text-orange-700"
                            />

                            <StatCard
                                title="Open Maintenance"
                                value={pendingMaintenance}
                                icon={AlertCircle}
                                color="bg-red-100 text-red-700"
                            />

                        </div>

                        {/* REVENUE ANALYTICS */}

                        <h2 className="text-2xl font-bold mt-10 mb-6">
                            Revenue & Payment Analytics
                        </h2>

                        <div className="grid md:grid-cols-2 gap-5">

                            <div className="bg-white border rounded-2xl p-6 shadow-sm">

                                <div className="flex justify-between items-center">

                                    <div>

                                        <p className="text-sm text-slate-500 font-medium">
                                            Total Paid Rental Value
                                        </p>

                                        <h3 className="text-3xl font-bold text-green-700 mt-3">
                                            {formatCurrency(paidRevenue)}
                                        </h3>

                                    </div>

                                    <div className="bg-green-100 text-green-700 p-4 rounded-xl">
                                        <IndianRupee size={27} />
                                    </div>

                                </div>

                                <p className="text-xs text-slate-500 mt-4">
                                    Sum of rentals currently marked as Paid.
                                </p>

                            </div>

                            <div className="bg-white border rounded-2xl p-6 shadow-sm">

                                <div className="flex justify-between items-center">

                                    <div>

                                        <p className="text-sm text-slate-500 font-medium">
                                            Pending Payment Value
                                        </p>

                                        <h3 className="text-3xl font-bold text-orange-600 mt-3">
                                            {formatCurrency(pendingRevenue)}
                                        </h3>

                                    </div>

                                    <div className="bg-orange-100 text-orange-700 p-4 rounded-xl">
                                        <Clock size={27} />
                                    </div>

                                </div>

                                <p className="text-xs text-slate-500 mt-4">
                                    Sum of rentals currently awaiting payment.
                                </p>

                            </div>

                        </div>

                        {/* RENTAL AND PAYMENT BREAKDOWN */}

                        <h2 className="text-2xl font-bold mt-10 mb-6">
                            Rental & Payment Statistics
                        </h2>

                        <div className="grid lg:grid-cols-2 gap-6">

                            {/* RENTAL STATUS */}

                            <div className="bg-white border rounded-2xl p-6 shadow-sm">

                                <h3 className="text-lg font-bold mb-6">
                                    Rental Status Breakdown
                                </h3>

                                {rentalStatusData.map((item) => (

                                    <AnalyticsBar
                                        key={item.label}
                                        label={item.label}
                                        count={item.count}
                                        maximum={maxRentalStatusCount}
                                        color={
                                            item.label === "Completed"
                                                ? "bg-green-500"
                                                : item.label === "Cancelled"
                                                    ? "bg-red-500"
                                                    : item.label === "Active"
                                                        ? "bg-blue-500"
                                                        : "bg-indigo-500"
                                        }
                                    />

                                ))}

                                {rentals.length === 0 && (

                                    <p className="text-sm text-slate-400 text-center">
                                        No rental data available.
                                    </p>

                                )}

                            </div>

                            {/* PAYMENT STATUS */}

                            <div className="bg-white border rounded-2xl p-6 shadow-sm">

                                <h3 className="text-lg font-bold mb-6">
                                    Payment Status Breakdown
                                </h3>

                                {paymentStatusData.map((item) => (

                                    <AnalyticsBar
                                        key={item.label}
                                        label={item.label}
                                        count={item.count}
                                        maximum={maxPaymentStatusCount}
                                        color={
                                            item.label === "Paid"
                                                ? "bg-green-500"
                                                : item.label === "Pending"
                                                    ? "bg-orange-500"
                                                    : item.label === "Failed"
                                                        ? "bg-red-500"
                                                        : "bg-blue-500"
                                        }
                                    />

                                ))}

                                {rentals.length === 0 && (

                                    <p className="text-sm text-slate-400 text-center">
                                        No payment data available.
                                    </p>

                                )}

                            </div>

                        </div>

                        {/* MAINTENANCE ANALYTICS */}

                        <h2 className="text-2xl font-bold mt-10 mb-6">
                            Maintenance Analytics
                        </h2>

                        <div className="grid md:grid-cols-2 gap-6">

                            {/* PRIORITY DISTRIBUTION */}

                            <div className="bg-white border rounded-2xl p-6 shadow-sm">

                                <h3 className="text-lg font-bold mb-6">
                                    Maintenance Priority Distribution
                                </h3>

                                {maintenancePriorityData.map((item) => (

                                    <AnalyticsBar
                                        key={item.label}
                                        label={`${item.label} Priority`}
                                        count={item.count}
                                        maximum={maxPriorityCount}
                                        color={
                                            item.label === "High"
                                                ? "bg-red-500"
                                                : item.label === "Medium"
                                                    ? "bg-orange-500"
                                                    : "bg-green-500"
                                        }
                                    />

                                ))}

                                {maintenance.length === 0 && (

                                    <p className="text-sm text-slate-400 text-center">
                                        No maintenance data available.
                                    </p>

                                )}

                            </div>

                            {/* MAINTENANCE SUMMARY */}

                            <div className="bg-white border rounded-2xl p-6 shadow-sm">

                                <h3 className="text-lg font-bold mb-6">
                                    Maintenance Summary
                                </h3>

                                <div className="space-y-5">

                                    <div className="flex justify-between items-center border-b pb-4">

                                        <span className="text-slate-600">
                                            Total Requests
                                        </span>

                                        <strong className="text-xl">
                                            {maintenance.length}
                                        </strong>

                                    </div>

                                    <div className="flex justify-between items-center border-b pb-4">

                                        <span className="text-slate-600">
                                            Open Requests
                                        </span>

                                        <strong className="text-xl text-orange-600">
                                            {pendingMaintenance}
                                        </strong>

                                    </div>

                                    <div className="flex justify-between items-center border-b pb-4">

                                        <span className="text-slate-600">
                                            Resolved Requests
                                        </span>

                                        <strong className="text-xl text-green-600">
                                            {maintenance.filter(
                                                (request) =>
                                                    request.status === "Resolved"
                                            ).length}
                                        </strong>

                                    </div>

                                    <div className="flex justify-between items-center">

                                        <span className="text-slate-600">
                                            Rejected Requests
                                        </span>

                                        <strong className="text-xl text-red-600">
                                            {maintenance.filter(
                                                (request) =>
                                                    request.status === "Rejected"
                                            ).length}
                                        </strong>

                                    </div>

                                </div>

                            </div>

                        </div>

                        {/* MONTHLY RENTAL PERFORMANCE */}

                        <h2 className="text-2xl font-bold mt-10 mb-6">
                            Monthly Rental Performance
                        </h2>

                        <div className="bg-white border rounded-2xl p-6 shadow-sm">

                            <div className="flex flex-wrap justify-between items-center gap-3 mb-8">

                                <div>

                                    <h3 className="text-lg font-bold">
                                        Rental Growth
                                    </h3>

                                    <p className="text-sm text-slate-500 mt-1">
                                        Number of rentals created during the last six months.
                                    </p>

                                </div>

                                <div className="bg-blue-50 text-blue-700 p-3 rounded-xl">
                                    <TrendingUp size={25} />
                                </div>

                            </div>

                            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-5">

                                {monthlyRentalData.map((item) => (

                                    <div
                                        key={item.label}
                                        className="text-center"
                                    >

                                        <div className="h-44 flex items-end justify-center">

                                            <div
                                                className="w-12 bg-blue-600 rounded-t-xl transition-all duration-500"
                                                style={{
                                                    height: `${
                                                        item.count === 0
                                                            ? 4
                                                            : Math.max(
                                                                8,
                                                                (item.count / maxMonthlyRentals) * 100
                                                            )
                                                    }%`
                                                }}
                                                title={`${item.count} rentals`}
                                            />

                                        </div>

                                        <p className="font-bold text-slate-900 mt-3">
                                            {item.count}
                                        </p>

                                        <p className="text-xs text-slate-500 mt-1">
                                            {item.label}
                                        </p>

                                        <p className="text-xs text-green-700 font-semibold mt-2">
                                            {formatCurrency(item.revenue)}
                                        </p>

                                    </div>

                                ))}

                            </div>

                            {rentals.length === 0 && (

                                <p className="text-sm text-slate-400 text-center mt-5">
                                    No rental records available for monthly analysis.
                                </p>

                            )}

                            <p className="text-xs text-slate-400 mt-6 border-t pt-4">
                                Monthly revenue represents the paid rental value of rentals
                                created in that month. It is not recurring monthly revenue.
                            </p>

                        </div>

                        {/* PLATFORM SUMMARY */}

                        <div className="bg-white rounded-2xl border p-6 mt-8">

                            <h3 className="text-lg font-bold mb-4">
                                Platform Summary
                            </h3>

                            <div className="grid sm:grid-cols-2 gap-5 text-sm">

                                <p className="text-slate-600">

                                    Total rental orders:{" "}

                                    <strong className="text-slate-900">
                                        {rentals.length}
                                    </strong>

                                </p>

                                <p className="text-slate-600">

                                    Total maintenance requests:{" "}

                                    <strong className="text-slate-900">
                                        {maintenance.length}
                                    </strong>

                                </p>

                            </div>

                        </div>

                    </>

                )}

                {/* ================================== */}
                {/* USERS */}
                {/* ================================== */}

                {activeTab === "users" && (

                    <section>

                        <div className="flex flex-wrap justify-between items-center gap-3 mb-6">

                            <div>

                                <h2 className="text-2xl font-bold">
                                    User Management
                                </h2>

                                <p className="text-sm text-slate-500 mt-1">
                                    Manage customer and vendor account access.
                                </p>

                            </div>

                            <div className="flex items-center gap-2 text-sm text-slate-500">
                                <ShieldCheck size={18} />
                                Admin accounts are protected
                            </div>

                        </div>

                        {actionMessage && (

                            <div className="bg-green-50 border border-green-200 text-green-700 p-4 rounded-xl mb-5 flex items-center gap-2">

                                <CheckCircle size={19} />
                                {actionMessage}

                            </div>

                        )}

                        {actionError && (

                            <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl mb-5 flex items-center gap-2">

                                <AlertCircle size={19} />
                                {actionError}

                                <button
                                    onClick={() => setActionError("")}
                                    className="ml-auto"
                                >
                                    <XCircle size={18} />
                                </button>

                            </div>

                        )}

                        {/* USER SEARCH AND FILTERS */}

                        <div className="bg-white border rounded-2xl p-5 mb-5">

                            <div className="grid md:grid-cols-3 gap-4">

                                <div>

                                    <label className="block text-sm font-semibold text-slate-700 mb-2">
                                        Search Users
                                    </label>

                                    <div className="relative">

                                        <Search
                                            size={19}
                                            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                                        />

                                        <input
                                            type="text"
                                            value={searchTerm}
                                            onChange={(e) => setSearchTerm(e.target.value)}
                                            placeholder="Search name or email..."
                                            className="w-full border border-slate-300 rounded-xl py-3 pl-10 pr-4 outline-none focus:ring-2 focus:ring-blue-500"
                                        />

                                    </div>

                                </div>

                                <div>

                                    <label className="block text-sm font-semibold text-slate-700 mb-2">
                                        Filter by Role
                                    </label>

                                    <select
                                        value={roleFilter}
                                        onChange={(e) => setRoleFilter(e.target.value)}
                                        className="w-full border border-slate-300 rounded-xl py-3 px-4 outline-none focus:ring-2 focus:ring-blue-500"
                                    >
                                        <option value="All">All Roles</option>
                                        <option value="Customer">Customer</option>
                                        <option value="Vendor">Vendor</option>
                                        <option value="Admin">Admin</option>
                                    </select>

                                </div>

                                <div>

                                    <label className="block text-sm font-semibold text-slate-700 mb-2">
                                        Filter by Status
                                    </label>

                                    <select
                                        value={statusFilter}
                                        onChange={(e) => setStatusFilter(e.target.value)}
                                        className="w-full border border-slate-300 rounded-xl py-3 px-4 outline-none focus:ring-2 focus:ring-blue-500"
                                    >
                                        <option value="All">All Statuses</option>
                                        <option value="Active">Active</option>
                                        <option value="Inactive">Inactive</option>
                                    </select>

                                </div>

                            </div>

                            <div className="flex flex-wrap justify-between items-center gap-3 mt-5 pt-4 border-t">

                                <p className="text-sm text-slate-600 flex items-center gap-2">

                                    <Filter size={17} />

                                    Showing <strong>{filteredUsers.length}</strong> of{" "}
                                    <strong>{users.length}</strong> users

                                </p>

                                <button
                                    onClick={() => {
                                        setSearchTerm("");
                                        setRoleFilter("All");
                                        setStatusFilter("All");
                                    }}
                                    className="text-sm text-blue-700 font-semibold hover:underline"
                                >
                                    Clear Filters
                                </button>

                            </div>

                        </div>

                        {/* USERS TABLE */}

                        <div className="bg-white border rounded-2xl overflow-x-auto">

                            <table className="w-full text-sm text-left">

                                <thead className="bg-slate-100 text-slate-600">

                                    <tr>
                                        <th className="p-4">Name</th>
                                        <th className="p-4">Email</th>
                                        <th className="p-4">Role</th>
                                        <th className="p-4">Phone</th>
                                        <th className="p-4">Status</th>
                                        <th className="p-4">Action</th>
                                    </tr>

                                </thead>

                                <tbody>

                                    {filteredUsers.map((user) => {

                                        const isActive = user.isActive !== false;
                                        const isAdmin = user.role === "admin";

                                        const currentUserId =
                                            currentUser?._id || currentUser?.id;

                                        const isCurrentUser =
                                            currentUserId &&
                                            String(user._id) === String(currentUserId);

                                        const isUpdating =
                                            updatingUserId === user._id;

                                        return (

                                            <tr
                                                key={user._id}
                                                className="border-t hover:bg-slate-50"
                                            >

                                                <td className="p-4 font-semibold">
                                                    {user.name}
                                                </td>

                                                <td className="p-4">
                                                    {user.email}
                                                </td>

                                                <td className="p-4 capitalize">
                                                    {user.role}
                                                </td>

                                                <td className="p-4">
                                                    {user.phone || "—"}
                                                </td>

                                                <td className="p-4">
                                                    <StatusBadge
                                                        status={isActive ? "Active" : "Inactive"}
                                                    />
                                                </td>

                                                <td className="p-4">

                                                    {isAdmin || isCurrentUser ? (

                                                        <span className="text-xs text-slate-400 font-medium">
                                                            Protected
                                                        </span>

                                                    ) : (

                                                        <button
                                                            onClick={() => handleUserStatusChange(user)}
                                                            disabled={isUpdating}
                                                            className={`px-4 py-2 rounded-lg text-xs font-semibold transition disabled:opacity-50 ${
                                                                isActive
                                                                    ? "bg-red-50 text-red-700 hover:bg-red-100"
                                                                    : "bg-green-50 text-green-700 hover:bg-green-100"
                                                            }`}
                                                        >
                                                            {isUpdating
                                                                ? "Updating..."
                                                                : isActive
                                                                    ? "Deactivate"
                                                                    : "Activate"
                                                            }
                                                        </button>

                                                    )}

                                                </td>

                                            </tr>

                                        );

                                    })}

                                </tbody>

                            </table>

                            {filteredUsers.length === 0 && (

                                <div className="p-10 text-center">

                                    <Users size={35} className="mx-auto text-slate-300" />

                                    <p className="text-slate-500 mt-3">
                                        No users match your search or filters.
                                    </p>

                                </div>

                            )}

                        </div>

                    </section>

                )}

                {/* ================================== */}
                {/* PRODUCTS */}
                {/* ================================== */}

                {activeTab === "products" && (

                    <section>

                        <div className="flex flex-wrap justify-between items-center gap-3 mb-6">

                            <div>

                                <h2 className="text-2xl font-bold">
                                    Product Management
                                </h2>

                                <p className="text-sm text-slate-500 mt-1">
                                    Search and monitor products listed on RentEase.
                                </p>

                            </div>

                            <div className="bg-blue-50 text-blue-700 px-4 py-2 rounded-xl text-sm font-semibold">
                                {products.length} Total Products
                            </div>

                        </div>

                        {/* PRODUCT SEARCH AND FILTERS */}

                        <div className="bg-white border rounded-2xl p-5 mb-6">

                            <div className="grid md:grid-cols-3 gap-4">

                                <div>

                                    <label className="block text-sm font-semibold text-slate-700 mb-2">
                                        Search Products
                                    </label>

                                    <div className="relative">

                                        <Search
                                            size={19}
                                            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                                        />

                                        <input
                                            type="text"
                                            value={productSearch}
                                            onChange={(e) => setProductSearch(e.target.value)}
                                            placeholder="Name, brand or vendor..."
                                            className="w-full border border-slate-300 rounded-xl py-3 pl-10 pr-4 outline-none focus:ring-2 focus:ring-blue-500"
                                        />

                                    </div>

                                </div>

                                <div>

                                    <label className="block text-sm font-semibold text-slate-700 mb-2">
                                        Filter by Category
                                    </label>

                                    <select
                                        value={productCategory}
                                        onChange={(e) => setProductCategory(e.target.value)}
                                        className="w-full border border-slate-300 rounded-xl py-3 px-4 outline-none focus:ring-2 focus:ring-blue-500"
                                    >
                                        <option value="All">All Categories</option>
                                        <option value="Furniture">Furniture</option>
                                        <option value="Appliances">Appliances</option>
                                        <option value="Electronics">Electronics</option>
                                    </select>

                                </div>

                                <div>

                                    <label className="block text-sm font-semibold text-slate-700 mb-2">
                                        Filter by Status
                                    </label>

                                    <select
                                        value={productStatus}
                                        onChange={(e) => setProductStatus(e.target.value)}
                                        className="w-full border border-slate-300 rounded-xl py-3 px-4 outline-none focus:ring-2 focus:ring-blue-500"
                                    >
                                        <option value="All">All Statuses</option>
                                        <option value="Active">Active</option>
                                        <option value="Inactive">Inactive</option>
                                    </select>

                                </div>

                            </div>

                            <div className="flex flex-wrap justify-between items-center gap-3 mt-5 pt-4 border-t">

                                <p className="text-sm text-slate-600 flex items-center gap-2">

                                    <Filter size={17} />

                                    Showing <strong>{filteredProducts.length}</strong> of{" "}
                                    <strong>{products.length}</strong> products

                                </p>

                                <button
                                    onClick={() => {
                                        setProductSearch("");
                                        setProductCategory("All");
                                        setProductStatus("All");
                                    }}
                                    className="text-sm text-blue-700 font-semibold hover:underline"
                                >
                                    Clear Filters
                                </button>

                            </div>

                        </div>

                        {/* PRODUCT CARDS */}

                        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">

                            {filteredProducts.map((product) => (

                                <div
                                    key={product._id}
                                    className="bg-white border rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition"
                                >

                                    <img
                                        src={
                                            product.image ||
                                            "https://placehold.co/600x400?text=RentEase+Product"
                                        }
                                        alt={product.name}
                                        onError={(e) => {
                                            e.currentTarget.src =
                                                "https://placehold.co/600x400?text=RentEase+Product";
                                        }}
                                        className="w-full h-44 object-cover"
                                    />

                                    <div className="p-5">

                                        <div className="flex justify-between items-start gap-2">

                                            <h3 className="font-bold text-slate-900">
                                                {product.name}
                                            </h3>

                                            <StatusBadge
                                                status={
                                                    product.isActive === false
                                                        ? "Inactive"
                                                        : "Active"
                                                }
                                            />

                                        </div>

                                        <p className="text-sm text-slate-500 mt-2">
                                            {product.category} / {product.subCategory}
                                        </p>

                                        <p className="text-sm text-slate-600 mt-2">
                                            Brand: {product.brand || "—"}
                                        </p>

                                        <p className="text-sm text-slate-600 mt-2">
                                            Vendor: {product.vendor?.name || "—"}
                                        </p>

                                        <p className="font-bold text-blue-700 mt-3">
                                            ₹{product.rentalPrice ?? "—"} / month
                                        </p>

                                        <div className="grid grid-cols-2 gap-3 mt-4">

                                            <div className="bg-slate-50 rounded-xl p-3">

                                                <p className="text-xs text-slate-500">
                                                    Total Stock
                                                </p>

                                                <p className="text-xl font-bold text-slate-900">
                                                    {product.stock ?? 0}
                                                </p>

                                            </div>

                                            <div className="bg-green-50 rounded-xl p-3">

                                                <p className="text-xs text-green-700">
                                                    Available Stock
                                                </p>

                                                <p className="text-xl font-bold text-green-700">
                                                    {product.availableStock ?? 0}
                                                </p>

                                            </div>

                                        </div>

                                    </div>

                                </div>

                            ))}

                        </div>

                        {filteredProducts.length === 0 && (

                            <div className="bg-white border rounded-2xl p-10 text-center">

                                <Package size={40} className="mx-auto text-slate-300" />

                                <h3 className="font-bold text-slate-700 mt-3">
                                    No Products Found
                                </h3>

                                <p className="text-sm text-slate-500 mt-2">
                                    Try changing your search or filters.
                                </p>

                            </div>

                        )}

                    </section>

                )}

                {/* ================================== */}
                {/* RENTALS */}
                {/* ================================== */}

                {activeTab === "rentals" && (

                    <section>

                        <div className="flex flex-wrap justify-between items-center gap-3 mb-6">

                            <div>

                                <h2 className="text-2xl font-bold">
                                    Rental Management
                                </h2>

                                <p className="text-sm text-slate-500 mt-1">
                                    Search and monitor customer rental orders and payments.
                                </p>

                            </div>

                            <div className="bg-blue-50 text-blue-700 px-4 py-2 rounded-xl text-sm font-semibold">
                                {rentals.length} Total Rentals
                            </div>

                        </div>

                        {/* RENTAL SEARCH AND FILTERS */}

                        <div className="bg-white border rounded-2xl p-5 mb-6">

                            <div className="grid md:grid-cols-3 gap-4">

                                <div>

                                    <label className="block text-sm font-semibold text-slate-700 mb-2">
                                        Search Rentals
                                    </label>

                                    <div className="relative">

                                        <Search
                                            size={19}
                                            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                                        />

                                        <input
                                            type="text"
                                            value={rentalSearch}
                                            onChange={(e) => setRentalSearch(e.target.value)}
                                            placeholder="Rental number or customer..."
                                            className="w-full border border-slate-300 rounded-xl py-3 pl-10 pr-4 outline-none focus:ring-2 focus:ring-blue-500"
                                        />

                                    </div>

                                </div>

                                <div>

                                    <label className="block text-sm font-semibold text-slate-700 mb-2">
                                        Filter by Rental Status
                                    </label>

                                    <select
                                        value={rentalStatusFilter}
                                        onChange={(e) => setRentalStatusFilter(e.target.value)}
                                        className="w-full border border-slate-300 rounded-xl py-3 px-4 outline-none focus:ring-2 focus:ring-blue-500"
                                    >
                                        <option value="All">All Rental Statuses</option>
                                        <option value="Pending">Pending</option>
                                        <option value="Confirmed">Confirmed</option>
                                        <option value="Out for Delivery">Out for Delivery</option>
                                        <option value="Active">Active</option>
                                        <option value="Completed">Completed</option>
                                        <option value="Cancelled">Cancelled</option>
                                    </select>

                                </div>

                                <div>

                                    <label className="block text-sm font-semibold text-slate-700 mb-2">
                                        Filter by Payment Status
                                    </label>

                                    <select
                                        value={paymentStatusFilter}
                                        onChange={(e) => setPaymentStatusFilter(e.target.value)}
                                        className="w-full border border-slate-300 rounded-xl py-3 px-4 outline-none focus:ring-2 focus:ring-blue-500"
                                    >
                                        <option value="All">All Payment Statuses</option>
                                        <option value="Pending">Pending</option>
                                        <option value="Paid">Paid</option>
                                        <option value="Failed">Failed</option>
                                        <option value="Refunded">Refunded</option>
                                    </select>

                                </div>

                            </div>

                            <div className="flex flex-wrap justify-between items-center gap-3 mt-5 pt-4 border-t">

                                <p className="text-sm text-slate-600 flex items-center gap-2">

                                    <Filter size={17} />

                                    Showing <strong>{filteredRentals.length}</strong> of{" "}
                                    <strong>{rentals.length}</strong> rentals

                                </p>

                                <button
                                    onClick={() => {
                                        setRentalSearch("");
                                        setRentalStatusFilter("All");
                                        setPaymentStatusFilter("All");
                                    }}
                                    className="text-sm text-blue-700 font-semibold hover:underline"
                                >
                                    Clear Filters
                                </button>

                            </div>

                        </div>

                        {/* RENTALS TABLE */}

                        <div className="bg-white border rounded-2xl overflow-x-auto">

                            <table className="w-full text-sm text-left">

                                <thead className="bg-slate-100 text-slate-600">

                                    <tr>
                                        <th className="p-4">Rental Number</th>
                                        <th className="p-4">Customer</th>
                                        <th className="p-4">Delivery Date</th>
                                        <th className="p-4">Total</th>
                                        <th className="p-4">Payment</th>
                                        <th className="p-4">Status</th>
                                    </tr>

                                </thead>

                                <tbody>

                                    {filteredRentals.map((rental) => (

                                        <tr
                                            key={rental._id}
                                            className="border-t hover:bg-slate-50"
                                        >

                                            <td className="p-4 font-semibold">
                                                {rental.rentalNumber || "—"}
                                            </td>

                                            <td className="p-4">

                                                <p className="font-medium text-slate-800">
                                                    {rental.customer?.name || "—"}
                                                </p>

                                                <p className="text-xs text-slate-500 mt-1">
                                                    {rental.customer?.email || ""}
                                                </p>

                                            </td>

                                            <td className="p-4">
                                                {rental.deliveryDate
                                                    ? new Date(rental.deliveryDate).toLocaleDateString()
                                                    : "—"}
                                            </td>

                                            <td className="p-4 font-semibold">
                                                ₹{rental.totalPayableAmount ?? "—"}
                                            </td>

                                            <td className="p-4">
                                                <StatusBadge
                                                    status={rental.paymentStatus}
                                                />
                                            </td>

                                            <td className="p-4">
                                                <StatusBadge
                                                    status={rental.rentalStatus}
                                                />
                                            </td>

                                        </tr>

                                    ))}

                                </tbody>

                            </table>

                            {filteredRentals.length === 0 && (

                                <div className="p-10 text-center">

                                    <ShoppingBag
                                        size={40}
                                        className="mx-auto text-slate-300"
                                    />

                                    <h3 className="font-bold text-slate-700 mt-3">
                                        No Rentals Found
                                    </h3>

                                    <p className="text-sm text-slate-500 mt-2">
                                        No rentals match your search or selected filters.
                                    </p>

                                </div>

                            )}

                        </div>

                    </section>

                )}

                {/* ================================== */}
                {/* MAINTENANCE */}
                {/* ================================== */}

                {activeTab === "maintenance" && (

                    <section>

                        <div className="flex flex-wrap justify-between items-center gap-3 mb-6">

                            <div>

                                <h2 className="text-2xl font-bold">
                                    Maintenance Management
                                </h2>

                                <p className="text-sm text-slate-500 mt-1">
                                    Search and monitor customer maintenance requests.
                                </p>

                            </div>

                            <div className="bg-blue-50 text-blue-700 px-4 py-2 rounded-xl text-sm font-semibold">
                                {maintenance.length} Total Requests
                            </div>

                        </div>

                        {/* MAINTENANCE SEARCH AND FILTERS */}

                        <div className="bg-white border rounded-2xl p-5 mb-6">

                            <div className="grid md:grid-cols-3 gap-4">

                                <div>

                                    <label className="block text-sm font-semibold text-slate-700 mb-2">
                                        Search Requests
                                    </label>

                                    <div className="relative">

                                        <Search
                                            size={19}
                                            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                                        />

                                        <input
                                            type="text"
                                            value={maintenanceSearch}
                                            onChange={(e) => setMaintenanceSearch(e.target.value)}
                                            placeholder="Issue, customer or product..."
                                            className="w-full border border-slate-300 rounded-xl py-3 pl-10 pr-4 outline-none focus:ring-2 focus:ring-blue-500"
                                        />

                                    </div>

                                </div>

                                <div>

                                    <label className="block text-sm font-semibold text-slate-700 mb-2">
                                        Filter by Status
                                    </label>

                                    <select
                                        value={maintenanceStatusFilter}
                                        onChange={(e) => setMaintenanceStatusFilter(e.target.value)}
                                        className="w-full border border-slate-300 rounded-xl py-3 px-4 outline-none focus:ring-2 focus:ring-blue-500"
                                    >
                                        <option value="All">All Statuses</option>
                                        <option value="Submitted">Submitted</option>
                                        <option value="Under Review">Under Review</option>
                                        <option value="In Progress">In Progress</option>
                                        <option value="Resolved">Resolved</option>
                                        <option value="Rejected">Rejected</option>
                                    </select>

                                </div>

                                <div>

                                    <label className="block text-sm font-semibold text-slate-700 mb-2">
                                        Filter by Priority
                                    </label>

                                    <select
                                        value={maintenancePriorityFilter}
                                        onChange={(e) => setMaintenancePriorityFilter(e.target.value)}
                                        className="w-full border border-slate-300 rounded-xl py-3 px-4 outline-none focus:ring-2 focus:ring-blue-500"
                                    >
                                        <option value="All">All Priorities</option>
                                        <option value="Low">Low</option>
                                        <option value="Medium">Medium</option>
                                        <option value="High">High</option>
                                    </select>

                                </div>

                            </div>

                            <div className="flex flex-wrap justify-between items-center gap-3 mt-5 pt-4 border-t">

                                <p className="text-sm text-slate-600 flex items-center gap-2">

                                    <Filter size={17} />

                                    Showing <strong>{filteredMaintenance.length}</strong> of{" "}
                                    <strong>{maintenance.length}</strong> requests

                                </p>

                                <button
                                    onClick={() => {
                                        setMaintenanceSearch("");
                                        setMaintenanceStatusFilter("All");
                                        setMaintenancePriorityFilter("All");
                                    }}
                                    className="text-sm text-blue-700 font-semibold hover:underline"
                                >
                                    Clear Filters
                                </button>

                            </div>

                        </div>

                        {/* MAINTENANCE REQUEST CARDS */}

                        <div className="grid md:grid-cols-2 gap-5">

                            {filteredMaintenance.map((request) => (

                                <div
                                    key={request._id}
                                    className="bg-white border rounded-2xl p-6 shadow-sm hover:shadow-md transition"
                                >

                                    <div className="flex justify-between items-start gap-3">

                                        <h3 className="font-bold text-lg text-slate-900">
                                            {request.issueTitle || "Maintenance Request"}
                                        </h3>

                                        <StatusBadge status={request.status} />

                                    </div>

                                    <p className="text-sm text-slate-500 mt-3">
                                        {request.description || "No additional description"}
                                    </p>

                                    <div className="border-t mt-5 pt-4 space-y-3 text-sm">

                                        <p>
                                            <strong>Customer:</strong>{" "}
                                            {request.customer?.name || "—"}
                                        </p>

                                        <p>
                                            <strong>Customer Email:</strong>{" "}
                                            {request.customer?.email || "—"}
                                        </p>

                                        <p>
                                            <strong>Product:</strong>{" "}
                                            {request.product?.name || "—"}
                                        </p>

                                        <p>
                                            <strong>Delivery Date:</strong>{" "}
                                            {formatDate(
                                                request.rental?.deliveryDate ||
                                                request.deliveryDate
                                            )}
                                        </p>

                                        <p className="flex items-center gap-2">
                                            <strong>Priority:</strong>
                                            <StatusBadge status={request.priority} />
                                        </p>

                                        <p>
                                            <strong>Vendor:</strong>{" "}
                                            {request.vendor?.name || "—"}
                                        </p>

                                    </div>

                                </div>

                            ))}

                        </div>

                        {filteredMaintenance.length === 0 && (

                            <div className="bg-white border rounded-2xl p-10 text-center">

                                <Wrench
                                    size={40}
                                    className="mx-auto text-slate-300"
                                />

                                <h3 className="font-bold text-slate-700 mt-3">
                                    No Maintenance Requests Found
                                </h3>

                                <p className="text-sm text-slate-500 mt-2">
                                    Try changing your search or selected filters.
                                </p>

                            </div>

                        )}

                    </section>

                )}

            </main>

            {/* FOOTER */}

            <footer className="text-center text-sm text-slate-400 py-8">
                © 2026 RentEase Admin Panel
            </footer>

        </div>

    );
}

export default AdminDashboard;