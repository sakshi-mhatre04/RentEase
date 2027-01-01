import { useState } from "react";
import {
    X,
    Eye,
    EyeOff,
    Mail,
    Lock,
    User,
    Phone,
    MapPin,
    LoaderCircle,
    AlertCircle
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

const AuthModal = ({ onClose }) => {

    const { login, register } = useAuth();

    const [isLogin, setIsLogin] = useState(true);
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const [formData, setFormData] = useState({
        name: "",
        email: "",
        phone: "",
        password: "",
        address: ""
    });

    const handleChange = (e) => {

        const { name, value } = e.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value
        }));

        setError("");
    };

    const handleSubmit = async (e) => {

        e.preventDefault();

        setError("");

        const email = formData.email.trim().toLowerCase();
        const password = formData.password;

        if (!email || !password) {
            setError("Please enter your email and password.");
            return;
        }

        if (!isLogin) {

            if (!formData.name.trim()) {
                setError("Please enter your full name.");
                return;
            }

            if (!/^\d{10}$/.test(formData.phone.trim())) {
                setError("Please enter a valid 10-digit phone number.");
                return;
            }

            if (password.length < 6) {
                setError("Password must contain at least 6 characters.");
                return;
            }
        }

        try {

            setLoading(true);

            if (isLogin) {

                await login({
                    email,
                    password
                });

            } else {

                await register({
                    name: formData.name.trim(),
                    email,
                    phone: formData.phone.trim(),
                    password,
                    address: formData.address.trim()
                });

            }

            onClose();

        } catch (err) {

            console.error(
                "Authentication Error:",
                err.response?.data || err.message
            );

            setError(
                err.response?.data?.message ||
                err.message ||
                "Authentication failed. Please try again."
            );

        } finally {

            setLoading(false);

        }
    };

    const switchMode = () => {

        setIsLogin((previous) => !previous);

        setError("");

        setShowPassword(false);

    };

    return (

        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
            onClick={onClose}
        >

            <div
                className="relative w-full max-w-md max-h-[90vh] overflow-y-auto rounded-2xl bg-white p-7 shadow-2xl"
                onClick={(e) => e.stopPropagation()}
            >

                {/* CLOSE BUTTON */}

                <button
                    type="button"
                    onClick={onClose}
                    className="absolute right-5 top-5 rounded-full p-2 text-gray-500 hover:bg-gray-100 hover:text-black"
                    aria-label="Close authentication modal"
                >
                    <X size={22} />
                </button>

                {/* HEADER */}

                <div className="mb-7">

                    <h2 className="mb-2 text-2xl font-bold text-gray-900">

                        {isLogin
                            ? "Welcome Back!"
                            : "Create Your Account"}

                    </h2>

                    <p className="text-sm text-gray-500">

                        {isLogin
                            ? "Login to continue with RentEase."
                            : "Join RentEase and start renting today."}

                    </p>

                </div>

                {/* ERROR MESSAGE */}

                {error && (

                    <div className="mb-5 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">

                        <AlertCircle
                            size={19}
                            className="mt-0.5 shrink-0"
                        />

                        <p>{error}</p>

                    </div>

                )}

                {/* FORM */}

                <form
                    onSubmit={handleSubmit}
                    className="space-y-4"
                >

                    {/* NAME */}

                    {!isLogin && (

                        <div>

                            <label className="mb-2 block text-sm font-semibold text-gray-700">
                                Full Name
                            </label>

                            <div className="relative">

                                <User
                                    size={19}
                                    className="absolute left-3 top-3.5 text-gray-400"
                                />

                                <input
                                    type="text"
                                    name="name"
                                    placeholder="Enter your full name"
                                    value={formData.name}
                                    onChange={handleChange}
                                    required
                                    autoComplete="name"
                                    className="w-full rounded-lg border border-gray-300 py-3 pl-11 pr-4 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                                />

                            </div>

                        </div>

                    )}

                    {/* PHONE */}

                    {!isLogin && (

                        <div>

                            <label className="mb-2 block text-sm font-semibold text-gray-700">
                                Phone Number
                            </label>

                            <div className="relative">

                                <Phone
                                    size={19}
                                    className="absolute left-3 top-3.5 text-gray-400"
                                />

                                <input
                                    type="tel"
                                    name="phone"
                                    placeholder="10-digit phone number"
                                    value={formData.phone}
                                    onChange={handleChange}
                                    maxLength={10}
                                    required
                                    autoComplete="tel"
                                    className="w-full rounded-lg border border-gray-300 py-3 pl-11 pr-4 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                                />

                            </div>

                        </div>

                    )}

                    {/* ADDRESS */}

                    {!isLogin && (

                        <div>

                            <label className="mb-2 block text-sm font-semibold text-gray-700">
                                Delivery Address
                            </label>

                            <div className="relative">

                                <MapPin
                                    size={19}
                                    className="absolute left-3 top-3.5 text-gray-400"
                                />

                                <textarea
                                    name="address"
                                    placeholder="Enter your address"
                                    value={formData.address}
                                    onChange={handleChange}
                                    required
                                    rows="2"
                                    className="w-full rounded-lg border border-gray-300 py-3 pl-11 pr-4 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                                />

                            </div>

                        </div>

                    )}

                    {/* EMAIL */}

                    <div>

                        <label className="mb-2 block text-sm font-semibold text-gray-700">
                            Email Address
                        </label>

                        <div className="relative">

                            <Mail
                                size={19}
                                className="absolute left-3 top-3.5 text-gray-400"
                            />

                            <input
                                type="email"
                                name="email"
                                placeholder="Enter your email"
                                value={formData.email}
                                onChange={handleChange}
                                required
                                autoComplete="email"
                                className="w-full rounded-lg border border-gray-300 py-3 pl-11 pr-4 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                            />

                        </div>

                    </div>

                    {/* PASSWORD */}

                    <div>

                        <label className="mb-2 block text-sm font-semibold text-gray-700">
                            Password
                        </label>

                        <div className="relative">

                            <Lock
                                size={19}
                                className="absolute left-3 top-3.5 text-gray-400"
                            />

                            <input
                                type={showPassword ? "text" : "password"}
                                name="password"
                                placeholder="Enter your password"
                                value={formData.password}
                                onChange={handleChange}
                                required
                                autoComplete={
                                    isLogin
                                        ? "current-password"
                                        : "new-password"
                                }
                                className="w-full rounded-lg border border-gray-300 py-3 pl-11 pr-12 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                            />

                            <button
                                type="button"
                                onClick={() => setShowPassword((previous) => !previous)}
                                className="absolute right-3 top-3.5 text-gray-500 hover:text-gray-800"
                                aria-label={showPassword ? "Hide password" : "Show password"}
                            >

                                {showPassword
                                    ? <EyeOff size={20} />
                                    : <Eye size={20} />
                                }

                            </button>

                        </div>

                    </div>

                    {/* SUBMIT BUTTON */}

                    <button
                        type="submit"
                        disabled={loading}
                        className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                    >

                        {loading ? (

                            <>
                                <LoaderCircle
                                    size={20}
                                    className="animate-spin"
                                />

                                Please wait...

                            </>

                        ) : (

                            isLogin
                                ? "Login"
                                : "Create Account"

                        )}

                    </button>

                </form>

                {/* SWITCH LOGIN / REGISTER */}

                <p className="mt-6 text-center text-sm text-gray-600">

                    {isLogin
                        ? "Don't have an account?"
                        : "Already have an account?"}

                    <button
                        type="button"
                        onClick={switchMode}
                        className="ml-2 font-semibold text-blue-600 hover:underline"
                    >

                        {isLogin ? "Register" : "Login"}

                    </button>

                </p>

                {/* FOOTER */}

                <p className="mt-5 text-center text-xs text-gray-400">
                    © 2026 RentEase. All rights reserved.
                </p>

            </div>

        </div>

    );
};

export default AuthModal;