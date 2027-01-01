import { useEffect, useState } from "react";

import {
    UserRound,
    Package,
    Clock,
    Wrench,
    ArrowLeft,
    RefreshCw,
    CalendarDays,
    MapPin,
    IndianRupee,
    CreditCard,
    XCircle,
    CheckCircle,
    AlertCircle,
    Plus,
    X
} from "lucide-react";

import API from "../services/api";
import { useAuth } from "../context/AuthContext";

const CustomerDashboard = ({ onClose }) => {

    const { user } = useAuth();

    const [rentals, setRentals] = useState([]);
    const [maintenance, setMaintenance] = useState([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [cancellingId, setCancellingId] = useState(null);

    // MAINTENANCE FORM STATES
    const [showMaintenanceForm, setShowMaintenanceForm] = useState(false);

    const [selectedRental, setSelectedRental] = useState("");
    const [selectedProduct, setSelectedProduct] = useState("");

    const [issueTitle, setIssueTitle] = useState("");
    const [description, setDescription] = useState("");
    const [priority, setPriority] = useState("Medium");

    const [submittingMaintenance, setSubmittingMaintenance] = useState(false);

    // FETCH DASHBOARD DATA
    const fetchDashboardData = async () => {

        try {

            setLoading(true);
            setError("");

            const [rentalResponse, maintenanceResponse] =
                await Promise.all([
                    API.get("/rentals/my-rentals"),
                    API.get("/maintenance/my-requests")
                ]);

            setRentals(rentalResponse.data.rentals || []);

            setMaintenance(
                maintenanceResponse.data.requests ||
                maintenanceResponse.data.maintenanceRequests ||
                []
            );

        } catch (err) {

            console.error("Dashboard Error:", err);

            setError(
                err.response?.data?.message ||
                "Unable to load dashboard information."
            );

        } finally {

            setLoading(false);

        }
    };

    useEffect(() => {
        fetchDashboardData();
    }, []);

    // RENTAL STATISTICS
    const activeRentals = rentals.filter((rental) =>
        ["Confirmed", "Out for Delivery", "Active"].includes(
            rental.rentalStatus
        )
    );

    const completedRentals = rentals.filter(
        (rental) => rental.rentalStatus === "Completed"
    );

    // FORMAT DATE
    const formatDate = (date) => {

        if (!date) return "Not available";

        const parsedDate = new Date(date);

        if (Number.isNaN(parsedDate.getTime())) {
            return "Not available";
        }

        return parsedDate.toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric"
        });
    };

    // FORMAT CURRENCY
    const formatCurrency = (amount) => {

        return Number(amount || 0).toLocaleString("en-IN", {
            maximumFractionDigits: 2
        });

    };

    // STATUS COLORS
    const statusStyle = (status) => {

        const styles = {

            Pending: "bg-yellow-100 text-yellow-800",
            Confirmed: "bg-blue-100 text-blue-800",
            "Out for Delivery": "bg-purple-100 text-purple-800",
            Active: "bg-green-100 text-green-800",
            Completed: "bg-gray-100 text-gray-700",
            Cancelled: "bg-red-100 text-red-800",

            Submitted: "bg-yellow-100 text-yellow-800",
            "Under Review": "bg-blue-100 text-blue-800",
            "In Progress": "bg-purple-100 text-purple-800",
            Resolved: "bg-green-100 text-green-800",
            Rejected: "bg-red-100 text-red-800",

            Paid: "bg-green-100 text-green-800",
            Failed: "bg-red-100 text-red-800",
            Refunded: "bg-blue-100 text-blue-800"

        };

        return styles[status] || "bg-gray-100 text-gray-700";

    };

    // CANCEL RENTAL
    const handleCancelRental = async (rental) => {

        const confirmed = window.confirm(
            `Are you sure you want to cancel booking ${rental.rentalNumber}?`
        );

        if (!confirmed) return;

        try {

            setCancellingId(rental._id);
            setError("");

            const response = await API.put(
                `/rentals/cancel/${rental._id}`
            );

            alert(
                response.data.message ||
                "Rental cancelled successfully."
            );

            await fetchDashboardData();

        } catch (err) {

            console.error("Rental Cancellation Error:", err);

            alert(
                err.response?.data?.message ||
                "Unable to cancel this rental."
            );

        } finally {

            setCancellingId(null);

        }
    };

    // OPEN MAINTENANCE FORM
    const handleOpenMaintenanceForm = (rental, item) => {

        const productId =
            typeof item.product === "object"
                ? item.product?._id
                : item.product;

        if (!productId) {

            alert("Product information is unavailable for this rental.");

            return;
        }

        setSelectedRental(rental._id);
        setSelectedProduct(productId);

        setIssueTitle("");
        setDescription("");
        setPriority("Medium");

        setError("");

        setShowMaintenanceForm(true);

        // Scroll to maintenance section
        setTimeout(() => {

            document
                .getElementById("maintenance-section")
                ?.scrollIntoView({
                    behavior: "smooth",
                    block: "start"
                });

        }, 100);

    };

    // SUBMIT MAINTENANCE REQUEST
    const handleSubmitMaintenance = async (e) => {

        e.preventDefault();

        if (!selectedRental || !selectedProduct) {

            alert("Please select a valid rental product.");

            return;
        }

        if (!issueTitle.trim() || !description.trim()) {

            alert("Please enter the issue title and description.");

            return;
        }

        try {

            setSubmittingMaintenance(true);

            const response = await API.post("/maintenance/create", {

                rentalId: selectedRental,
                productId: selectedProduct,
                issueTitle: issueTitle.trim(),
                description: description.trim(),
                priority

            });

            alert(
                response.data.message ||
                "Maintenance request submitted successfully!"
            );

            setIssueTitle("");
            setDescription("");
            setPriority("Medium");

            setSelectedRental("");
            setSelectedProduct("");

            setShowMaintenanceForm(false);

            await fetchDashboardData();

        } catch (err) {

            console.error("Maintenance Submission Error:", err);

            alert(
                err.response?.data?.message ||
                "Unable to submit maintenance request."
            );

        } finally {

            setSubmittingMaintenance(false);

        }

    };

    // CLOSE MAINTENANCE FORM
    const handleCloseMaintenanceForm = () => {

        setShowMaintenanceForm(false);

        setSelectedRental("");
        setSelectedProduct("");

        setIssueTitle("");
        setDescription("");
        setPriority("Medium");

    };

    // STATISTICS DATA
    const statistics = [

        {
            title: "Total Bookings",
            value: rentals.length,
            icon: Package,
            color: "bg-blue-50 text-blue-700"
        },

        {
            title: "Active Rentals",
            value: activeRentals.length,
            icon: Clock,
            color: "bg-green-50 text-green-700"
        },

        {
            title: "Completed Rentals",
            value: completedRentals.length,
            icon: CheckCircle,
            color: "bg-purple-50 text-purple-700"
        },

        {
            title: "Maintenance Requests",
            value: maintenance.length,
            icon: Wrench,
            color: "bg-orange-50 text-orange-700"
        }

    ];

    return (

        <div className="min-h-screen bg-slate-50 overflow-x-hidden">

            {/* HEADER */}

            <header className="bg-white border-b shadow-sm sticky top-0 z-30">

                <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 sm:py-5 flex flex-wrap items-center justify-between gap-3">

                    <div>

                        <h1 className="text-xl sm:text-2xl font-bold text-blue-700">
                            RentEase Dashboard
                        </h1>

                        <p className="text-xs sm:text-sm text-gray-500 mt-1">
                            Manage your rentals and account.
                        </p>

                    </div>

                    <button
                        onClick={onClose}
                        className="flex items-center justify-center gap-2 text-sm sm:text-base text-blue-700 font-semibold hover:text-blue-900 bg-blue-50 hover:bg-blue-100 px-3 sm:px-4 py-2 rounded-lg transition"
                    >

                        <ArrowLeft size={18} />

                        Back to Home

                    </button>

                </div>

            </header>

            <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-10">

                {/* WELCOME SECTION */}

                <section className="bg-gradient-to-r from-blue-700 to-indigo-700 text-white rounded-2xl p-5 sm:p-8 mb-7 sm:mb-8 shadow-lg">

                    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 sm:gap-5">

                        <div className="bg-white/20 p-3 sm:p-4 rounded-full shrink-0">

                            <UserRound
                                size={30}
                                className="sm:w-[35px] sm:h-[35px]"
                            />

                        </div>

                        <div className="min-w-0">

                            <h2 className="text-xl sm:text-2xl font-bold break-words">
                                Welcome, {user?.name || "Customer"}!
                            </h2>

                            <p className="text-blue-100 mt-2 text-sm sm:text-base">
                                Manage your rentals, bookings and maintenance requests.
                            </p>

                        </div>

                    </div>

                </section>

                {/* ERROR */}

                {error && (

                    <div className="bg-red-100 text-red-700 p-4 rounded-xl mb-6 flex gap-3 items-start text-sm sm:text-base">

                        <AlertCircle size={20} className="shrink-0 mt-0.5" />

                        <span>{error}</span>

                    </div>

                )}

                {/* LOADING */}

                {loading ? (

                    <div className="text-center py-16 sm:py-20">

                        <RefreshCw
                            className="animate-spin mx-auto text-blue-700"
                            size={35}
                        />

                        <p className="mt-4 text-gray-500 text-sm sm:text-base">
                            Loading your dashboard...
                        </p>

                    </div>

                ) : (

                    <>

                        {/* STATISTICS */}

                        <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-6 mb-7 sm:mb-10">

                            {statistics.map((item) => {

                                const Icon = item.icon;

                                return (

                                    <div
                                        key={item.title}
                                        className="bg-white p-5 sm:p-6 rounded-2xl shadow-sm border border-slate-100 hover:shadow-md transition"
                                    >

                                        <div className="flex justify-between items-center gap-3">

                                            <div className="min-w-0">

                                                <p className="text-xs sm:text-sm text-gray-500">
                                                    {item.title}
                                                </p>

                                                <h3 className="text-2xl sm:text-3xl font-bold mt-2 sm:mt-3">
                                                    {item.value}
                                                </h3>

                                            </div>

                                            <div className={`${item.color} p-3 sm:p-4 rounded-xl shrink-0`}>
                                                <Icon size={23} />
                                            </div>

                                        </div>

                                    </div>

                                );

                            })}

                        </section>

                        {/* PROFILE */}

                        <section className="bg-white rounded-2xl shadow-sm border border-slate-100 p-5 sm:p-7 mb-7 sm:mb-10">

                            <div className="flex items-center justify-between mb-5 sm:mb-6">

                                <h2 className="text-lg sm:text-xl font-bold">
                                    My Profile
                                </h2>

                                <UserRound className="text-blue-700" />

                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 sm:gap-6">

                                {[
                                    {
                                        label: "Full Name",
                                        value: user?.name
                                    },
                                    {
                                        label: "Email Address",
                                        value: user?.email
                                    },
                                    {
                                        label: "Phone Number",
                                        value: user?.phone
                                    },
                                    {
                                        label: "Address",
                                        value: user?.address
                                    }
                                ].map((item) => (

                                    <div key={item.label} className="min-w-0">

                                        <p className="text-xs sm:text-sm text-gray-500">
                                            {item.label}
                                        </p>

                                        <p className="font-semibold mt-1 text-sm sm:text-base break-words">
                                            {item.value || "Not available"}
                                        </p>

                                    </div>

                                ))}

                            </div>

                        </section>

                        {/* RENTAL HISTORY */}

                        <section className="bg-white rounded-2xl shadow-sm border border-slate-100 p-5 sm:p-7 mb-7 sm:mb-10">

                            <div className="flex flex-wrap justify-between items-center gap-3 mb-5 sm:mb-6">

                                <div>

                                    <h2 className="text-lg sm:text-xl font-bold">
                                        My Rentals
                                    </h2>

                                    <p className="text-xs sm:text-sm text-gray-500 mt-1">
                                        View and manage your rental bookings.
                                    </p>

                                </div>

                                <Package
                                    className="text-blue-700 shrink-0"
                                    size={25}
                                />

                            </div>

                            {rentals.length === 0 ? (

                                <div className="text-center py-10 sm:py-12">

                                    <Package
                                        size={45}
                                        className="mx-auto text-gray-300"
                                    />

                                    <p className="text-gray-500 mt-4 text-sm sm:text-base">
                                        You haven't booked any rentals yet.
                                    </p>

                                </div>

                            ) : (

                                <div className="space-y-5 sm:space-y-6">

                                    {rentals.map((rental) => (

                                        <article
                                            key={rental._id}
                                            className="border border-slate-200 rounded-2xl p-4 sm:p-6 hover:shadow-md transition"
                                        >

                                            {/* BOOKING HEADER */}

                                            <div className="flex flex-col sm:flex-row sm:flex-wrap justify-between items-start gap-3 sm:gap-4">

                                                <div className="min-w-0">

                                                    <p className="text-xs text-gray-500 uppercase tracking-wide">
                                                        Booking Number
                                                    </p>

                                                    <h3 className="font-bold text-base sm:text-lg mt-1 break-all">
                                                        {rental.rentalNumber}
                                                    </h3>

                                                    <p className="text-xs sm:text-sm text-gray-500 mt-2 flex items-center gap-2">

                                                        <CalendarDays
                                                            size={15}
                                                            className="shrink-0"
                                                        />

                                                        Delivery: {formatDate(rental.deliveryDate)}

                                                    </p>

                                                </div>

                                                <span className={`px-3 sm:px-4 py-2 rounded-full text-xs font-bold ${statusStyle(rental.rentalStatus)}`}>
                                                    {rental.rentalStatus}
                                                </span>

                                            </div>

                                            {/* PRODUCT DETAILS */}

                                            <div className="mt-5 sm:mt-6 bg-slate-50 rounded-xl p-4 sm:p-5">

                                                <h4 className="font-semibold mb-4 text-sm sm:text-base">
                                                    Rental Items
                                                </h4>

                                                <div className="space-y-4">

                                                    {rental.items?.map((item, index) => (

                                                        <div
                                                            key={item._id || index}
                                                            className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2 border-b last:border-0 pb-3 last:pb-0"
                                                        >

                                                            <div className="min-w-0">

                                                                <p className="font-semibold text-sm sm:text-base break-words">
                                                                    {item.productName ||
                                                                        item.product?.name ||
                                                                        "Rental Product"}
                                                                </p>

                                                                <p className="text-xs sm:text-sm text-gray-500 mt-1">
                                                                    Quantity: {item.quantity} | Duration: {item.rentalDuration} months
                                                                </p>

                                                                {/* REQUEST MAINTENANCE */}

                                                                {rental.rentalStatus === "Active" && (

                                                                    <button
                                                                        onClick={() =>
                                                                            handleOpenMaintenanceForm(
                                                                                rental,
                                                                                item
                                                                            )
                                                                        }
                                                                        className="mt-3 inline-flex items-center gap-2 bg-orange-50 text-orange-700 border border-orange-200 px-4 py-2 rounded-lg text-sm font-semibold hover:bg-orange-100 transition"
                                                                    >

                                                                        <Wrench size={16} />

                                                                        Request Maintenance

                                                                    </button>

                                                                )}

                                                            </div>

                                                            <p className="font-semibold text-sm sm:text-base shrink-0">
                                                                ₹{formatCurrency(item.totalRentalAmount)}
                                                            </p>

                                                        </div>

                                                    ))}

                                                </div>

                                            </div>

                                            {/* DELIVERY INFORMATION */}

                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mt-5">

                                                <div className="flex gap-3 items-start min-w-0">

                                                    <MapPin
                                                        className="text-blue-700 mt-1 shrink-0"
                                                        size={19}
                                                    />

                                                    <div className="min-w-0">

                                                        <p className="text-xs sm:text-sm text-gray-500">
                                                            Delivery Address
                                                        </p>

                                                        <p className="font-medium mt-1 text-sm sm:text-base break-words">
                                                            {rental.deliveryAddress || "Not available"}
                                                        </p>

                                                    </div>

                                                </div>

                                                <div className="flex gap-3 items-start">

                                                    <CreditCard
                                                        className="text-blue-700 mt-1 shrink-0"
                                                        size={19}
                                                    />

                                                    <div>

                                                        <p className="text-xs sm:text-sm text-gray-500">
                                                            Payment Method
                                                        </p>

                                                        <p className="font-medium mt-1 text-sm sm:text-base break-words">
                                                            {rental.paymentMethod || "Not available"}
                                                        </p>

                                                    </div>

                                                </div>

                                            </div>

                                            {/* PAYMENT STATUS */}

                                            <div className="mt-5 flex flex-wrap items-center gap-2 sm:gap-3">

                                                <span className="text-xs sm:text-sm text-gray-500">
                                                    Payment Status:
                                                </span>

                                                <span className={`px-3 py-1 rounded-full text-xs font-semibold ${statusStyle(rental.paymentStatus)}`}>
                                                    {rental.paymentStatus || "Pending"}
                                                </span>

                                            </div>

                                            {/* TOTAL AMOUNT */}

                                            <div className="border-t mt-5 pt-5 flex flex-col sm:flex-row sm:flex-wrap justify-between sm:items-center gap-2">

                                                <span className="font-semibold text-sm sm:text-base">
                                                    Total Payable
                                                </span>

                                                <span className="font-bold text-xl text-blue-700 flex items-center">

                                                    <IndianRupee size={18} />

                                                    {formatCurrency(rental.totalPayableAmount)}

                                                </span>

                                            </div>

                                            {/* CANCEL BUTTON */}

                                            {rental.rentalStatus === "Pending" &&
                                                rental.paymentStatus === "Pending" && (

                                                    <div className="mt-5">

                                                        <button
                                                            onClick={() =>
                                                                handleCancelRental(rental)
                                                            }
                                                            disabled={cancellingId === rental._id}
                                                            className="w-full sm:w-auto flex items-center justify-center gap-2 bg-red-50 text-red-700 border border-red-200 px-5 py-3 rounded-xl font-semibold text-sm sm:text-base hover:bg-red-100 disabled:opacity-50 transition"
                                                        >

                                                            {cancellingId === rental._id ? (

                                                                <>
                                                                    <RefreshCw
                                                                        size={17}
                                                                        className="animate-spin"
                                                                    />

                                                                    Cancelling...
                                                                </>

                                                            ) : (

                                                                <>
                                                                    <XCircle size={18} />

                                                                    Cancel Rental
                                                                </>

                                                            )}

                                                        </button>

                                                    </div>

                                                )}

                                        </article>

                                    ))}

                                </div>

                            )}

                        </section>

                        {/* MAINTENANCE REQUESTS */}

                        <section
                            id="maintenance-section"
                            className="bg-white rounded-2xl shadow-sm border border-slate-100 p-5 sm:p-7 scroll-mt-24"
                        >

                            <div className="flex flex-wrap justify-between items-center gap-3 mb-5 sm:mb-6">

                                <div>

                                    <h2 className="text-lg sm:text-xl font-bold">
                                        Maintenance Requests
                                    </h2>

                                    <p className="text-xs sm:text-sm text-gray-500 mt-1">
                                        Report product issues and track your support requests.
                                    </p>

                                </div>

                                <Wrench
                                    className="text-blue-700 shrink-0"
                                    size={25}
                                />

                            </div>

                            {/* MAINTENANCE FORM */}

                            {showMaintenanceForm && (

                                <form
                                    onSubmit={handleSubmitMaintenance}
                                    className="bg-slate-50 border border-slate-200 rounded-xl p-5 mb-6"
                                >

                                    <div className="flex justify-between items-center gap-3 mb-5">

                                        <h3 className="text-lg font-bold">
                                            Raise a Maintenance Request
                                        </h3>

                                        <button
                                            type="button"
                                            onClick={handleCloseMaintenanceForm}
                                            className="p-2 rounded-lg hover:bg-gray-200"
                                            aria-label="Close form"
                                        >
                                            <X size={20} />
                                        </button>

                                    </div>

                                    <div className="mb-4">

                                        <label className="block text-sm font-semibold mb-2">
                                            Issue Title
                                        </label>

                                        <input
                                            type="text"
                                            value={issueTitle}
                                            onChange={(e) =>
                                                setIssueTitle(e.target.value)
                                            }
                                            placeholder="Example: Chair support is loose"
                                            maxLength={100}
                                            required
                                            className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                                        />

                                    </div>

                                    <div className="mb-4">

                                        <label className="block text-sm font-semibold mb-2">
                                            Describe the Issue
                                        </label>

                                        <textarea
                                            value={description}
                                            onChange={(e) =>
                                                setDescription(e.target.value)
                                            }
                                            placeholder="Explain the problem with your rented product..."
                                            maxLength={1000}
                                            rows={4}
                                            required
                                            className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500 resize-y"
                                        />

                                    </div>

                                    <div className="mb-5">

                                        <label className="block text-sm font-semibold mb-2">
                                            Priority
                                        </label>

                                        <select
                                            value={priority}
                                            onChange={(e) =>
                                                setPriority(e.target.value)
                                            }
                                            className="w-full border border-gray-300 rounded-lg px-4 py-3 bg-white outline-none focus:ring-2 focus:ring-blue-500"
                                        >

                                            <option value="Low">
                                                Low
                                            </option>

                                            <option value="Medium">
                                                Medium
                                            </option>

                                            <option value="High">
                                                High
                                            </option>

                                            <option value="Urgent">
                                                Urgent
                                            </option>

                                        </select>

                                    </div>

                                    <div className="flex flex-wrap gap-3">

                                        <button
                                            type="submit"
                                            disabled={submittingMaintenance}
                                            className="flex items-center justify-center gap-2 bg-blue-700 text-white px-5 py-3 rounded-lg font-semibold hover:bg-blue-800 disabled:opacity-50 transition"
                                        >

                                            {submittingMaintenance ? (

                                                <>
                                                    <RefreshCw
                                                        size={17}
                                                        className="animate-spin"
                                                    />

                                                    Submitting...
                                                </>

                                            ) : (

                                                <>
                                                    <Plus size={18} />

                                                    Submit Request
                                                </>

                                            )}

                                        </button>

                                        <button
                                            type="button"
                                            onClick={handleCloseMaintenanceForm}
                                            disabled={submittingMaintenance}
                                            className="bg-gray-200 text-gray-700 px-5 py-3 rounded-lg font-semibold hover:bg-gray-300 disabled:opacity-50 transition"
                                        >
                                            Cancel
                                        </button>

                                    </div>

                                </form>

                            )}

                            {/* MAINTENANCE LIST */}

                            {maintenance.length === 0 ? (

                                <div className="text-center py-10 sm:py-12">

                                    <Wrench
                                        size={45}
                                        className="mx-auto text-gray-300"
                                    />

                                    <p className="text-gray-500 mt-4 text-sm sm:text-base">
                                        No maintenance requests found.
                                    </p>

                                    <p className="text-xs text-gray-400 mt-2">
                                        You can raise a request from an active rental above.
                                    </p>

                                </div>

                            ) : (

                                <div className="space-y-4">

                                    {maintenance.map((request) => (

                                        <article
                                            key={request._id}
                                            className="border border-slate-200 rounded-xl p-4 sm:p-5"
                                        >

                                            <div className="flex flex-col sm:flex-row sm:flex-wrap justify-between items-start gap-3">

                                                <div className="min-w-0">

                                                    <h3 className="font-bold text-sm sm:text-base break-words">
                                                        {request.issueTitle}
                                                    </h3>

                                                    <p className="text-xs sm:text-sm text-gray-500 mt-2 break-words">
                                                        {request.description ||
                                                            request.issueDescription}
                                                    </p>

                                                    {request.priority && (

                                                        <p className="text-xs sm:text-sm mt-3">

                                                            Priority:

                                                            <span className="font-semibold ml-1">
                                                                {request.priority}
                                                            </span>

                                                        </p>

                                                    )}

                                                    {request.product?.name && (

                                                        <p className="text-xs sm:text-sm mt-2 text-gray-500">
                                                            Product: {request.product.name}
                                                        </p>

                                                    )}

                                                    <p className="text-xs text-gray-400 mt-2">
                                                        Submitted: {formatDate(request.createdAt)}
                                                    </p>

                                                </div>

                                                <span className={`px-3 sm:px-4 py-2 rounded-full text-xs font-semibold shrink-0 ${statusStyle(request.status)}`}>
                                                    {request.status}
                                                </span>

                                            </div>

                                            {request.resolutionNotes && (

                                                <div className="mt-4 bg-green-50 text-green-800 p-3 sm:p-4 rounded-xl text-xs sm:text-sm break-words">

                                                    <p className="font-semibold">
                                                        Resolution Notes
                                                    </p>

                                                    <p className="mt-1">
                                                        {request.resolutionNotes}
                                                    </p>

                                                </div>

                                            )}

                                        </article>

                                    ))}

                                </div>

                            )}

                        </section>

                    </>

                )}

                {/* REFRESH BUTTON */}

                <div className="text-center mt-8 sm:mt-10">

                    <button
                        onClick={fetchDashboardData}
                        disabled={loading}
                        className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-blue-700 text-white px-6 py-3 rounded-xl hover:bg-blue-800 disabled:opacity-50 transition text-sm sm:text-base"
                    >

                        <RefreshCw
                            size={18}
                            className={loading ? "animate-spin" : ""}
                        />

                        Refresh Dashboard

                    </button>

                </div>

            </main>

        </div>

    );

};

export default CustomerDashboard;