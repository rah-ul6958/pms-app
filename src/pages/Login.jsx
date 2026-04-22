import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";

const Login = () => {
    const navigate = useNavigate();
    const { login, error: authError } = useAuth();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const [serverConnected, setServerConnected] = useState(null);

    // Check server connectivity on mount
    useEffect(() => {
        const checkServer = async () => {
            try {
                const response = await fetch('http://localhost:5002/api/auth/verify', {
                    method: 'GET',
                    headers: { 'Authorization': 'Bearer test' }
                });
                // Even if it returns 401, the server is running
                setServerConnected(true);
                console.log("✅ Backend server is reachable");
            } catch (err) {
                setServerConnected(false);
                console.error("❌ Backend server is not reachable at http://localhost:5002");
                console.error("Make sure to run: npm run backend (in backend folder)");
            }
        };
        checkServer();
    }, []);

    const handleLogin = async (e) => {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            // Client-side validation
            if (!email || !email.trim()) {
                setError("Email is required");
                setLoading(false);
                return;
            }

            if (!password) {
                setError("Password is required");
                setLoading(false);
                return;
            }

            // Check if email format is valid
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(email)) {
                setError("Please enter a valid email address");
                setLoading(false);
                return;
            }

            if (!serverConnected) {
                setError("Unable to connect to backend server. Please ensure the backend is running on port 5002.");
                setLoading(false);
                return;
            }

            console.log('🔐 Starting login process...');

            // Authenticate user with backend
            const user = await login(email, password);

            // Navigate based on user role
            const roleRoutes = {
                employee: "/employee",
                manager: "/manager",
                admin: "/admin",
            };

            const route = roleRoutes[user.role] || "/employee";
            console.log(`✅ Login successful! Redirecting to ${route}`);
            navigate(route);
        } catch (err) {
            let displayError = error || authError || "Login failed. Please try again.";

            if (err.response?.status === 401) {
                displayError = "Invalid email or password. Please check your credentials.";
            } else if (err.response?.status === 400) {
                displayError = err.response.data?.error || "Invalid email or password format.";
            } else if (err.response?.status === 500) {
                displayError = "Server error. Please try again later.";
            } else if (err.code === 'ERR_NETWORK') {
                displayError = "Network error. Make sure the backend server is running (npm run backend).";
            } else if (err.message) {
                displayError = err.message;
            }

            setError(displayError);
            console.error("❌ Login failed:", displayError);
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

                {/* Server Status Warning */}
                {serverConnected === false && (
                    <div className="mb-4 p-3 bg-yellow-100 border border-yellow-400 text-yellow-700 rounded text-sm">
                        ⚠️ Backend server not responding. Make sure to run <code className="font-mono">npm run backend</code> in the backend folder.
                    </div>
                )}

                {/* Error Message */}
                {(error || authError) && (
                    <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded text-sm">
                        {error || authError}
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
                            onChange={(e) => {
                                setEmail(e.target.value);
                                setError(""); // Clear error on input change
                            }}
                            placeholder="Enter your email"
                            className="w-full rounded-2xl border border-border px-4 py-3 text-copy shadow-sm outline-none transition focus:border-primary focus:ring-4 focus:ring-primary-soft"
                            disabled={loading}
                            autoComplete="email"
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
                            onChange={(e) => {
                                setPassword(e.target.value);
                                setError(""); // Clear error on input change
                            }}
                            placeholder="Enter your password"
                            className="w-full rounded-2xl border border-border px-4 py-3 text-copy shadow-sm outline-none transition focus:border-primary focus:ring-4 focus:ring-primary-soft"
                            disabled={loading}
                            autoComplete="current-password"
                        />
                    </div>

                    {/* Submit Button */}
                    <button
                        type="submit"
                        disabled={loading || serverConnected === false}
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
