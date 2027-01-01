import { useEffect, useState } from "react";

import {
    ShoppingCart,
    ArrowLeft,
    Trash2,
    Plus,
    Minus,
    RefreshCw,
    Package,
    ShieldCheck,
    IndianRupee
} from "lucide-react";

import API from "../services/api";

const Cart = ({ onClose, onCheckout }) => {

    const [cart, setCart] = useState(null);
    const [loading, setLoading] = useState(true);
    const [updating, setUpdating] = useState("");
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    // FETCH CART
    const fetchCart = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await API.get("/cart");

            setCart(response.data.cart || null);

        } catch (err) {
            console.error("Cart Error:", err);

            setError(
                err.response?.data?.message ||
                "Unable to load your shopping cart."
            );

        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCart();
    }, []);

    const items = cart?.items || [];

    // CALCULATE TOTALS
    const calculateRentalAmount = (item) => {
        const product = item.product;

        if (!product) return 0;

        return (
            product.rentalPrice *
            item.rentalDuration *
            item.quantity
        );
    };

    const calculateDeposit = (item) => {
        const product = item.product;

        if (!product) return 0;

        return product.securityDeposit * item.quantity;
    };

    const rentalTotal = items.reduce(
        (total, item) => total + calculateRentalAmount(item),
        0
    );

    const depositTotal = items.reduce(
        (total, item) => total + calculateDeposit(item),
        0
    );

    const grandTotal = rentalTotal + depositTotal;

    // UPDATE CART ITEM
    const updateItem = async (item, changes) => {
        try {
            setUpdating(item._id);
            setError("");
            setMessage("");

            await API.put(
                `/cart/update/${item._id}`,
                {
                    quantity: changes.quantity ?? item.quantity,
                    rentalDuration:
                        changes.rentalDuration ?? item.rentalDuration
                }
            );

            await fetchCart();

            setMessage("Cart updated successfully.");

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to update cart item."
            );

        } finally {
            setUpdating("");
        }
    };

    // REMOVE ITEM
    const removeItem = async (itemId) => {
        try {
            setUpdating(itemId);
            setError("");
            setMessage("");

            const response = await API.delete(
                `/cart/remove/${itemId}`
            );

            setCart(response.data.cart || null);

            setMessage("Product removed from cart.");

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to remove product."
            );

        } finally {
            setUpdating("");
        }
    };

    // CLEAR CART
    const clearCart = async () => {
        if (!window.confirm("Are you sure you want to clear your cart?")) {
            return;
        }

        try {
            setLoading(true);
            setError("");
            setMessage("");

            const response = await API.delete("/cart/clear");

            setCart(response.data.cart || null);

            setMessage("Your cart has been cleared.");

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to clear cart."
            );

        } finally {
            setLoading(false);
        }
    };

    const formatPrice = (amount) => {
        return Number(amount || 0).toLocaleString("en-IN");
    };

    return (
        <div className="min-h-screen bg-slate-50">

            {/* HEADER */}

            <header className="bg-white border-b shadow-sm">

                <div className="max-w-7xl mx-auto px-6 py-5 flex justify-between items-center">

                    <div>
                        <h1 className="text-2xl font-bold text-blue-700 flex items-center gap-2">
                            <ShoppingCart />
                            My Shopping Cart
                        </h1>

                        <p className="text-sm text-gray-500 mt-1">
                            Review your selected rental products.
                        </p>
                    </div>

                    <button
                        onClick={onClose}
                        className="flex items-center gap-2 text-blue-700 font-semibold hover:text-blue-900"
                    >
                        <ArrowLeft size={18} />
                        Continue Shopping
                    </button>

                </div>

            </header>

            <main className="max-w-7xl mx-auto px-6 py-10">

                {error && (
                    <div className="bg-red-100 text-red-700 p-4 rounded-xl mb-6">
                        {error}
                    </div>
                )}

                {message && (
                    <div className="bg-green-100 text-green-700 p-4 rounded-xl mb-6">
                        {message}
                    </div>
                )}

                {loading ? (

                    <div className="text-center py-24">

                        <RefreshCw
                            className="animate-spin mx-auto text-blue-700"
                            size={35}
                        />

                        <p className="mt-4 text-gray-500">
                            Loading your cart...
                        </p>

                    </div>

                ) : items.length === 0 ? (

                    /* EMPTY CART */

                    <div className="bg-white rounded-2xl shadow-sm p-12 text-center">

                        <ShoppingCart
                            size={65}
                            className="mx-auto text-gray-300"
                        />

                        <h2 className="text-2xl font-bold mt-5">
                            Your Cart is Empty
                        </h2>

                        <p className="text-gray-500 mt-3">
                            Explore our collection and add products to your cart.
                        </p>

                        <button
                            onClick={onClose}
                            className="mt-7 bg-blue-700 text-white px-7 py-3 rounded-xl font-semibold hover:bg-blue-800"
                        >
                            Explore Products
                        </button>

                    </div>

                ) : (

                    <div className="grid lg:grid-cols-3 gap-8">

                        {/* CART ITEMS */}

                        <div className="lg:col-span-2 space-y-5">

                            <div className="flex justify-between items-center">

                                <h2 className="text-xl font-bold">
                                    Cart Items ({items.length})
                                </h2>

                                <button
                                    onClick={clearCart}
                                    className="text-red-600 text-sm font-semibold flex items-center gap-2 hover:text-red-800"
                                >
                                    <Trash2 size={17} />
                                    Clear Cart
                                </button>

                            </div>

                            {items.map((item) => {

                                const product = item.product;

                                if (!product) return null;

                                return (

                                    <div
                                        key={item._id}
                                        className="bg-white rounded-2xl border shadow-sm p-5"
                                    >

                                        <div className="flex flex-col sm:flex-row gap-5">

                                            {/* PRODUCT IMAGE */}

                                            <img
                                                src={
                                                    product.image ||
                                                    "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=500"
                                                }
                                                alt={product.name}
                                                className="w-full sm:w-40 h-40 object-cover rounded-xl"
                                            />

                                            <div className="flex-1">

                                                <div className="flex justify-between gap-3">

                                                    <div>

                                                        <p className="text-xs uppercase text-blue-700 font-semibold">
                                                            {product.category}
                                                        </p>

                                                        <h3 className="text-lg font-bold mt-1">
                                                            {product.name}
                                                        </h3>

                                                        <p className="text-sm text-gray-500 mt-1">
                                                            Brand: {product.brand || "Not specified"}
                                                        </p>

                                                    </div>

                                                    <button
                                                        onClick={() => removeItem(item._id)}
                                                        disabled={updating === item._id}
                                                        className="text-red-500 hover:text-red-700 h-fit"
                                                        title="Remove product"
                                                    >
                                                        <Trash2 size={20} />
                                                    </button>

                                                </div>

                                                <p className="text-blue-700 font-bold mt-3">
                                                    ₹{formatPrice(product.rentalPrice)} / month
                                                </p>

                                                {/* DURATION */}

                                                <div className="mt-4">

                                                    <label className="text-sm font-semibold">
                                                        Rental Duration
                                                    </label>

                                                    <select
                                                        value={item.rentalDuration}
                                                        onChange={(e) =>
                                                            updateItem(item, {
                                                                rentalDuration: Number(e.target.value)
                                                            })
                                                        }
                                                        disabled={updating === item._id}
                                                        className="block mt-2 border rounded-lg px-3 py-2"
                                                    >

                                                        {product.rentalDurations?.map((months) => (

                                                            <option
                                                                key={months}
                                                                value={months}
                                                            >
                                                                {months} Months
                                                            </option>

                                                        ))}

                                                    </select>

                                                </div>

                                                {/* QUANTITY */}

                                                <div className="flex items-center gap-3 mt-4">

                                                    <span className="text-sm font-semibold">
                                                        Quantity:
                                                    </span>

                                                    <button
                                                        onClick={() =>
                                                            updateItem(item, {
                                                                quantity: item.quantity - 1
                                                            })
                                                        }
                                                        disabled={
                                                            item.quantity <= 1 ||
                                                            updating === item._id
                                                        }
                                                        className="border rounded-lg p-2 disabled:opacity-40"
                                                    >
                                                        <Minus size={15} />
                                                    </button>

                                                    <span className="font-bold">
                                                        {item.quantity}
                                                    </span>

                                                    <button
                                                        onClick={() =>
                                                            updateItem(item, {
                                                                quantity: item.quantity + 1
                                                            })
                                                        }
                                                        disabled={
                                                            updating === item._id ||
                                                            item.quantity >= product.availableStock
                                                        }
                                                        className="border rounded-lg p-2 disabled:opacity-40"
                                                    >
                                                        <Plus size={15} />
                                                    </button>

                                                </div>

                                                <div className="border-t mt-4 pt-4 space-y-2">

                                                    <div className="flex justify-between text-sm">
                                                        <span className="text-gray-500">
                                                            Rental Amount
                                                        </span>

                                                        <span className="font-semibold">
                                                            ₹{formatPrice(calculateRentalAmount(item))}
                                                        </span>
                                                    </div>

                                                    <div className="flex justify-between text-sm">
                                                        <span className="text-gray-500">
                                                            Security Deposit
                                                        </span>

                                                        <span className="font-semibold">
                                                            ₹{formatPrice(calculateDeposit(item))}
                                                        </span>
                                                    </div>

                                                </div>

                                            </div>

                                        </div>

                                    </div>

                                );

                            })}

                        </div>

                        {/* ORDER SUMMARY */}

                        <aside className="bg-white rounded-2xl shadow-sm border p-6 h-fit">

                            <h2 className="text-xl font-bold mb-6">
                                Order Summary
                            </h2>

                            <div className="space-y-4">

                                <div className="flex justify-between text-gray-600">
                                    <span>Products</span>
                                    <span>{items.length}</span>
                                </div>

                                <div className="flex justify-between text-gray-600">
                                    <span>Total Rental Amount</span>
                                    <span>₹{formatPrice(rentalTotal)}</span>
                                </div>

                                <div className="flex justify-between text-gray-600">
                                    <span>Total Security Deposit</span>
                                    <span>₹{formatPrice(depositTotal)}</span>
                                </div>

                                <div className="border-t pt-5 flex justify-between text-lg font-bold">
                                    <span>Total Payable</span>

                                    <span className="text-blue-700 flex items-center">
                                        <IndianRupee size={17} />
                                        {formatPrice(grandTotal)}
                                    </span>
                                </div>

                            </div>

                            <button
                                onClick={onCheckout}
                                className="w-full mt-7 bg-blue-700 text-white py-4 rounded-xl font-bold hover:bg-blue-800"
                            >
                                Proceed to Checkout
                            </button>

                            <p className="text-xs text-gray-500 mt-5 flex items-center gap-2">
                                <ShieldCheck size={17} />
                                Secure rental experience with RentEase.
                            </p>

                            <div className="bg-blue-50 rounded-xl p-4 mt-5 text-sm text-blue-800">
                                <Package size={20} className="mb-2" />

                                Your security deposit is included in the total payable amount.
                            </div>

                        </aside>

                    </div>

                )}

                <div className="text-center mt-8">

                    <button
                        onClick={fetchCart}
                        className="inline-flex items-center gap-2 text-blue-700 font-semibold"
                    >
                        <RefreshCw size={17} />
                        Refresh Cart
                    </button>

                </div>

            </main>

        </div>
    );
};

export default Cart;