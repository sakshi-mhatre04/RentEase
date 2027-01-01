import { useState } from "react";

import {
    X,
    ArrowLeft,
    ShoppingCart,
    ShieldCheck,
    CalendarDays,
    Minus,
    Plus,
    Package
} from "lucide-react";

import API from "../services/api";
import { useAuth } from "../context/AuthContext";

const ProductDetails = ({ product, onClose, onRequireLogin }) => {

    const { isAuthenticated, user } = useAuth();

    const [quantity, setQuantity] = useState(1);

    const [duration, setDuration] = useState(
        product.rentalDurations?.[0] || 3
    );

    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    const availableStock = Number(product.availableStock || 0);

    const rentalAmount =
        product.rentalPrice * duration * quantity;

    const depositAmount =
        product.securityDeposit * quantity;

    const totalAmount =
        rentalAmount + depositAmount;

    const fallbackImages = {
        Furniture:
            "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=700",

        Appliances:
            "https://images.unsplash.com/photo-1571175443880-49e1d25b2bc5?w=700",

        Electronics:
            "https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?w=700"
    };

    const handleAddToCart = async () => {

        setMessage("");
        setError("");

        if (!isAuthenticated) {
            onClose();
            onRequireLogin?.();
            return;
        }

        if (user?.role !== "customer") {
            setError("Only customers can add products to the cart.");
            return;
        }

        try {

            setLoading(true);

            const response = await API.post("/cart/add", {
                productId: product._id,
                quantity,
                rentalDuration: duration
            });

            setMessage(
                response.data.message ||
                "Product added to cart successfully!"
            );

        } catch (err) {

            setError(
                err.response?.data?.message ||
                "Unable to add product to cart."
            );

        } finally {

            setLoading(false);

        }
    };

    return (

        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 overflow-y-auto">

            <div className="bg-white w-full max-w-5xl rounded-2xl shadow-2xl my-8 overflow-hidden">

                {/* HEADER */}

                <div className="flex justify-between items-center p-5 border-b">

                    <div className="flex items-center gap-3">

                        <button
                            onClick={onClose}
                            className="flex items-center gap-2 px-3 py-2 rounded-lg border border-gray-300 hover:bg-gray-100 transition"
                        >
                            <ArrowLeft size={19} />

                            <span className="font-semibold text-sm">
                                Back to Products
                            </span>
                        </button>

                        <h2 className="hidden sm:block text-xl font-bold">
                            Product Details
                        </h2>

                    </div>

                    <button
                        onClick={onClose}
                        className="p-2 rounded-full hover:bg-gray-100"
                        aria-label="Close product details"
                    >
                        <X size={24} />
                    </button>

                </div>

                <div className="grid md:grid-cols-2 gap-8 p-6">

                    {/* PRODUCT IMAGE */}

                    <div>

                        <img
                            src={
                                product.image ||
                                fallbackImages[product.category] ||
                                fallbackImages.Furniture
                            }
                            alt={product.name}
                            className="w-full h-80 object-cover rounded-2xl"
                        />

                        <div className="mt-5 flex items-center gap-3 text-green-700 bg-green-50 p-4 rounded-xl">

                            <Package size={22} />

                            <span className="font-semibold">
                                {availableStock} units available
                            </span>

                        </div>

                    </div>

                    {/* PRODUCT INFORMATION */}

                    <div>

                        <p className="text-sm uppercase font-semibold text-blue-700">
                            {product.category} / {product.subCategory}
                        </p>

                        <h1 className="text-3xl font-bold text-gray-900 mt-3">
                            {product.name}
                        </h1>

                        <p className="text-gray-500 mt-2">
                            Brand: {product.brand || "Not specified"}
                        </p>

                        <p className="text-gray-600 leading-relaxed mt-5">
                            {product.description ||
                                "Quality product available for rent through RentEase."}
                        </p>

                        {/* PRICE */}

                        <div className="border-t border-b py-5 my-6">

                            <div className="flex items-center justify-between">

                                <span className="text-gray-600">
                                    Monthly Rental Price
                                </span>

                                <span className="text-2xl font-bold text-blue-700">
                                    ₹{product.rentalPrice}/month
                                </span>

                            </div>

                            <div className="flex justify-between mt-4">

                                <span className="text-gray-600">
                                    Security Deposit
                                </span>

                                <span className="font-semibold">
                                    ₹{product.securityDeposit}
                                </span>

                            </div>

                        </div>

                        {/* RENTAL DURATION */}

                        <label className="font-semibold flex items-center gap-2 mb-3">

                            <CalendarDays size={19} />

                            Select Rental Duration

                        </label>

                        <div className="flex gap-3 flex-wrap">

                            {product.rentalDurations?.map((months) => (

                                <button
                                    key={months}
                                    onClick={() => setDuration(months)}
                                    className={`px-6 py-3 rounded-xl border font-semibold ${
                                        duration === months
                                            ? "bg-blue-700 text-white border-blue-700"
                                            : "bg-white text-gray-700 border-gray-300 hover:bg-gray-50"
                                    }`}
                                >
                                    {months} Months
                                </button>

                            ))}

                        </div>

                        {/* QUANTITY */}

                        <div className="mt-6">

                            <label className="font-semibold block mb-3">
                                Select Quantity
                            </label>

                            <div className="flex items-center gap-4">

                                <button
                                    onClick={() =>
                                        setQuantity((prev) =>
                                            Math.max(1, prev - 1)
                                        )
                                    }
                                    disabled={quantity <= 1}
                                    className="p-2 border rounded-lg disabled:opacity-40"
                                >
                                    <Minus size={18} />
                                </button>

                                <span className="text-xl font-bold">
                                    {quantity}
                                </span>

                                <button
                                    onClick={() =>
                                        setQuantity((prev) =>
                                            Math.min(
                                                availableStock,
                                                prev + 1
                                            )
                                        )
                                    }
                                    disabled={quantity >= availableStock}
                                    className="p-2 border rounded-lg disabled:opacity-40"
                                >
                                    <Plus size={18} />
                                </button>

                            </div>

                        </div>

                        {/* PRICE SUMMARY */}

                        <div className="bg-slate-50 rounded-xl p-5 mt-6">

                            <h3 className="font-bold mb-4">
                                Rental Summary
                            </h3>

                            <div className="flex justify-between text-sm mb-3">

                                <span>Rental Amount</span>

                                <span>₹{rentalAmount}</span>

                            </div>

                            <div className="flex justify-between text-sm mb-3">

                                <span>Security Deposit</span>

                                <span>₹{depositAmount}</span>

                            </div>

                            <div className="border-t pt-3 flex justify-between font-bold text-lg">

                                <span>Total Payable</span>

                                <span className="text-blue-700">
                                    ₹{totalAmount}
                                </span>

                            </div>

                        </div>

                        {/* MESSAGES */}

                        {message && (

                            <p className="mt-4 p-3 rounded-lg bg-green-100 text-green-700 text-sm">
                                {message}
                            </p>

                        )}

                        {error && (

                            <p className="mt-4 p-3 rounded-lg bg-red-100 text-red-700 text-sm">
                                {error}
                            </p>

                        )}

                        {/* ADD TO CART */}

                        <button
                            onClick={handleAddToCart}
                            disabled={
                                loading ||
                                availableStock <= 0 ||
                                (isAuthenticated && user?.role !== "customer")
                            }
                            className="w-full mt-5 bg-blue-700 text-white py-4 rounded-xl font-bold flex items-center justify-center gap-3 hover:bg-blue-800 disabled:opacity-50"
                        >

                            <ShoppingCart size={21} />

                            {loading
                                ? "Adding..."
                                : availableStock <= 0
                                    ? "Out of Stock"
                                    : "Add to Cart"}

                        </button>

                        <p className="text-xs text-gray-500 mt-4 flex items-center gap-2">

                            <ShieldCheck size={16} />

                            Secure rental experience with RentEase.

                        </p>

                    </div>

                </div>

            </div>

        </div>

    );

};

export default ProductDetails;