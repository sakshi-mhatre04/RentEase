import { useEffect, useState } from "react";
import {
    ArrowLeft,
    CalendarDays,
    MapPin,
    CreditCard,
    Package,
    ShieldCheck,
    RefreshCw
} from "lucide-react";

import API from "../services/api";
import { useAuth } from "../context/AuthContext";

const Checkout = ({ onClose, onBookingSuccess }) => {
    const { user } = useAuth();

    const [address, setAddress] = useState(user?.address || "");
    const [deliveryDate, setDeliveryDate] = useState("");
    const [paymentMethod, setPaymentMethod] = useState("Cash on Delivery");

    const [cart, setCart] = useState(null);
    const [loading, setLoading] = useState(true);
    const [booking, setBooking] = useState(false);
    const [error, setError] = useState("");

    const today = new Date();
    const minimumDate = new Date(
        today.getTime() - today.getTimezoneOffset() * 60000
    ).toISOString().split("T")[0];

    useEffect(() => {
        const fetchCart = async () => {
            try {
                const response = await API.get("/cart");
                setCart(response.data.cart || null);
            } catch (err) {
                setError(
                    err.response?.data?.message ||
                    "Unable to load cart."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchCart();
    }, []);

    const items = cart?.items || [];

    const rentalTotal = items.reduce((total, item) => {
        const product = item.product;
        if (!product) return total;

        return total +
            product.rentalPrice *
            item.rentalDuration *
            item.quantity;
    }, 0);

    const depositTotal = items.reduce((total, item) => {
        const product = item.product;
        if (!product) return total;

        return total +
            product.securityDeposit * item.quantity;
    }, 0);

    const grandTotal = rentalTotal + depositTotal;

    const handleBooking = async (e) => {
        e.preventDefault();

        setError("");

        if (!address.trim()) {
            setError("Please enter your delivery address.");
            return;
        }

        if (!deliveryDate) {
            setError("Please select a delivery date.");
            return;
        }

        if (items.length === 0) {
            setError("Your cart is empty.");
            return;
        }

        try {
            setBooking(true);

            const response = await API.post("/rentals/create", {
                deliveryAddress: address.trim(),
                deliveryDate,
                paymentMethod
            });

            if (onBookingSuccess) {
                onBookingSuccess(response.data.rental);
            }

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to create rental booking."
            );
        } finally {
            setBooking(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <RefreshCw className="animate-spin text-blue-700" size={35} />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-50">

            <header className="bg-white border-b shadow-sm">
                <div className="max-w-7xl mx-auto px-6 py-5 flex justify-between items-center">
                    <div>
                        <h1 className="text-2xl font-bold text-blue-700">
                            Checkout
                        </h1>
                        <p className="text-sm text-gray-500 mt-1">
                            Complete your rental booking.
                        </p>
                    </div>

                    <button
                        onClick={onClose}
                        className="flex items-center gap-2 text-blue-700 font-semibold"
                    >
                        <ArrowLeft size={18} />
                        Back to Cart
                    </button>
                </div>
            </header>

            <main className="max-w-7xl mx-auto px-6 py-10">

                {error && (
                    <div className="bg-red-100 text-red-700 p-4 rounded-xl mb-6">
                        {error}
                    </div>
                )}

                <form onSubmit={handleBooking}>
                    <div className="grid lg:grid-cols-3 gap-8">

                        <div className="lg:col-span-2 space-y-6">

                            <section className="bg-white rounded-2xl border p-7">
                                <h2 className="text-xl font-bold mb-6 flex gap-2 items-center">
                                    <MapPin className="text-blue-700" />
                                    Delivery Information
                                </h2>

                                <label className="block font-semibold mb-2">
                                    Full Delivery Address
                                </label>

                                <textarea
                                    value={address}
                                    onChange={(e) => setAddress(e.target.value)}
                                    rows="4"
                                    required
                                    placeholder="Enter your complete delivery address"
                                    className="w-full border rounded-xl p-4 focus:ring-2 focus:ring-blue-500 outline-none"
                                />

                                <label className="block font-semibold mt-6 mb-2">
                                    Preferred Delivery Date
                                </label>

                                <div className="relative">
                                    <CalendarDays
                                        className="absolute left-4 top-4 text-gray-400"
                                        size={20}
                                    />

                                    <input
                                        type="date"
                                        min={minimumDate}
                                        value={deliveryDate}
                                        onChange={(e) => setDeliveryDate(e.target.value)}
                                        required
                                        className="w-full border rounded-xl p-4 pl-12"
                                    />
                                </div>
                            </section>

                            <section className="bg-white rounded-2xl border p-7">
                                <h2 className="text-xl font-bold mb-6 flex gap-2 items-center">
                                    <CreditCard className="text-blue-700" />
                                    Payment Method
                                </h2>

                                <div className="space-y-4">

                                    {[
                                        {
                                            value: "Cash on Delivery",
                                            label: "Cash on Delivery",
                                            description: "Pay when your rental is delivered."
                                        },
                                        {
                                            value: "Online",
                                            label: "Online Payment",
                                            description: "Online payment integration is not enabled yet."
                                        }
                                    ].map((method) => (
                                        <label
                                            key={method.value}
                                            className={`block border rounded-xl p-5 cursor-pointer ${
                                                paymentMethod === method.value
                                                    ? "border-blue-700 bg-blue-50"
                                                    : "border-gray-200"
                                            }`}
                                        >
                                            <div className="flex gap-3">
                                                <input
                                                    type="radio"
                                                    name="paymentMethod"
                                                    value={method.value}
                                                    checked={paymentMethod === method.value}
                                                    onChange={(e) => setPaymentMethod(e.target.value)}
                                                />

                                                <div>
                                                    <p className="font-semibold">
                                                        {method.label}
                                                    </p>
                                                    <p className="text-sm text-gray-500 mt-1">
                                                        {method.description}
                                                    </p>
                                                </div>
                                            </div>
                                        </label>
                                    ))}

                                </div>
                            </section>

                        </div>

                        <aside className="bg-white rounded-2xl border p-6 h-fit">

                            <h2 className="text-xl font-bold mb-6">
                                Booking Summary
                            </h2>

                            <div className="space-y-4">

                                <div className="flex justify-between text-gray-600">
                                    <span>Products</span>
                                    <span>{items.length}</span>
                                </div>

                                <div className="flex justify-between text-gray-600">
                                    <span>Rental Amount</span>
                                    <span>₹{rentalTotal.toLocaleString("en-IN")}</span>
                                </div>

                                <div className="flex justify-between text-gray-600">
                                    <span>Security Deposit</span>
                                    <span>₹{depositTotal.toLocaleString("en-IN")}</span>
                                </div>

                                <div className="border-t pt-5 flex justify-between text-lg font-bold">
                                    <span>Total Payable</span>
                                    <span className="text-blue-700">
                                        ₹{grandTotal.toLocaleString("en-IN")}
                                    </span>
                                </div>

                            </div>

                            <button
                                type="submit"
                                disabled={booking || items.length === 0}
                                className="w-full mt-7 bg-blue-700 text-white py-4 rounded-xl font-bold hover:bg-blue-800 disabled:opacity-50"
                            >
                                {booking
                                    ? "Processing Booking..."
                                    : "Confirm Rental Booking"}
                            </button>

                            <p className="text-xs text-gray-500 mt-5 flex gap-2">
                                <ShieldCheck size={17} />
                                Your booking will be validated by RentEase.
                            </p>

                        </aside>

                    </div>
                </form>
            </main>
        </div>
    );
};

export default Checkout;