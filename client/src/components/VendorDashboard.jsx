import { useEffect, useState } from "react";

import {
    Store,
    Package,
    ShoppingBag,
    Wrench,
    ArrowLeft,
    RefreshCw,
    Plus,
    LayoutDashboard,
    Boxes,
    CheckCircle,
    XCircle,
    AlertCircle,
    X,
    Save,
    Pencil,
    Trash2,
    Calendar,
    MapPin,
    User,
    Phone,
    Mail,
    IndianRupee,
    Clock,
    Truck
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import API from "../services/api";

// ==========================================
// INITIAL PRODUCT FORM
// ==========================================

const initialForm = {
    name: "",
    description: "",
    category: "Furniture",
    subCategory: "",
    brand: "",
    image: "",
    rentalPrice: "",
    securityDeposit: "",
    stock: "",
    rentalDurations: [3, 6],
    serviceAreas: ""
};

// ==========================================
// RENTAL STATUS FLOW
// ==========================================

const statusFlow = {
    Pending: "Confirmed",
    Confirmed: "Out for Delivery",
    "Out for Delivery": "Active",
    Active: "Completed"
};

const formatDate = (date) => {
    if (!date) return "Not available";

    return new Date(date).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric"
    });
};

const formatCurrency = (amount) => {
    return `₹${Number(amount || 0).toLocaleString("en-IN")}`;
};

const getStatusStyle = (status) => {
    const styles = {
        Pending: "bg-yellow-100 text-yellow-800",
        Confirmed: "bg-blue-100 text-blue-800",
        "Out for Delivery": "bg-purple-100 text-purple-800",
        Active: "bg-green-100 text-green-800",
        Completed: "bg-gray-100 text-gray-800",
        Cancelled: "bg-red-100 text-red-800"
    };

    return styles[status] || "bg-gray-100 text-gray-700";
};

// ==========================================
// VENDOR DASHBOARD
// ==========================================

const VendorDashboard = ({ onClose }) => {

    const { user } = useAuth();

    const [activeTab, setActiveTab] = useState("Overview");

    // Product states
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Product form states
    const [showProductForm, setShowProductForm] = useState(false);
    const [editingProduct, setEditingProduct] = useState(null);
    const [formData, setFormData] = useState(initialForm);
    const [saving, setSaving] = useState(false);
    const [formError, setFormError] = useState("");

    const [deletingId, setDeletingId] = useState(null);
    const [actionMessage, setActionMessage] = useState("");

    // Rental order states
    const [rentals, setRentals] = useState([]);
    const [rentalsLoading, setRentalsLoading] = useState(false);
    const [rentalsError, setRentalsError] = useState("");
    const [updatingRentalId, setUpdatingRentalId] = useState(null);
    const [rentalMessage, setRentalMessage] = useState("");

    // Maintenance request states
    const [maintenanceRequests, setMaintenanceRequests] = useState([]);
    const [maintenanceLoading, setMaintenanceLoading] = useState(false);
    const [maintenanceError, setMaintenanceError] = useState("");
    const [maintenanceMessage, setMaintenanceMessage] = useState("");
    const [updatingMaintenanceId, setUpdatingMaintenanceId] = useState(null);
    const [maintenanceNotes, setMaintenanceNotes] = useState({});

    // ==========================================
    // NAVIGATION
    // ==========================================

    const menuItems = [
        { name: "Overview", icon: LayoutDashboard },
        { name: "My Products", icon: Package },
        { name: "Rental Orders", icon: ShoppingBag },
        { name: "Maintenance", icon: Wrench }
    ];

    // ==========================================
    // FETCH VENDOR PRODUCTS
    // ==========================================

    const fetchVendorProducts = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await API.get(
                "/products/vendor/my-products"
            );

            setProducts(response.data.products || []);

        } catch (err) {
            console.error("Vendor Products Error:", err);

            setError(
                err.response?.data?.message ||
                "Unable to load your products. Please try again."
            );

        } finally {
            setLoading(false);
        }
    };

    // ==========================================
    // FETCH VENDOR RENTAL ORDERS
    // ==========================================

    const fetchVendorRentals = async () => {
        try {
            setRentalsLoading(true);
            setRentalsError("");
            setRentalMessage("");

            const response = await API.get(
                "/rental-management/vendor/orders"
            );

            setRentals(response.data.rentals || []);

        } catch (err) {
            console.error("Vendor Rentals Error:", err);

            setRentalsError(
                err.response?.data?.message ||
                "Unable to load rental orders. Please try again."
            );

        } finally {
            setRentalsLoading(false);
        }
    };

    // ==========================================
    // FETCH VENDOR MAINTENANCE REQUESTS
    // ==========================================

    const fetchVendorMaintenance = async () => {
        try {
            setMaintenanceLoading(true);
            setMaintenanceError("");

            const response = await API.get("/vendor/maintenance");
            const requests = response.data.maintenanceRequests || [];

            setMaintenanceRequests(requests);
            setMaintenanceNotes(previous => {
                const updated = { ...previous };
                requests.forEach(request => {
                    if (updated[request._id] === undefined) {
                        updated[request._id] = request.resolutionNotes || "";
                    }
                });
                return updated;
            });
        } catch (err) {
            console.error("Vendor Maintenance Error:", err);
            setMaintenanceError(
                err.response?.data?.message ||
                "Unable to load maintenance requests. Please try again."
            );
        } finally {
            setMaintenanceLoading(false);
        }
    };

    // Load all dashboard summaries on first visit so the Overview tab
    // displays inventory, rental and maintenance information immediately.
    useEffect(() => {
        fetchVendorProducts();
        fetchVendorRentals();
        fetchVendorMaintenance();
    }, []);

    const refreshOverview = async () => {
        await Promise.all([
            fetchVendorProducts(),
            fetchVendorRentals(),
            fetchVendorMaintenance()
        ]);
    };

    // ==========================================
    // CHANGE TAB
    // ==========================================

    const handleTabChange = (tab) => {
        setActiveTab(tab);
        setActionMessage("");

        if (tab === "Rental Orders") {
            fetchVendorRentals();
        }

        if (tab === "Maintenance") {
            fetchVendorMaintenance();
        }
    };

    // ==========================================
    // FORM HANDLING
    // ==========================================

    const handleInputChange = (e) => {
        const { name, value } = e.target;

        setFormData(previous => ({
            ...previous,
            [name]: value
        }));
    };

    const handleDurationChange = (duration) => {
        setFormData(previous => {
            const selected = previous.rentalDurations;

            const updated = selected.includes(duration)
                ? selected.filter(item => item !== duration)
                : [...selected, duration];

            return {
                ...previous,
                rentalDurations: updated.sort((a, b) => a - b)
            };
        });
    };

    const resetForm = () => {
        setFormData(initialForm);
        setFormError("");
        setEditingProduct(null);
    };

    // ==========================================
    // OPEN ADD PRODUCT FORM
    // ==========================================

    const openAddForm = () => {
        resetForm();
        setShowProductForm(true);
    };

    // ==========================================
    // OPEN EDIT PRODUCT FORM
    // ==========================================

    const openEditForm = (product) => {

        setFormError("");
        setActionMessage("");
        setEditingProduct(product);

        setFormData({
            name: product.name || "",
            description: product.description || "",
            category: product.category || "Furniture",
            subCategory: product.subCategory || "",
            brand: product.brand || "",
            image: product.image || "",
            rentalPrice: String(product.rentalPrice ?? ""),
            securityDeposit: String(product.securityDeposit ?? ""),
            stock: String(product.stock ?? ""),
            rentalDurations: product.rentalDurations || [],
            serviceAreas: product.serviceAreas?.join(", ") || ""
        });

        setShowProductForm(true);
    };

    // ==========================================
    // ADD OR UPDATE PRODUCT
    // ==========================================

    const handleSaveProduct = async (e) => {
        e.preventDefault();

        setFormError("");
        setActionMessage("");

        if (
            !formData.name.trim() ||
            !formData.description.trim() ||
            !formData.subCategory.trim()
        ) {
            setFormError(
                "Please fill in all required product details."
            );
            return;
        }

        const price = Number(formData.rentalPrice);
        const deposit = Number(formData.securityDeposit);
        const stock = Number(formData.stock);

        if (!Number.isFinite(price) || price <= 0) {
            setFormError("Rental price must be greater than zero.");
            return;
        }

        if (!Number.isFinite(deposit) || deposit < 0) {
            setFormError("Security deposit cannot be negative.");
            return;
        }

        if (
            !Number.isInteger(stock) ||
            stock < 0 ||
            (!editingProduct && stock === 0)
        ) {
            setFormError(
                editingProduct
                    ? "Stock must be a non-negative whole number."
                    : "Stock must be at least 1."
            );
            return;
        }

        if (
            !Array.isArray(formData.rentalDurations) ||
            formData.rentalDurations.length === 0
        ) {
            setFormError("Select at least one rental duration.");
            return;
        }

        const serviceAreas = formData.serviceAreas
            .split(",")
            .map(area => area.trim())
            .filter(Boolean);

        if (serviceAreas.length === 0) {
            setFormError("Enter at least one service area.");
            return;
        }

        const productData = {
            name: formData.name.trim(),
            description: formData.description.trim(),
            category: formData.category,
            subCategory: formData.subCategory.trim(),
            brand: formData.brand.trim(),
            image: formData.image.trim(),
            rentalPrice: price,
            securityDeposit: deposit,
            stock,
            rentalDurations: formData.rentalDurations,
            serviceAreas
        };

        try {
            setSaving(true);

            let response;

            if (editingProduct) {
                response = await API.put(
                    `/products/${editingProduct._id}`,
                    productData
                );
            } else {
                response = await API.post(
                    "/products",
                    productData
                );
            }

            const message = response.data.message ||
                (editingProduct
                    ? "Product updated successfully!"
                    : "Product added successfully!");

            setShowProductForm(false);
            resetForm();

            await fetchVendorProducts();

            setActiveTab("My Products");
            setActionMessage(message);

        } catch (err) {
            console.error("Save Product Error:", err);

            setFormError(
                err.response?.data?.message ||
                "Unable to save product. Please try again."
            );

        } finally {
            setSaving(false);
        }
    };

    // ==========================================
    // DELETE PRODUCT
    // ==========================================

    const handleDeleteProduct = async (product) => {

        const confirmed = window.confirm(
            `Are you sure you want to permanently delete "${product.name}"?\n\nThis action cannot be undone.`
        );

        if (!confirmed) {
            return;
        }

        try {
            setDeletingId(product._id);
            setActionMessage("");

            const response = await API.delete(
                `/products/${product._id}`
            );

            await fetchVendorProducts();

            setActionMessage(
                response.data.message ||
                "Product deleted successfully!"
            );

        } catch (err) {
            console.error("Delete Product Error:", err);

            window.alert(
                err.response?.data?.message ||
                "Unable to delete product. Please try again."
            );

        } finally {
            setDeletingId(null);
        }
    };

    // ==========================================
    // UPDATE RENTAL STATUS
    // ==========================================

    const handleRentalStatusUpdate = async (rental, nextStatus) => {

        const confirmed = window.confirm(
            `Are you sure you want to change rental ${rental.rentalNumber} from "${rental.rentalStatus}" to "${nextStatus}"?`
        );

        if (!confirmed) {
            return;
        }

        try {
            setUpdatingRentalId(rental._id);
            setRentalMessage("");
            setRentalsError("");

            const response = await API.put(
                `/rental-management/update-status/${rental._id}`,
                {
                    rentalStatus: nextStatus
                }
            );

            setRentalMessage(
                response.data.message ||
                `Rental status updated to ${nextStatus}.`
            );

            await fetchVendorRentals();

        } catch (err) {
            console.error("Rental Status Update Error:", err);

            setRentalsError(
                err.response?.data?.message ||
                "Unable to update rental status. Please try again."
            );

        } finally {
            setUpdatingRentalId(null);
        }
    };

    // ==========================================
    // UPDATE MAINTENANCE REQUEST STATUS
    // ==========================================

    const getMaintenanceNextStatuses = (status) => {
        const transitions = {
            Submitted: ["Under Review", "Rejected"],
            "Under Review": ["In Progress", "Rejected"],
            "In Progress": ["Resolved", "Rejected"]
        };

        return transitions[status] || [];
    };

    const handleMaintenanceStatusUpdate = async (request, nextStatus) => {
        const notes = (maintenanceNotes[request._id] || "").trim();

        if (notes.length > 1000) {
            setMaintenanceError("Resolution notes must be 1000 characters or fewer.");
            return;
        }

        const confirmed = window.confirm(
            `Are you sure you want to change maintenance request status from "${request.status}" to "${nextStatus}"?`
        );

        if (!confirmed) return;

        try {
            setUpdatingMaintenanceId(request._id);
            setMaintenanceError("");
            setMaintenanceMessage("");

            const response = await API.put(
                `/vendor/maintenance/update-status/${request._id}`,
                {
                    status: nextStatus,
                    resolutionNotes: notes
                }
            );

            setMaintenanceMessage(
                response.data.message || "Maintenance request updated successfully."
            );

            await fetchVendorMaintenance();
        } catch (err) {
            console.error("Maintenance Status Update Error:", err);
            setMaintenanceError(
                err.response?.data?.message ||
                "Unable to update maintenance request. Please try again."
            );
        } finally {
            setUpdatingMaintenanceId(null);
        }
    };

    // ==========================================
    // CHECK WHETHER NEXT STATUS IS AVAILABLE
    // ==========================================

    const canMoveToNextStatus = (rental, nextStatus) => {

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        if (nextStatus === "Active") {
            if (!rental.deliveryDate) return false;

            const deliveryDate = new Date(rental.deliveryDate);
            deliveryDate.setHours(0, 0, 0, 0);

            return today >= deliveryDate;
        }

        if (nextStatus === "Completed") {
            if (!rental.expectedEndDate) return false;

            const expectedEndDate = new Date(rental.expectedEndDate);

            return new Date() >= expectedEndDate;
        }

        return true;
    };

    const getStatusActionMessage = (rental, nextStatus) => {

        if (
            nextStatus === "Active" &&
            !canMoveToNextStatus(rental, nextStatus)
        ) {
            return `This rental can become Active on ${formatDate(rental.deliveryDate)}.`;
        }

        if (
            nextStatus === "Completed" &&
            !canMoveToNextStatus(rental, nextStatus)
        ) {
            return `Completion is available after ${formatDate(rental.expectedEndDate)}.`;
        }

        return "";
    };

    // ==========================================
    // INVENTORY STATISTICS
    // ==========================================

    const totalProducts = products.length;

    const availableProducts = products.filter(product =>
        product.isActive !== false &&
        product.isAvailable === true &&
        Number(product.availableStock) > 0
    ).length;

    const unavailableProducts =
        totalProducts - availableProducts;

    const totalStock = products.reduce(
        (total, product) =>
            total + Number(product.stock || 0),
        0
    );

    const availableStock = products.reduce(
        (total, product) =>
            total + Number(product.availableStock || 0),
        0
    );

    // ==========================================
    // RENTAL STATISTICS
    // ==========================================

    const totalRentals = rentals.length;

    const pendingRentals = rentals.filter(
        rental => rental.rentalStatus === "Pending"
    ).length;

    const activeRentals = rentals.filter(
        rental => rental.rentalStatus === "Active"
    ).length;

    const completedRentals = rentals.filter(
        rental => rental.rentalStatus === "Completed"
    ).length;

    // ==========================================
    // MAINTENANCE STATISTICS
    // ==========================================

    const openMaintenance = maintenanceRequests.filter(request =>
        ["Submitted", "Under Review"].includes(request.status)
    ).length;

    const inProgressMaintenance = maintenanceRequests.filter(
        request => request.status === "In Progress"
    ).length;

    const resolvedMaintenance = maintenanceRequests.filter(
        request => request.status === "Resolved"
    ).length;

    // ==========================================
    // STAT CARD
    // ==========================================

    const StatCard = ({
        title,
        value,
        icon: Icon,
        description
    }) => (
        <div className="bg-white p-6 rounded-2xl border shadow-sm">
            <div className="flex justify-between items-center gap-3">
                <div>
                    <p className="text-sm text-gray-500">
                        {title}
                    </p>

                    <h3 className="text-2xl font-bold mt-3 text-gray-900">
                        {value}
                    </h3>

                    <p className="text-xs text-gray-400 mt-2">
                        {description}
                    </p>
                </div>

                <div className="bg-blue-50 text-blue-700 p-4 rounded-xl">
                    <Icon size={25} />
                </div>
            </div>
        </div>
    );

    // ==========================================
    // PRODUCT CARD
    // ==========================================

    const ProductCard = ({ product }) => {

        const isAvailable =
            product.isActive !== false &&
            product.isAvailable === true &&
            Number(product.availableStock) > 0;

        const isDeleting = deletingId === product._id;

        return (
            <div className="bg-white border rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition">

                <div className="h-48 bg-slate-100 flex items-center justify-center">
                    {product.image ? (
                        <img
                            src={product.image}
                            alt={product.name}
                            className="w-full h-full object-cover"
                        />
                    ) : (
                        <Package
                            size={55}
                            className="text-slate-300"
                        />
                    )}
                </div>

                <div className="p-5">

                    <div className="flex justify-between items-start gap-3">
                        <div>
                            <h3 className="font-bold text-lg text-gray-900">
                                {product.name}
                            </h3>

                            <p className="text-sm text-gray-500 mt-1">
                                {product.category} / {product.subCategory}
                            </p>
                        </div>

                        <span className={`text-xs font-semibold px-3 py-1 rounded-full whitespace-nowrap ${
                            isAvailable
                                ? "bg-green-100 text-green-700"
                                : "bg-red-100 text-red-700"
                        }`}>
                            {isAvailable ? "Available" : "Unavailable"}
                        </span>
                    </div>

                    <p className="text-sm text-gray-500 mt-3 line-clamp-2">
                        {product.description}
                    </p>

                    <div className="border-t mt-4 pt-4 space-y-3">

                        <div className="flex justify-between text-sm">
                            <span className="text-gray-500">
                                Monthly Rental
                            </span>

                            <span className="font-bold text-blue-700">
                                {formatCurrency(product.rentalPrice)}
                            </span>
                        </div>

                        <div className="flex justify-between text-sm">
                            <span className="text-gray-500">
                                Security Deposit
                            </span>

                            <span className="font-semibold">
                                {formatCurrency(product.securityDeposit)}
                            </span>
                        </div>

                        <div className="flex justify-between text-sm">
                            <span className="text-gray-500">
                                Total Stock
                            </span>

                            <span className="font-semibold">
                                {product.stock}
                            </span>
                        </div>

                        <div className="flex justify-between text-sm">
                            <span className="text-gray-500">
                                Available Stock
                            </span>

                            <span className="font-semibold text-green-700">
                                {product.availableStock}
                            </span>
                        </div>

                        <div className="flex justify-between text-sm">
                            <span className="text-gray-500">
                                Rental Duration
                            </span>

                            <span className="font-semibold">
                                {product.rentalDurations?.join(", ") || "N/A"} months
                            </span>
                        </div>

                        <div className="flex justify-between text-sm gap-3">
                            <span className="text-gray-500">
                                Service Areas
                            </span>

                            <span className="font-semibold text-right">
                                {product.serviceAreas?.join(", ") || "Not specified"}
                            </span>
                        </div>

                    </div>

                    <div className="mt-5 pt-4 border-t">
                        <p className={`text-xs font-semibold ${
                            product.isActive === false
                                ? "text-red-600"
                                : "text-green-600"
                        }`}>
                            {product.isActive === false
                                ? "Product Deactivated"
                                : "Product Active"}
                        </p>
                    </div>

                    <div className="flex gap-3 mt-4">

                        <button
                            onClick={() => openEditForm(product)}
                            disabled={isDeleting}
                            className="flex-1 flex items-center justify-center gap-2 bg-blue-50 text-blue-700 border border-blue-200 px-3 py-3 rounded-xl font-semibold hover:bg-blue-100 disabled:opacity-50"
                        >
                            <Pencil size={17} />
                            Edit
                        </button>

                        <button
                            onClick={() => handleDeleteProduct(product)}
                            disabled={isDeleting}
                            className="flex-1 flex items-center justify-center gap-2 bg-red-50 text-red-700 border border-red-200 px-3 py-3 rounded-xl font-semibold hover:bg-red-100 disabled:opacity-50"
                        >
                            {isDeleting ? (
                                <RefreshCw
                                    size={17}
                                    className="animate-spin"
                                />
                            ) : (
                                <Trash2 size={17} />
                            )}

                            {isDeleting ? "Deleting..." : "Delete"}
                        </button>

                    </div>

                </div>
            </div>
        );
    };

    // ==========================================
    // RENTAL ORDER CARD
    // ==========================================

    const RentalCard = ({ rental }) => {

        const nextStatus = statusFlow[rental.rentalStatus];

        const canUpdate = nextStatus
            ? canMoveToNextStatus(rental, nextStatus)
            : false;

        const isUpdating = updatingRentalId === rental._id;

        const actionMessage = nextStatus
            ? getStatusActionMessage(rental, nextStatus)
            : "";

        return (
            <div className="bg-white border rounded-2xl shadow-sm overflow-hidden">

                {/* ORDER HEADER */}

                <div className="p-5 border-b bg-slate-50 flex flex-wrap justify-between items-center gap-4">

                    <div>
                        <p className="text-xs text-gray-500">
                            Rental Number
                        </p>

                        <h3 className="font-bold text-blue-700 mt-1 break-all">
                            {rental.rentalNumber}
                        </h3>

                        <p className="text-xs text-gray-500 mt-2">
                            Booked on {formatDate(rental.createdAt)}
                        </p>
                    </div>

                    <span className={`text-xs font-bold px-4 py-2 rounded-full ${getStatusStyle(rental.rentalStatus)}`}>
                        {rental.rentalStatus}
                    </span>

                </div>

                <div className="p-5 space-y-6">

                    {/* CUSTOMER DETAILS */}

                    <div>
                        <h4 className="font-bold text-gray-900 flex items-center gap-2 mb-3">
                            <User size={18} className="text-blue-700" />
                            Customer Details
                        </h4>

                        <div className="grid sm:grid-cols-2 gap-3 text-sm">

                            <p className="flex items-center gap-2 text-gray-600">
                                <User size={15} />
                                {rental.customer?.name || "Customer"}
                            </p>

                            <p className="flex items-center gap-2 text-gray-600 break-all">
                                <Mail size={15} />
                                {rental.customer?.email || "Not available"}
                            </p>

                            <p className="flex items-center gap-2 text-gray-600">
                                <Phone size={15} />
                                {rental.customer?.phone || "Not available"}
                            </p>

                        </div>
                    </div>

                    {/* PRODUCT DETAILS */}

                    <div>
                        <h4 className="font-bold text-gray-900 flex items-center gap-2 mb-3">
                            <Package size={18} className="text-blue-700" />
                            Rented Products
                        </h4>

                        <div className="space-y-3">

                            {rental.items?.map((item, index) => (

                                <div
                                    key={item._id || index}
                                    className="border rounded-xl p-4 flex flex-wrap gap-4"
                                >

                                    {item.product?.image && (
                                        <img
                                            src={item.product.image}
                                            alt={item.productName}
                                            className="w-20 h-20 object-cover rounded-lg"
                                        />
                                    )}

                                    <div className="flex-1 min-w-[180px]">

                                        <h5 className="font-bold">
                                            {item.productName ||
                                                item.product?.name ||
                                                "Rental Product"}
                                        </h5>

                                        <p className="text-sm text-gray-500 mt-1">
                                            {item.product?.category || ""}
                                            {item.product?.subCategory
                                                ? ` / ${item.product.subCategory}`
                                                : ""}
                                        </p>

                                        <div className="grid sm:grid-cols-2 gap-2 mt-3 text-sm">

                                            <p>
                                                Quantity: <strong>{item.quantity}</strong>
                                            </p>

                                            <p>
                                                Duration: <strong>{item.rentalDuration} months</strong>
                                            </p>

                                            <p>
                                                Monthly Price: <strong>{formatCurrency(item.monthlyRentalPrice)}</strong>
                                            </p>

                                            <p>
                                                Rental Amount: <strong>{formatCurrency(item.totalRentalAmount)}</strong>
                                            </p>

                                            <p>
                                                Security Deposit: <strong>{formatCurrency(item.totalSecurityDeposit)}</strong>
                                            </p>

                                        </div>
                                    </div>

                                </div>

                            ))}

                        </div>
                    </div>

                    {/* DELIVERY DETAILS */}

                    <div>
                        <h4 className="font-bold text-gray-900 flex items-center gap-2 mb-3">
                            <Truck size={18} className="text-blue-700" />
                            Delivery Details
                        </h4>

                        <div className="grid sm:grid-cols-2 gap-3 text-sm">

                            <p className="flex items-start gap-2 text-gray-600">
                                <MapPin size={16} className="mt-0.5 shrink-0" />
                                {rental.deliveryAddress || "Address not available"}
                            </p>

                            <p className="flex items-center gap-2 text-gray-600">
                                <Calendar size={16} />
                                Delivery: {formatDate(rental.deliveryDate)}
                            </p>

                            <p className="flex items-center gap-2 text-gray-600">
                                <Calendar size={16} />
                                Rental Start: {formatDate(rental.rentalStartDate)}
                            </p>

                            <p className="flex items-center gap-2 text-gray-600">
                                <Clock size={16} />
                                Expected End: {formatDate(rental.expectedEndDate)}
                            </p>

                            {rental.rentalEndDate && (
                                <p className="flex items-center gap-2 text-gray-600">
                                    <CheckCircle size={16} />
                                    Actual End: {formatDate(rental.rentalEndDate)}
                                </p>
                            )}

                        </div>
                    </div>

                    {/* PAYMENT DETAILS */}

                    <div className="bg-blue-50 rounded-xl p-4">

                        <h4 className="font-bold text-gray-900 flex items-center gap-2 mb-3">
                            <IndianRupee size={18} className="text-blue-700" />
                            Payment Summary
                        </h4>

                        <div className="space-y-2 text-sm">

                            <div className="flex justify-between gap-3">
                                <span className="text-gray-600">
                                    Total Rental Amount
                                </span>

                                <strong>
                                    {formatCurrency(rental.totalRentalAmount)}
                                </strong>
                            </div>

                            <div className="flex justify-between gap-3">
                                <span className="text-gray-600">
                                    Security Deposit
                                </span>

                                <strong>
                                    {formatCurrency(rental.totalSecurityDeposit)}
                                </strong>
                            </div>

                            <div className="border-t border-blue-200 pt-3 flex justify-between gap-3">
                                <span className="font-bold">
                                    Total Payable
                                </span>

                                <strong className="text-blue-800 text-lg">
                                    {formatCurrency(rental.totalPayableAmount)}
                                </strong>
                            </div>

                            <div className="flex flex-wrap justify-between gap-2 pt-2">
                                <span>
                                    Payment Method: {rental.paymentMethod || "Not selected"}
                                </span>

                                <span className="font-semibold">
                                    Payment: {rental.paymentStatus || "Pending"}
                                </span>
                            </div>

                        </div>
                    </div>

                    {/* STATUS MANAGEMENT */}

                    <div className="border-t pt-5">

                        <h4 className="font-bold text-gray-900 mb-3">
                            Rental Status Management
                        </h4>

                        {nextStatus ? (

                            <div className="space-y-3">

                                <p className="text-sm text-gray-600">
                                    Next available status:{" "}
                                    <strong>{nextStatus}</strong>
                                </p>

                                {actionMessage && (
                                    <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-3 text-sm text-yellow-800">
                                        {actionMessage}
                                    </div>
                                )}

                                <button
                                    onClick={() => handleRentalStatusUpdate(rental, nextStatus)}
                                    disabled={!canUpdate || isUpdating}
                                    className="w-full sm:w-auto flex items-center justify-center gap-2 px-5 py-3 bg-blue-700 text-white rounded-xl font-semibold hover:bg-blue-800 disabled:bg-gray-300 disabled:text-gray-600 disabled:cursor-not-allowed"
                                >
                                    {isUpdating ? (
                                        <RefreshCw size={18} className="animate-spin" />
                                    ) : (
                                        <CheckCircle size={18} />
                                    )}

                                    {isUpdating
                                        ? "Updating..."
                                        : `Move to ${nextStatus}`}
                                </button>

                                {!canUpdate && actionMessage && (
                                    <p className="text-xs text-gray-500">
                                        This action will become available when the required date is reached.
                                    </p>
                                )}

                            </div>

                        ) : (
                            <p className="text-sm text-gray-500">
                                No further status actions are available for this rental.
                            </p>
                        )}

                    </div>

                </div>
            </div>
        );
    };

    // ==========================================
    // ADD / EDIT PRODUCT FORM
    // ==========================================

    const ProductForm = () => (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 overflow-y-auto">

            <div className="bg-white rounded-2xl shadow-xl w-full max-w-3xl max-h-[90vh] overflow-y-auto">

                <div className="flex justify-between items-center p-6 border-b sticky top-0 bg-white z-10">

                    <div>
                        <h2 className="text-xl font-bold text-gray-900">
                            {editingProduct
                                ? "Edit Product"
                                : "Add New Product"}
                        </h2>

                        <p className="text-sm text-gray-500 mt-1">
                            {editingProduct
                                ? "Update your product information."
                                : "Enter the details of your rental product."}
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={() => {
                            setShowProductForm(false);
                            resetForm();
                        }}
                        disabled={saving}
                        className="p-2 rounded-lg hover:bg-gray-100"
                    >
                        <X size={22} />
                    </button>

                </div>

                <form
                    onSubmit={handleSaveProduct}
                    className="p-6 space-y-5"
                >

                    {formError && (
                        <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-4 text-sm">
                            {formError}
                        </div>
                    )}

                    <div>
                        <label className="block text-sm font-semibold mb-2">
                            Product Name *
                        </label>

                        <input
                            type="text"
                            name="name"
                            value={formData.name}
                            onChange={handleInputChange}
                            placeholder="Example: Wooden King Size Bed"
                            className="w-full border rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                            required
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-semibold mb-2">
                            Product Description *
                        </label>

                        <textarea
                            name="description"
                            value={formData.description}
                            onChange={handleInputChange}
                            placeholder="Describe your product..."
                            rows="3"
                            className="w-full border rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                            required
                        />
                    </div>

                    <div className="grid sm:grid-cols-2 gap-5">

                        <div>
                            <label className="block text-sm font-semibold mb-2">
                                Category *
                            </label>

                            <select
                                name="category"
                                value={formData.category}
                                onChange={handleInputChange}
                                className="w-full border rounded-xl px-4 py-3 bg-white outline-none focus:ring-2 focus:ring-blue-500"
                            >
                                <option value="Furniture">Furniture</option>
                                <option value="Appliances">Appliances</option>
                                <option value="Electronics">Electronics</option>
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm font-semibold mb-2">
                                Subcategory *
                            </label>

                            <input
                                type="text"
                                name="subCategory"
                                value={formData.subCategory}
                                onChange={handleInputChange}
                                placeholder="Example: Bed, Sofa, Fridge"
                                className="w-full border rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                                required
                            />
                        </div>

                    </div>

                    <div className="grid sm:grid-cols-2 gap-5">

                        <div>
                            <label className="block text-sm font-semibold mb-2">
                                Brand
                            </label>

                            <input
                                type="text"
                                name="brand"
                                value={formData.brand}
                                onChange={handleInputChange}
                                placeholder="Example: Godrej"
                                className="w-full border rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-semibold mb-2">
                                Product Image URL
                            </label>

                            <input
                                type="url"
                                name="image"
                                value={formData.image}
                                onChange={handleInputChange}
                                placeholder="https://example.com/image.jpg"
                                className="w-full border rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                            />
                        </div>

                    </div>

                    <div className="grid sm:grid-cols-2 gap-5">

                        <div>
                            <label className="block text-sm font-semibold mb-2">
                                Monthly Rental Price (₹) *
                            </label>

                            <input
                                type="number"
                                name="rentalPrice"
                                min="1"
                                value={formData.rentalPrice}
                                onChange={handleInputChange}
                                placeholder="Example: 1500"
                                className="w-full border rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                                required
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-semibold mb-2">
                                Security Deposit (₹) *
                            </label>

                            <input
                                type="number"
                                name="securityDeposit"
                                min="0"
                                value={formData.securityDeposit}
                                onChange={handleInputChange}
                                placeholder="Example: 3000"
                                className="w-full border rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                                required
                            />
                        </div>

                    </div>

                    <div>
                        <label className="block text-sm font-semibold mb-2">
                            Total Stock Quantity *
                        </label>

                        <input
                            type="number"
                            name="stock"
                            min={editingProduct ? "0" : "1"}
                            step="1"
                            value={formData.stock}
                            onChange={handleInputChange}
                            placeholder="Example: 5"
                            className="w-full border rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                            required
                        />

                        {editingProduct && (
                            <p className="text-xs text-gray-500 mt-2">
                                Stock cannot be reduced below the quantity currently rented.
                            </p>
                        )}
                    </div>

                    <div>
                        <label className="block text-sm font-semibold mb-3">
                            Rental Durations *
                        </label>

                        <div className="flex flex-wrap gap-3">

                            {[1, 3, 6, 12].map(duration => (
                                <label
                                    key={duration}
                                    className={`flex items-center gap-2 border rounded-xl px-4 py-3 cursor-pointer ${
                                        formData.rentalDurations.includes(duration)
                                            ? "bg-blue-50 border-blue-600 text-blue-700"
                                            : "bg-white"
                                    }`}
                                >
                                    <input
                                        type="checkbox"
                                        checked={formData.rentalDurations.includes(duration)}
                                        onChange={() => handleDurationChange(duration)}
                                    />

                                    {duration} Months
                                </label>
                            ))}

                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-semibold mb-2">
                            Service Areas *
                        </label>

                        <input
                            type="text"
                            name="serviceAreas"
                            value={formData.serviceAreas}
                            onChange={handleInputChange}
                            placeholder="Panvel, Navi Mumbai, Mumbai"
                            className="w-full border rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                            required
                        />

                        <p className="text-xs text-gray-500 mt-2">
                            Enter multiple areas separated by commas.
                        </p>
                    </div>

                    <div className="flex flex-wrap justify-end gap-3 pt-4 border-t">

                        <button
                            type="button"
                            onClick={() => {
                                setShowProductForm(false);
                                resetForm();
                            }}
                            className="px-5 py-3 border rounded-xl font-semibold hover:bg-gray-50"
                            disabled={saving}
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            disabled={saving}
                            className="flex items-center gap-2 px-6 py-3 bg-blue-700 text-white rounded-xl font-semibold hover:bg-blue-800 disabled:opacity-60"
                        >
                            {saving ? (
                                <RefreshCw
                                    size={18}
                                    className="animate-spin"
                                />
                            ) : (
                                <Save size={18} />
                            )}

                            {saving
                                ? "Saving..."
                                : editingProduct
                                    ? "Save Changes"
                                    : "Add Product"}
                        </button>

                    </div>

                </form>

            </div>
        </div>
    );

    // ==========================================
    // MAIN DASHBOARD
    // ==========================================

    return (
        <div className="min-h-screen bg-slate-50">

            {/* HEADER */}

            <header className="bg-white border-b shadow-sm">
                <div className="max-w-7xl mx-auto px-6 py-5 flex flex-wrap justify-between items-center gap-4">

                    <div>
                        <h1 className="text-2xl font-bold text-blue-700">
                            RentEase Vendor Panel
                        </h1>

                        <p className="text-sm text-gray-500 mt-1">
                            Manage your products and rental business.
                        </p>
                    </div>

                    <button
                        onClick={onClose}
                        className="flex items-center gap-2 text-blue-700 font-semibold hover:text-blue-900"
                    >
                        <ArrowLeft size={18} />
                        Back to Home
                    </button>

                </div>
            </header>

            <main className="max-w-7xl mx-auto px-6 py-10">

                {/* WELCOME */}

                <div className="bg-gradient-to-r from-blue-700 to-indigo-700 text-white rounded-2xl p-8 mb-8">

                    <div className="flex items-center gap-5">

                        <div className="bg-white/20 p-4 rounded-full">
                            <Store size={35} />
                        </div>

                        <div>
                            <h2 className="text-2xl font-bold">
                                Welcome, {user?.name || "Vendor"}!
                            </h2>

                            <p className="text-blue-100 mt-2">
                                Manage your inventory, rental orders and customer support.
                            </p>
                        </div>

                    </div>

                </div>

                {/* NAVIGATION */}

                <div className="bg-white border rounded-2xl p-3 mb-8 flex flex-wrap gap-3">

                    {menuItems.map(item => {
                        const Icon = item.icon;

                        return (
                            <button
                                key={item.name}
                                onClick={() => handleTabChange(item.name)}
                                className={`flex items-center gap-2 px-5 py-3 rounded-xl font-semibold transition ${
                                    activeTab === item.name
                                        ? "bg-blue-700 text-white"
                                        : "text-gray-600 hover:bg-blue-50"
                                }`}
                            >
                                <Icon size={19} />
                                {item.name}
                            </button>
                        );
                    })}

                </div>

                {/* SUCCESS MESSAGE */}

                {actionMessage && (
                    <div className="bg-green-50 border border-green-200 text-green-700 rounded-xl p-4 mb-6 flex items-center justify-between">

                        <div className="flex items-center gap-2">
                            <CheckCircle size={20} />
                            {actionMessage}
                        </div>

                        <button onClick={() => setActionMessage("")}>
                            <X size={18} />
                        </button>

                    </div>
                )}

                {/* PRODUCT LOADING */}

                {loading && (
                    <div className="bg-white border rounded-2xl p-10 text-center mb-6">

                        <RefreshCw
                            className="animate-spin mx-auto text-blue-700"
                            size={30}
                        />

                        <p className="text-gray-500 mt-3">
                            Loading your vendor dashboard...
                        </p>

                    </div>
                )}

                {/* PRODUCT ERROR */}

                {error && (
                    <div className="bg-red-50 border border-red-200 rounded-xl p-5 mb-6 flex items-center gap-3">

                        <AlertCircle className="text-red-600 shrink-0" />

                        <p className="text-red-700 text-sm">
                            {error}
                        </p>

                        <button
                            onClick={fetchVendorProducts}
                            className="ml-auto text-red-700 font-semibold underline"
                        >
                            Retry
                        </button>

                    </div>
                )}

                {/* OVERVIEW */}

                {activeTab === "Overview" && !loading && !error && (
                    <section>

                        <div className="flex flex-wrap justify-between items-center gap-4 mb-6">

                            <h2 className="text-xl font-bold">
                                Business Overview
                            </h2>

                            <button
                                onClick={refreshOverview}
                                disabled={loading || rentalsLoading || maintenanceLoading}
                                className="flex items-center gap-2 bg-white border px-4 py-2 rounded-xl text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                            >
                                <RefreshCw
                                    size={17}
                                    className={loading || rentalsLoading || maintenanceLoading ? "animate-spin" : ""}
                                />
                                Refresh Overview
                            </button>

                        </div>

                        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">

                            <StatCard
                                title="Total Products"
                                value={totalProducts}
                                icon={Package}
                                description="Products in your inventory"
                            />

                            <StatCard
                                title="Available Products"
                                value={availableProducts}
                                icon={CheckCircle}
                                description="Ready for customer rental"
                            />

                            <StatCard
                                title="Unavailable Products"
                                value={unavailableProducts}
                                icon={XCircle}
                                description="Out of stock or inactive"
                            />

                            <StatCard
                                title="Total Inventory"
                                value={totalStock}
                                icon={Boxes}
                                description="Total physical stock units"
                            />

                        </div>

                        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mt-6">

                            <StatCard
                                title="Available Stock"
                                value={`${availableStock} Units`}
                                icon={Boxes}
                                description="Units currently available to rent"
                            />

                            <StatCard
                                title="Total Rental Orders"
                                value={totalRentals}
                                icon={ShoppingBag}
                                description="Bookings across your products"
                            />

                            <StatCard
                                title="Active Rentals"
                                value={activeRentals}
                                icon={Truck}
                                description="Orders currently with customers"
                            />

                            <StatCard
                                title="Open Maintenance"
                                value={openMaintenance + inProgressMaintenance}
                                icon={Wrench}
                                description={`${openMaintenance} awaiting review · ${inProgressMaintenance} in progress`}
                            />

                        </div>

                        <div className="grid sm:grid-cols-3 gap-4 mt-6">
                            <div className="bg-white border rounded-2xl p-5">
                                <p className="text-sm text-gray-500">Pending Orders</p>
                                <p className="text-2xl font-bold text-amber-600 mt-2">{pendingRentals}</p>
                            </div>
                            <div className="bg-white border rounded-2xl p-5">
                                <p className="text-sm text-gray-500">Completed Rentals</p>
                                <p className="text-2xl font-bold text-green-700 mt-2">{completedRentals}</p>
                            </div>
                            <div className="bg-white border rounded-2xl p-5">
                                <p className="text-sm text-gray-500">Resolved Maintenance</p>
                                <p className="text-2xl font-bold text-green-700 mt-2">{resolvedMaintenance}</p>
                            </div>
                        </div>

                        <div className="bg-white border rounded-2xl p-6 mt-8">

                            <div className="flex flex-wrap justify-between items-center gap-4 mb-5">

                                <div>
                                    <h3 className="text-lg font-bold">
                                        Recent Products
                                    </h3>

                                    <p className="text-sm text-gray-500 mt-1">
                                        Recently added products in your inventory.
                                    </p>
                                </div>

                                <button
                                    onClick={() => setActiveTab("My Products")}
                                    className="text-blue-700 font-semibold text-sm hover:underline"
                                >
                                    View All Products
                                </button>

                            </div>

                            {products.length === 0 ? (
                                <p className="text-center text-gray-500 py-8">
                                    No products found in your inventory.
                                </p>
                            ) : (
                                <div className="space-y-4">

                                    {products.slice(0, 3).map(product => (
                                        <div
                                            key={product._id}
                                            className="flex flex-wrap justify-between items-center gap-3 border-b last:border-0 pb-4 last:pb-0"
                                        >

                                            <div>
                                                <h4 className="font-semibold">
                                                    {product.name}
                                                </h4>

                                                <p className="text-sm text-gray-500">
                                                    {product.category} · {formatCurrency(product.rentalPrice)}/month
                                                </p>
                                            </div>

                                            <span className="text-sm font-semibold">
                                                {product.availableStock} / {product.stock} available
                                            </span>

                                        </div>
                                    ))}

                                </div>
                            )}

                        </div>

                    </section>
                )}

                {/* MY PRODUCTS */}

                {activeTab === "My Products" && !loading && !error && (
                    <section>

                        <div className="flex flex-wrap justify-between items-center gap-4 mb-6">

                            <div>
                                <h2 className="text-xl font-bold">
                                    My Products
                                </h2>

                                <p className="text-sm text-gray-500 mt-1">
                                    Manage your furniture and appliance inventory.
                                </p>
                            </div>

                            <div className="flex flex-wrap gap-3">

                                <button
                                    onClick={fetchVendorProducts}
                                    className="flex items-center gap-2 border bg-white px-4 py-3 rounded-xl font-semibold hover:bg-gray-50"
                                >
                                    <RefreshCw size={17} />
                                    Refresh
                                </button>

                                <button
                                    onClick={openAddForm}
                                    className="flex items-center gap-2 bg-blue-700 text-white px-5 py-3 rounded-xl font-semibold hover:bg-blue-800"
                                >
                                    <Plus size={19} />
                                    Add Product
                                </button>

                            </div>

                        </div>

                        {products.length === 0 ? (
                            <div className="bg-white border rounded-2xl p-12 text-center">

                                <Package
                                    size={45}
                                    className="mx-auto text-gray-300"
                                />

                                <h3 className="text-lg font-bold mt-4">
                                    No Products Yet
                                </h3>

                                <p className="text-gray-500 mt-2">
                                    Add your first product to start your rental business.
                                </p>

                            </div>
                        ) : (
                            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">

                                {products.map(product => (
                                    <ProductCard
                                        key={product._id}
                                        product={product}
                                    />
                                ))}

                            </div>
                        )}

                    </section>
                )}

                {/* RENTAL ORDERS */}

                {activeTab === "Rental Orders" && (
                    <section>

                        <div className="flex flex-wrap justify-between items-center gap-4 mb-6">

                            <div>
                                <h2 className="text-xl font-bold">
                                    Rental Orders
                                </h2>

                                <p className="text-sm text-gray-500 mt-1">
                                    View customer bookings and manage rental statuses.
                                </p>
                            </div>

                            <button
                                onClick={fetchVendorRentals}
                                disabled={rentalsLoading}
                                className="flex items-center gap-2 bg-white border px-4 py-3 rounded-xl font-semibold hover:bg-gray-50 disabled:opacity-50"
                            >
                                <RefreshCw
                                    size={17}
                                    className={rentalsLoading ? "animate-spin" : ""}
                                />
                                Refresh Orders
                            </button>

                        </div>

                        {/* RENTAL SUCCESS MESSAGE */}

                        {rentalMessage && (
                            <div className="bg-green-50 border border-green-200 text-green-700 rounded-xl p-4 mb-6 flex items-center gap-2">
                                <CheckCircle size={20} />
                                {rentalMessage}
                            </div>
                        )}

                        {/* RENTAL ERROR */}

                        {rentalsError && (
                            <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-4 mb-6 flex items-center gap-3">

                                <AlertCircle size={20} />

                                <p className="text-sm flex-1">
                                    {rentalsError}
                                </p>

                                <button
                                    onClick={fetchVendorRentals}
                                    className="font-semibold underline"
                                >
                                    Retry
                                </button>

                            </div>
                        )}

                        {/* RENTAL LOADING */}

                        {rentalsLoading ? (
                            <div className="bg-white border rounded-2xl p-12 text-center">

                                <RefreshCw
                                    size={32}
                                    className="animate-spin mx-auto text-blue-700"
                                />

                                <p className="text-gray-500 mt-3">
                                    Loading rental orders...
                                </p>

                            </div>
                        ) : (
                            <>
                                {/* RENTAL STATISTICS */}

                                <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-7">

                                    <StatCard
                                        title="Total Orders"
                                        value={totalRentals}
                                        icon={ShoppingBag}
                                        description="All your rental bookings"
                                    />

                                    <StatCard
                                        title="Pending Orders"
                                        value={pendingRentals}
                                        icon={Clock}
                                        description="Waiting for confirmation"
                                    />

                                    <StatCard
                                        title="Active Rentals"
                                        value={activeRentals}
                                        icon={Truck}
                                        description="Currently rented products"
                                    />

                                    <StatCard
                                        title="Completed"
                                        value={completedRentals}
                                        icon={CheckCircle}
                                        description="Successfully completed rentals"
                                    />

                                </div>

                                {/* RENTAL LIST */}

                                {rentals.length === 0 ? (
                                    <div className="bg-white border rounded-2xl p-12 text-center">

                                        <ShoppingBag
                                            size={45}
                                            className="mx-auto text-gray-300"
                                        />

                                        <h3 className="text-lg font-bold mt-4">
                                            No Rental Orders Yet
                                        </h3>

                                        <p className="text-gray-500 mt-2">
                                            Customer bookings will appear here.
                                        </p>

                                    </div>
                                ) : (
                                    <div className="space-y-6">

                                        {rentals.map(rental => (
                                            <RentalCard
                                                key={rental._id}
                                                rental={rental}
                                            />
                                        ))}

                                    </div>
                                )}
                            </>
                        )}

                    </section>
                )}

                {/* MAINTENANCE */}

                {activeTab === "Maintenance" && (
                    <section>

                        <div className="flex flex-wrap justify-between items-center gap-4 mb-6">
                            <div>
                                <h2 className="text-xl font-bold">Maintenance Requests</h2>
                                <p className="text-sm text-gray-500 mt-1">
                                    Review customer issues and update their maintenance status.
                                </p>
                            </div>

                            <button
                                onClick={fetchVendorMaintenance}
                                disabled={maintenanceLoading}
                                className="flex items-center gap-2 bg-white border px-4 py-3 rounded-xl font-semibold hover:bg-gray-50 disabled:opacity-50"
                            >
                                <RefreshCw size={17} className={maintenanceLoading ? "animate-spin" : ""} />
                                Refresh Requests
                            </button>
                        </div>

                        {maintenanceMessage && (
                            <div className="bg-green-50 border border-green-200 text-green-700 rounded-xl p-4 mb-6 flex items-center gap-2">
                                <CheckCircle size={20} />
                                {maintenanceMessage}
                            </div>
                        )}

                        {maintenanceError && (
                            <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-4 mb-6 flex items-center gap-3">
                                <AlertCircle size={20} />
                                <p className="text-sm flex-1">{maintenanceError}</p>
                                <button onClick={fetchVendorMaintenance} className="font-semibold underline">Retry</button>
                            </div>
                        )}

                        {maintenanceLoading ? (
                            <div className="bg-white border rounded-2xl p-12 text-center">
                                <RefreshCw size={32} className="animate-spin mx-auto text-blue-700" />
                                <p className="text-gray-500 mt-3">Loading maintenance requests...</p>
                            </div>
                        ) : maintenanceRequests.length === 0 ? (
                            <div className="bg-white border rounded-2xl p-12 text-center">
                                <Wrench size={45} className="mx-auto text-gray-300" />
                                <h3 className="text-lg font-bold mt-4">No Maintenance Requests</h3>
                                <p className="text-gray-500 mt-2">Customer maintenance requests will appear here.</p>
                            </div>
                        ) : (
                            <div className="space-y-6">
                                {maintenanceRequests.map(request => {
                                    const nextStatuses = getMaintenanceNextStatuses(request.status);
                                    const isUpdating = updatingMaintenanceId === request._id;

                                    const statusClasses = {
                                        Submitted: "bg-yellow-100 text-yellow-800",
                                        "Under Review": "bg-blue-100 text-blue-800",
                                        "In Progress": "bg-purple-100 text-purple-800",
                                        Resolved: "bg-green-100 text-green-800",
                                        Rejected: "bg-red-100 text-red-800"
                                    };

                                    return (
                                        <article key={request._id} className="bg-white border rounded-2xl shadow-sm overflow-hidden">
                                            <div className="p-5 border-b bg-slate-50 flex flex-wrap justify-between items-center gap-3">
                                                <div>
                                                    <p className="text-xs text-gray-500">Maintenance Request</p>
                                                    <h3 className="font-bold text-gray-900 mt-1">{request.issueTitle || "Maintenance Issue"}</h3>
                                                    <p className="text-xs text-gray-500 mt-1">Submitted {formatDate(request.createdAt)}</p>
                                                </div>
                                                <span className={`text-xs font-bold px-4 py-2 rounded-full ${statusClasses[request.status] || "bg-gray-100 text-gray-700"}`}>
                                                    {request.status || "Unknown"}
                                                </span>
                                            </div>

                                            <div className="p-5 space-y-5">
                                                <div className="grid sm:grid-cols-2 gap-4 text-sm">
                                                    <div>
                                                        <p className="text-xs text-gray-500 mb-1">Customer</p>
                                                        <p className="font-semibold">{request.customer?.name || "Not available"}</p>
                                                        <p className="text-gray-500 break-all">{request.customer?.email || ""}</p>
                                                        <p className="text-gray-500">{request.customer?.phone || ""}</p>
                                                    </div>
                                                    <div>
                                                        <p className="text-xs text-gray-500 mb-1">Product</p>
                                                        <p className="font-semibold">{request.product?.name || "Not available"}</p>
                                                        <p className="text-gray-500">{request.product?.category || ""}</p>
                                                    </div>
                                                    <div>
                                                        <p className="text-xs text-gray-500 mb-1">Rental</p>
                                                        <p className="font-semibold">{request.rental?.rentalNumber || "Not available"}</p>
                                                        <p className="text-gray-500">{request.rental?.rentalStatus || ""}</p>
                                                    </div>
                                                    <div>
                                                        <p className="text-xs text-gray-500 mb-1">Priority</p>
                                                        <p className="font-semibold">{request.priority || "Not specified"}</p>
                                                    </div>
                                                </div>

                                                <div className="bg-slate-50 rounded-xl p-4">
                                                    <p className="text-xs text-gray-500 mb-2">Issue Description</p>
                                                    <p className="text-sm text-gray-700 whitespace-pre-wrap">{request.description || "No additional description provided."}</p>
                                                </div>

                                                {request.resolvedAt && (
                                                    <p className="text-sm text-green-700">Resolved on {formatDate(request.resolvedAt)}</p>
                                                )}

                                                {nextStatuses.length > 0 ? (
                                                    <div className="border-t pt-5 space-y-3">
                                                        <label className="block text-sm font-semibold text-gray-800" htmlFor={`maintenance-notes-${request._id}`}>
                                                            Resolution Notes (optional, maximum 1000 characters)
                                                        </label>
                                                        <textarea
                                                            id={`maintenance-notes-${request._id}`}
                                                            rows="3"
                                                            maxLength={1000}
                                                            value={maintenanceNotes[request._id] ?? request.resolutionNotes ?? ""}
                                                            onChange={e => setMaintenanceNotes(previous => ({ ...previous, [request._id]: e.target.value }))}
                                                            placeholder="Add notes about the action taken or resolution..."
                                                            className="w-full border rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                                                            disabled={isUpdating}
                                                        />
                                                        <p className="text-xs text-gray-400 text-right">{(maintenanceNotes[request._id] ?? request.resolutionNotes ?? "").length}/1000</p>
                                                        <div className="flex flex-wrap gap-3">
                                                            {nextStatuses.map(nextStatus => (
                                                                <button
                                                                    key={nextStatus}
                                                                    onClick={() => handleMaintenanceStatusUpdate(request, nextStatus)}
                                                                    disabled={isUpdating}
                                                                    className={`px-4 py-3 rounded-xl font-semibold text-sm disabled:opacity-50 ${nextStatus === "Rejected" ? "bg-red-50 text-red-700 border border-red-200 hover:bg-red-100" : nextStatus === "Resolved" ? "bg-green-700 text-white hover:bg-green-800" : "bg-blue-700 text-white hover:bg-blue-800"}`}
                                                                >
                                                                    {isUpdating ? "Updating..." : `Mark ${nextStatus}`}
                                                                </button>
                                                            ))}
                                                        </div>
                                                    </div>
                                                ) : (
                                                    <div className="border-t pt-4">
                                                        <p className="text-sm font-semibold text-gray-700">This request is {request.status?.toLowerCase() || "closed"}.</p>
                                                        {request.resolutionNotes && (
                                                            <p className="text-sm text-gray-600 mt-2 whitespace-pre-wrap">Notes: {request.resolutionNotes}</p>
                                                        )}
                                                    </div>
                                                )}
                                            </div>
                                        </article>
                                    );
                                })}
                            </div>
                        )}
                    </section>
                )}

            </main>

            {/* ADD / EDIT MODAL */}

            {showProductForm && <ProductForm />}

        </div>
    );
};

export default VendorDashboard;