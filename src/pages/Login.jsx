import { useNavigate } from "react-router-dom";
import { useState } from "react";
import { useAuth } from "../context/AuthContext";

const Login = () => {
    const navigate = useNavigate();
    const { login } = useAuth();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleLogin = async (e) => {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            if (!email || !password) {
                setError("Please fill in all fields");
                setLoading(false);
                return;
            }

            // Authenticate user with real backend
            const user = await login(email, password);

            // Navigate based on user role from backend
            const roleRoutes = {
                employee: "/employee",
                manager: "/manager",
                admin: "/admin",
            };

            const route = roleRoutes[user.role] || "/employee";
            navigate(route);
        } catch (err) {
            setError(err.response?.data?.error || "Login failed. Please try again.");
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-[radial-gradient(circle_at_top_left,_rgba(255,255,255,0.16),_transparent_22%),linear-gradient(135deg,_#175cd3_0%,_#0f4fbe_52%,_#071f4a_100%)] px-4 py-10">
            <div className="w-full max-w-md rounded-[28px] border border-white/20 bg-white/96 p-8 shadow-2xl backdrop-blur">

                {/* Title */}
                <h2 className="text-3xl font-bold mb-2 text-center text-primary">
                    PMS Login
                </h2>
                <p className="text-center text-gray-500 mb-6">
                    Performance Management System
                </p>

                {/* Error Message */}
                {error && (
                    <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded">
                        {error}
                    </div>
                )}

                {/* Form */}
                <form onSubmit={handleLogin} className="space-y-4">
                    {/* Email */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Email
                        </label>
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="Enter your email"
                            className="w-full rounded-2xl border border-border px-4 py-3 text-copy shadow-sm outline-none transition focus:border-primary focus:ring-4 focus:ring-primary-soft"
                            disabled={loading}
                        />
                    </div>

                    {/* Password */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Password
                        </label>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="Enter your password"
                            className="w-full rounded-2xl border border-border px-4 py-3 text-copy shadow-sm outline-none transition focus:border-primary focus:ring-4 focus:ring-primary-soft"
                            disabled={loading}
                        />
                    </div>

                    {/* Submit Button */}
                    <button
                        type="submit"
                        disabled={loading}
                        className="primary-button w-full rounded-2xl py-3 font-semibold shadow-lg transition disabled:bg-gray-400 disabled:cursor-not-allowed"
                    >
                        {loading ? "Logging in..." : "Login"}
                    </button>
                </form>

                {/* Demo Credentials */}
                <div className="mt-6 rounded-2xl border border-blue-200 bg-blue-50 p-4">
                    <p className="text-xs font-semibold text-blue-900 mb-2">Demo Credentials:</p>
                    <div className="text-xs text-blue-800 space-y-1">
                        <p>• Employee: <span className="font-mono">emp@company.com</span></p>
                        <p>• Manager: <span className="font-mono">manager@company.com</span></p>
                        <p>• Admin: <span className="font-mono">admin@company.com</span></p>
                        <p>• Password: <span className="font-mono">any password</span></p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Login;
