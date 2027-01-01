import { useEffect, useState } from "react";

import {
    Search,
    ShoppingCart,
    UserRound,
    Menu,
    X,
    Sofa,
    Refrigerator,
    Tv,
    ArrowRight,
    CheckCircle,
    Truck,
    ShieldCheck,
    Headphones,
    Heart,
    Clock,
    Package
} from "lucide-react";

import API from "./services/api";

import AuthModal from "./components/AuthModal";
import CustomerDashboard from "./components/CustomerDashboard";
import VendorDashboard from "./components/VendorDashboard";
import AdminDashboard from "./components/AdminDashboard";
import ProductDetails from "./components/ProductDetails";
import Cart from "./components/Cart";
import Checkout from "./components/Checkout";

import { useAuth } from "./context/AuthContext";

// ==========================================
// CATEGORIES
// ==========================================

const categories = [
    {
        name: "Furniture",
        description: "Make your space feel like home",
        icon: Sofa,
        color: "bg-blue-50"
    },
    {
        name: "Appliances",
        description: "Everyday essentials made easy",
        icon: Refrigerator,
        color: "bg-orange-50"
    },
    {
        name: "Electronics",
        description: "Technology for modern living",
        icon: Tv,
        color: "bg-purple-50"
    }
];

// ==========================================
// FALLBACK IMAGES
// ==========================================

const fallbackImages = {
    Furniture:
        "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=700",

    Appliances:
        "https://images.unsplash.com/photo-1571175443880-49e1d25b2bc5?w=700",

    Electronics:
        "https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?w=700"
};

// ==========================================
// MAIN APP
// ==========================================

function App() {

    // ==========================================
    // HOMEPAGE STATES
    // ==========================================

    const [menuOpen, setMenuOpen] = useState(false);
    const [search, setSearch] = useState("");
    const [activeCategory, setActiveCategory] = useState("All");
    const [favorites, setFavorites] = useState([]);

    // ==========================================
    // AUTHENTICATION STATES
    // ==========================================

    const [showAuthModal, setShowAuthModal] = useState(false);
    const [showDashboard, setShowDashboard] = useState(false);
    const [showCart, setShowCart] = useState(false);
    const [showCheckout, setShowCheckout] = useState(false);

    // ==========================================
    // PRODUCT DETAILS
    // ==========================================

    const [selectedProduct, setSelectedProduct] = useState(null);

    // ==========================================
    // AUTH CONTEXT
    // ==========================================

    const { user, isAuthenticated, logout } = useAuth();

    // ==========================================
    // PRODUCT STATES
    // ==========================================

    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // ==========================================
    // FETCH PRODUCTS FROM BACKEND
    // ==========================================

    const fetchProducts = async () => {

        try {

            setLoading(true);
            setError("");

            const response = await API.get("/products");

            setProducts(response.data.products || []);

        } catch (err) {

            console.error("Product Fetch Error:", err);

            setError(
                err.response?.data?.message ||
                "Unable to load products. Please try again."
            );

        } finally {

            setLoading(false);

        }
    };

    // ==========================================
    // LOAD PRODUCTS WHEN APP STARTS
    // ==========================================

    useEffect(() => {
        fetchProducts();
    }, []);

    // ==========================================
    // SEARCH AND CATEGORY FILTER
    // ==========================================

    const filteredProducts = products.filter((product) => {

        const productName = (product.name || "").toLowerCase();

        const productCategory = (product.category || "").toLowerCase();

        const productSubCategory = (product.subCategory || "").toLowerCase();

        const searchValue = search.toLowerCase();

        const matchesSearch =
            productName.includes(searchValue) ||
            productCategory.includes(searchValue) ||
            productSubCategory.includes(searchValue);

        const matchesCategory =
            activeCategory === "All" ||
            product.category === activeCategory;

        return matchesSearch && matchesCategory;
    });

    // ==========================================
    // FAVORITE FUNCTION
    // ==========================================

    const toggleFavorite = (id) => {

        setFavorites((previous) =>
            previous.includes(id)
                ? previous.filter((item) => item !== id)
                : [...previous, id]
        );

    };

    // ==========================================
    // CHECKOUT SUCCESS
    // ==========================================

    const handleBookingSuccess = (rental) => {

        alert(
            `Rental Booking Successful!\n\nRental Number: ${
                rental?.rentalNumber || "Created successfully"
            }`
        );

        setShowCheckout(false);
        setShowCart(false);
        setShowDashboard(false);

        fetchProducts();
    };

    // ==========================================
    // ROLE-BASED DASHBOARD
    // ==========================================

    if (showDashboard && isAuthenticated) {

        // CUSTOMER DASHBOARD
        if (user?.role === "customer") {

            return (
                <CustomerDashboard
                    onClose={() => setShowDashboard(false)}
                />
            );

        }

        // VENDOR DASHBOARD
        if (user?.role === "vendor") {

            return (
                <VendorDashboard
                    onClose={() => setShowDashboard(false)}
                />
            );

        }

        // ADMIN DASHBOARD
        if (user?.role === "admin") {

            return (
                <AdminDashboard
                    onClose={() => setShowDashboard(false)}
                />
            );

        }

        // UNKNOWN ROLE
        return (

            <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50">

                <h2 className="text-2xl font-bold text-red-600">
                    Unable to identify your account role.
                </h2>

                <button
                    onClick={() => setShowDashboard(false)}
                    className="mt-5 bg-blue-700 text-white px-6 py-3 rounded-xl"
                >
                    Back to Home
                </button>

            </div>

        );

    }

    // ==========================================
    // CHECKOUT PAGE
    // ==========================================

    if (
        showCheckout &&
        isAuthenticated &&
        user?.role === "customer"
    ) {

        return (

            <Checkout

                onClose={() => {
                    setShowCheckout(false);
                    setShowCart(true);
                }}

                onBookingSuccess={handleBookingSuccess}

            />

        );

    }

    // ==========================================
    // SHOPPING CART
    // ==========================================

    if (
        showCart &&
        isAuthenticated &&
        user?.role === "customer"
    ) {

        return (

            <Cart

                onClose={() => setShowCart(false)}

                onCheckout={() => {
                    setShowCart(false);
                    setShowCheckout(true);
                }}

            />

        );

    }

    // ==========================================
    // MAIN HOMEPAGE
    // ==========================================

    return (

        <div className="min-h-screen bg-white text-slate-800">

            {/* ======================================
                NAVBAR
            ====================================== */}

            <nav className="sticky top-0 z-50 bg-white border-b border-slate-100 shadow-sm">

                <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">

                    {/* LOGO */}

                    <a
                        href="#"
                        className="text-3xl font-extrabold text-blue-700 tracking-tight"
                    >
                        Rent<span className="text-slate-800">Ease.</span>
                    </a>

                    {/* DESKTOP NAVIGATION */}

                    <div className="hidden md:flex items-center gap-9 font-medium text-sm text-slate-600">

                        <a href="#" className="text-blue-700">
                            Home
                        </a>

                        <a href="#categories" className="hover:text-blue-700">
                            Categories
                        </a>

                        <a href="#products" className="hover:text-blue-700">
                            Products
                        </a>

                        <a href="#about" className="hover:text-blue-700">
                            About Us
                        </a>

                        <a href="#contact" className="hover:text-blue-700">
                            Contact
                        </a>

                    </div>

                    {/* DESKTOP ACTIONS */}

                    <div className="hidden md:flex items-center gap-5">

                        {/* CART BUTTON */}

                        {(!isAuthenticated || user?.role === "customer") && (

                            <button
                                onClick={() => {

                                    if (isAuthenticated) {
                                        setShowCart(true);
                                    } else {
                                        setShowAuthModal(true);
                                    }

                                }}
                                className="relative text-slate-600 hover:text-blue-700"
                                aria-label="Open shopping cart"
                                title="Shopping Cart"
                            >
                                <ShoppingCart size={22} />
                            </button>

                        )}

                        {/* AUTHENTICATION */}

                        {isAuthenticated ? (

                            <>

                                <button
                                    onClick={() => setShowDashboard(true)}
                                    className="flex items-center gap-2 bg-blue-700 text-white px-5 py-2.5 rounded-full hover:bg-blue-800 transition"
                                >

                                    <UserRound size={18} />

                                    {user?.role === "vendor"
                                        ? "Vendor Dashboard"
                                        : user?.role === "admin"
                                            ? "Admin Dashboard"
                                            : "My Dashboard"}

                                </button>

                                <button
                                    onClick={logout}
                                    className="text-sm font-semibold text-slate-600 hover:text-red-600 transition"
                                >
                                    Logout
                                </button>

                            </>

                        ) : (

                            <button
                                onClick={() => setShowAuthModal(true)}
                                className="flex items-center gap-2 bg-blue-700 text-white px-5 py-2.5 rounded-full hover:bg-blue-800 transition"
                            >

                                <UserRound size={18} />

                                Login

                            </button>

                        )}

                    </div>

                    {/* MOBILE MENU BUTTON */}

                    <button
                        className="md:hidden"
                        onClick={() => setMenuOpen(!menuOpen)}
                    >

                        {menuOpen ? (
                            <X size={26} />
                        ) : (
                            <Menu size={26} />
                        )}

                    </button>

                </div>

                {/* MOBILE NAVIGATION */}

                {menuOpen && (

                    <div className="md:hidden px-6 pb-5 flex flex-col gap-4 text-slate-600">

                        <a
                            href="#"
                            onClick={() => setMenuOpen(false)}
                        >
                            Home
                        </a>

                        <a
                            href="#categories"
                            onClick={() => setMenuOpen(false)}
                        >
                            Categories
                        </a>

                        <a
                            href="#products"
                            onClick={() => setMenuOpen(false)}
                        >
                            Products
                        </a>

                        <a
                            href="#about"
                            onClick={() => setMenuOpen(false)}
                        >
                            About Us
                        </a>

                        <a
                            href="#contact"
                            onClick={() => setMenuOpen(false)}
                        >
                            Contact
                        </a>

                        {isAuthenticated ? (

                            <>

                                {user?.role === "customer" && (

                                    <button
                                        onClick={() => {
                                            setMenuOpen(false);
                                            setShowCart(true);
                                        }}
                                        className="border border-blue-200 text-blue-700 py-3 rounded-lg flex items-center justify-center gap-2"
                                    >

                                        <ShoppingCart size={18} />

                                        My Cart

                                    </button>

                                )}

                                <button
                                    onClick={() => {
                                        setMenuOpen(false);
                                        setShowDashboard(true);
                                    }}
                                    className="bg-blue-700 text-white py-3 rounded-lg"
                                >

                                    {user?.role === "vendor"
                                        ? "Vendor Dashboard"
                                        : user?.role === "admin"
                                            ? "Admin Dashboard"
                                            : "My Dashboard"}

                                </button>

                                <button
                                    onClick={() => {
                                        setMenuOpen(false);
                                        logout();
                                    }}
                                    className="border border-red-200 text-red-600 py-3 rounded-lg"
                                >
                                    Logout
                                </button>

                            </>

                        ) : (

                            <button
                                onClick={() => {
                                    setMenuOpen(false);
                                    setShowAuthModal(true);
                                }}
                                className="bg-blue-700 text-white py-3 rounded-lg"
                            >
                                Login
                            </button>

                        )}

                    </div>

                )}

            </nav>

            {/* ======================================
                HERO SECTION
            ====================================== */}

            <section className="bg-slate-50">

                <div className="max-w-7xl mx-auto px-6 py-16 md:py-24 grid md:grid-cols-2 gap-12 items-center">

                    <div>

                        <span className="inline-block bg-blue-100 text-blue-700 px-4 py-2 rounded-full text-sm font-semibold mb-6">
                            Smart Living. Flexible Renting.
                        </span>

                        <h1 className="text-4xl md:text-6xl font-extrabold leading-tight text-slate-900">

                            Your Dream Space,

                            <span className="text-blue-700">
                                {" "}Without Buying.
                            </span>

                        </h1>

                        <p className="text-slate-500 text-lg mt-6 leading-relaxed max-w-lg">
                            Rent quality furniture and home appliances at affordable monthly prices.
                            Enjoy flexibility, convenience and a home that feels yours.
                        </p>

                        <div className="flex flex-wrap gap-4 mt-9">

                            <a
                                href="#products"
                                className="bg-blue-700 text-white px-7 py-4 rounded-lg font-semibold hover:bg-blue-800 transition flex items-center gap-2"
                            >
                                Explore Rentals
                                <ArrowRight size={19} />
                            </a>

                            <a
                                href="#about"
                                className="border border-slate-300 px-7 py-4 rounded-lg font-semibold hover:bg-white transition"
                            >
                                Learn More
                            </a>

                        </div>

                        <div className="flex flex-wrap gap-7 mt-10 text-sm text-slate-600">

                            <div className="flex items-center gap-2">
                                <CheckCircle className="text-green-600" size={19} />
                                No long-term commitment
                            </div>

                            <div className="flex items-center gap-2">
                                <CheckCircle className="text-green-600" size={19} />
                                Flexible rentals
                            </div>

                        </div>

                    </div>

                    <div className="relative">

                        <img
                            src="https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=1200"
                            alt="Beautiful modern living room"
                            className="rounded-3xl shadow-xl w-full h-[350px] md:h-[500px] object-cover"
                        />

                        <div className="absolute bottom-6 left-6 bg-white rounded-xl p-4 shadow-lg">

                            <div className="flex items-center gap-3">

                                <div className="bg-green-100 p-3 rounded-full">
                                    <CheckCircle className="text-green-600" />
                                </div>

                                <div>

                                    <p className="font-bold">
                                        Easy Renting
                                    </p>

                                    <p className="text-sm text-slate-500">
                                        Simple and convenient
                                    </p>

                                </div>

                            </div>

                        </div>

                    </div>

                </div>

            </section>

            {/* ======================================
                CATEGORIES
            ====================================== */}

            <section
                id="categories"
                className="max-w-7xl mx-auto px-6 py-24"
            >

                <div className="text-center mb-14">

                    <p className="text-blue-700 font-semibold uppercase tracking-wider text-sm">
                        Explore Our Collection
                    </p>

                    <h2 className="text-3xl md:text-4xl font-bold mt-3 text-slate-900">
                        Browse By Category
                    </h2>

                    <p className="text-slate-500 mt-4">
                        Find everything you need to make your house a home.
                    </p>

                </div>

                <div className="grid md:grid-cols-3 gap-7">

                    {categories.map((category) => {

                        const Icon = category.icon;

                        return (

                            <button
                                key={category.name}
                                onClick={() => {

                                    setActiveCategory(category.name);

                                    document.getElementById("products")?.scrollIntoView({
                                        behavior: "smooth"
                                    });

                                }}
                                className={`${category.color} rounded-2xl p-8 text-left hover:shadow-lg hover:-translate-y-1 transition duration-300`}
                            >

                                <div className="bg-white w-16 h-16 rounded-xl flex items-center justify-center shadow-sm">
                                    <Icon size={32} className="text-blue-700" />
                                </div>

                                <h3 className="text-xl font-bold mt-6">
                                    {category.name}
                                </h3>

                                <p className="text-slate-500 mt-2">
                                    {category.description}
                                </p>

                                <div className="flex items-center gap-2 text-blue-700 font-semibold mt-6">
                                    Explore
                                    <ArrowRight size={18} />
                                </div>

                            </button>

                        );

                    })}

                </div>

            </section>

            {/* ======================================
                FEATURED PRODUCTS
            ====================================== */}

            <section
                id="products"
                className="bg-slate-50 py-24"
            >

                <div className="max-w-7xl mx-auto px-6">

                    <div className="flex flex-wrap justify-between items-end gap-5 mb-10">

                        <div>

                            <p className="text-blue-700 font-semibold uppercase tracking-wider text-sm">
                                Our Products
                            </p>

                            <h2 className="text-3xl md:text-4xl font-bold mt-3">
                                Featured Rentals
                            </h2>

                            <p className="text-slate-500 mt-3">
                                Quality products at prices you'll love.
                            </p>

                        </div>

                        <button
                            onClick={() => {
                                setActiveCategory("All");
                                setSearch("");
                            }}
                            className="text-blue-700 font-semibold flex items-center gap-2"
                        >
                            View All Products
                            <ArrowRight size={18} />
                        </button>

                    </div>

                    {/* SEARCH */}

                    <div className="relative mb-8">

                        <Search
                            className="absolute left-4 top-4 text-gray-400"
                            size={20}
                        />

                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search furniture, appliances and electronics..."
                            className="w-full bg-white border border-slate-200 rounded-xl py-4 pl-12 pr-5 outline-none focus:ring-2 focus:ring-blue-500"
                        />

                    </div>

                    {/* CATEGORY FILTER */}

                    <div className="flex flex-wrap gap-3 mb-9">

                        {["All", "Furniture", "Appliances", "Electronics"].map((category) => (

                            <button
                                key={category}
                                onClick={() => setActiveCategory(category)}
                                className={`px-6 py-3 rounded-full font-medium text-sm transition ${
                                    activeCategory === category
                                        ? "bg-blue-700 text-white"
                                        : "bg-white text-slate-600 hover:bg-blue-50"
                                }`}
                            >
                                {category}
                            </button>

                        ))}

                    </div>

                    {/* LOADING */}

                    {loading && (

                        <div className="text-center py-16">

                            <div className="w-10 h-10 border-4 border-blue-700 border-t-transparent rounded-full animate-spin mx-auto"></div>

                            <p className="text-slate-500 mt-4">
                                Loading products...
                            </p>

                        </div>

                    )}

                    {/* ERROR */}

                    {error && (

                        <div className="bg-red-100 text-red-700 p-5 rounded-xl text-center">

                            {error}

                            <button
                                onClick={fetchProducts}
                                className="block mx-auto mt-3 font-bold underline"
                            >
                                Try Again
                            </button>

                        </div>

                    )}

                    {/* PRODUCT GRID */}

                    {!loading && !error && filteredProducts.length > 0 && (

                        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-7">

                            {filteredProducts.map((product) => (

                                <div
                                    key={product._id}
                                    className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition duration-300 group"
                                >

                                    <div className="relative overflow-hidden">

                                        <img
                                            src={
                                                product.image ||
                                                fallbackImages[product.category] ||
                                                fallbackImages.Furniture
                                            }
                                            alt={product.name}
                                            className="w-full h-56 object-cover group-hover:scale-105 transition duration-500"
                                        />

                                        <span className="absolute top-4 left-4 bg-blue-700 text-white text-xs px-3 py-2 rounded-full font-semibold">
                                            {product.category}
                                        </span>

                                        <button
                                            onClick={() => toggleFavorite(product._id)}
                                            className="absolute top-4 right-4 bg-white p-2 rounded-full shadow"
                                            aria-label="Add to favorites"
                                        >

                                            <Heart
                                                size={19}
                                                className={
                                                    favorites.includes(product._id)
                                                        ? "fill-red-500 text-red-500"
                                                        : "text-slate-600"
                                                }
                                            />

                                        </button>

                                    </div>

                                    <div className="p-5">

                                        <p className="text-xs text-blue-700 font-semibold uppercase">
                                            {product.category}
                                        </p>

                                        <h3 className="font-bold text-lg mt-2">
                                            {product.name}
                                        </h3>

                                        <p className="text-sm text-slate-500 mt-1">
                                            {product.subCategory || product.brand || "Available for rent"}
                                        </p>

                                        <div className="border-t mt-5 pt-4 flex justify-between items-center">

                                            <div>

                                                <span className="text-2xl font-bold text-slate-900">
                                                    ₹{product.rentalPrice}
                                                </span>

                                                <span className="text-slate-500 text-sm">
                                                    /month
                                                </span>

                                                <p className="text-xs text-slate-500 mt-1">
                                                    Deposit: ₹{product.securityDeposit}
                                                </p>

                                            </div>

                                            <button
                                                onClick={() => setSelectedProduct(product)}
                                                className="bg-blue-700 text-white p-3 rounded-xl hover:bg-blue-800 transition"
                                                title="View product details"
                                                aria-label={`View details for ${product.name}`}
                                            >
                                                <ArrowRight size={19} />
                                            </button>

                                        </div>

                                    </div>

                                </div>

                            ))}

                        </div>

                    )}

                    {/* NO PRODUCTS */}

                    {!loading && !error && filteredProducts.length === 0 && (

                        <div className="text-center py-16 text-slate-500">

                            <Search size={35} className="mx-auto mb-3" />

                            <p className="text-lg font-semibold">
                                No products found.
                            </p>

                            <p>
                                Try another search or category.
                            </p>

                        </div>

                    )}

                </div>

            </section>

            {/* ======================================
                WHY CHOOSE US
            ====================================== */}

            <section
                id="about"
                className="max-w-7xl mx-auto px-6 py-24"
            >

                <div className="text-center mb-14">

                    <p className="text-blue-700 font-semibold uppercase tracking-wider text-sm">
                        The RentEase Advantage
                    </p>

                    <h2 className="text-3xl md:text-4xl font-bold mt-3">
                        Why Choose RentEase?
                    </h2>

                    <p className="text-slate-500 mt-4">
                        We make renting simple, affordable and stress-free.
                    </p>

                </div>

                <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-9">

                    {[
                        {
                            icon: Package,
                            title: "Affordable Pricing",
                            description: "Enjoy premium products without expensive purchases."
                        },
                        {
                            icon: Truck,
                            title: "Easy Delivery",
                            description: "Get your favourite products delivered to your doorstep."
                        },
                        {
                            icon: ShieldCheck,
                            title: "Secure Renting",
                            description: "A transparent and reliable rental experience."
                        },
                        {
                            icon: Headphones,
                            title: "Customer Support",
                            description: "We're here to help whenever you need assistance."
                        }
                    ].map((item) => {

                        const Icon = item.icon;

                        return (

                            <div
                                key={item.title}
                                className="text-center"
                            >

                                <div className="w-16 h-16 mx-auto bg-blue-50 rounded-2xl flex items-center justify-center">

                                    <Icon
                                        size={30}
                                        className="text-blue-700"
                                    />

                                </div>

                                <h3 className="font-bold text-lg mt-5">
                                    {item.title}
                                </h3>

                                <p className="text-slate-500 mt-3 leading-relaxed">
                                    {item.description}
                                </p>

                            </div>

                        );

                    })}

                </div>

            </section>

            {/* ======================================
                CTA SECTION
            ====================================== */}

            <section className="px-6 pb-20">

                <div className="max-w-7xl mx-auto bg-blue-700 rounded-3xl px-8 py-16 md:px-16 text-center text-white">

                    <Clock size={38} className="mx-auto mb-5" />

                    <h2 className="text-3xl md:text-4xl font-bold">
                        Ready to Make Your Space Better?
                    </h2>

                    <p className="text-blue-100 mt-5 max-w-2xl mx-auto">
                        Discover affordable furniture and appliance rentals.
                        Start your flexible renting journey with RentEase.
                    </p>

                    <a
                        href="#products"
                        className="inline-flex items-center gap-2 bg-white text-blue-700 px-8 py-4 rounded-xl font-bold mt-8 hover:bg-blue-50 transition"
                    >
                        Explore Products
                        <ArrowRight size={19} />
                    </a>

                </div>

            </section>

            {/* ======================================
                FOOTER
            ====================================== */}

            <footer
                id="contact"
                className="bg-slate-950 text-white pt-16 pb-8"
            >

                <div className="max-w-7xl mx-auto px-6">

                    <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-12 pb-12">

                        <div>

                            <h2 className="text-3xl font-extrabold text-white">
                                Rent<span className="text-blue-400">Ease.</span>
                            </h2>

                            <p className="text-slate-400 mt-5 leading-relaxed">
                                Making modern living affordable through convenient
                                furniture and appliance rentals.
                            </p>

                        </div>

                        <div>

                            <h3 className="font-bold text-lg mb-5">
                                Quick Links
                            </h3>

                            <div className="flex flex-col gap-3 text-slate-400">

                                <a href="#" className="hover:text-white">
                                    Home
                                </a>

                                <a href="#categories" className="hover:text-white">
                                    Categories
                                </a>

                                <a href="#products" className="hover:text-white">
                                    Products
                                </a>

                                <a href="#about" className="hover:text-white">
                                    About Us
                                </a>

                            </div>

                        </div>

                        <div>

                            <h3 className="font-bold text-lg mb-5">
                                Customer Support
                            </h3>

                            <div className="flex flex-col gap-3 text-slate-400">

                                <a href="#" className="hover:text-white">
                                    FAQs
                                </a>

                                <a href="#" className="hover:text-white">
                                    Rental Policy
                                </a>

                                <a href="#" className="hover:text-white">
                                    Privacy Policy
                                </a>

                                <a href="#" className="hover:text-white">
                                    Terms & Conditions
                                </a>

                            </div>

                        </div>

                        <div>

                            <h3 className="font-bold text-lg mb-5">
                                Contact Us
                            </h3>

                            <p className="text-slate-400 leading-relaxed">
                                Have questions about renting?
                                <br />
                                Get in touch with our team.
                            </p>

                            <p className="text-blue-400 mt-4">
                                support@rentease.com
                            </p>

                        </div>

                    </div>

                    <div className="border-t border-slate-800 pt-7 text-center text-slate-500 text-sm">

                        © 2026 RentEase. All rights reserved.

                        <p className="mt-2">
                            Designed to make modern living easier.
                        </p>

                    </div>

                </div>

            </footer>

            {/* ======================================
                PRODUCT DETAILS MODAL
            ====================================== */}

            {selectedProduct && (

                <ProductDetails
                    product={selectedProduct}
                    onClose={() => setSelectedProduct(null)}
                    onRequireLogin={() => setShowAuthModal(true)}
                />

            )}

            {/* ======================================
                LOGIN / REGISTER MODAL
            ====================================== */}

            {showAuthModal && (

                <AuthModal
                    onClose={() => setShowAuthModal(false)}
                />

            )}

        </div>

    );

}

export default App;