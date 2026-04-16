import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { ConnectionStatusAlert } from "../components/RealtimeIndicators";
import { useState } from "react";

const MainLayout = ({ children }) => {
    const { user, logout, userStatus } = useAuth();
    const navigate = useNavigate();
    const [showUserMenu, setShowUserMenu] = useState(false);

    const handleLogout = () => {
        logout();
        navigate("/");
    };

    const navItems = user?.role === "employee" ? [
        { path: "/employee", label: "Dashboard" },
        { path: "/create-goal", label: "Create Goal" },
        { path: "/feedback", label: "Feedback" },
        { path: "/company-goals", label: "Company Goals" },
        { path: "/reviews", label: "Reviews" },
    ] : user?.role === "manager" ? [
        { path: "/manager", label: "Dashboard" },
        { path: "/create-goal", label: "Create Goal" },
        { path: "/goal-approval", label: "Goal Approvals" },
        { path: "/feedback", label: "Feedback" },
        { path: "/company-goals", label: "Company Goals" },
        { path: "/team", label: "Team" },
    ] : [
        { path: "/admin", label: "Dashboard" },
        { path: "/goal-approval", label: "Goal Approvals" },
        { path: "/probation", label: "Probation Track" },
        { path: "/automation", label: "Automation Rules" },
        { path: "/feedback", label: "Feedback" },
        { path: "/company-goals", label: "Company Goals" },
        { path: "/reports", label: "Reports" },
    ];

    return (
        <div className="flex h-screen bg-bg">
            <ConnectionStatusAlert />

            {/* Sidebar */}
            <div className="w-64 bg-white shadow-md p-5 flex flex-col">
                <h1 className="text-2xl font-bold text-primary mb-8">PMS</h1>

                <nav className="flex-1">
                    <ul className="space-y-2 text-gray-700">
                        {navItems.map((item) => (
                            <li key={item.path}>
                                <Link
                                    to={item.path}
                                    className="block px-3 py-2 rounded hover:bg-gray-100 hover:text-primary cursor-pointer transition"
                                >
                                    {item.label}
                                </Link>
                            </li>
                        ))}
                    </ul>
                </nav>

                {/* Logout Button */}
                <button
                    onClick={handleLogout}
                    className="w-full py-2 px-3 bg-red-500 text-white rounded hover:bg-red-600 transition text-sm"
                >
                    Logout
                </button>
            </div>

            {/* Main Content */}
            <div className="flex-1 p-6 flex flex-col overflow-auto">

                {/* Navbar */}
                <div className="flex justify-between items-center mb-6 bg-white p-4 rounded-lg shadow">
                    <div>
                        <h2 className="text-xl font-semibold text-gray-800">Welcome back! 👋</h2>
                        <p className="text-sm text-gray-500">{user?.department}</p>
                    </div>

                    {/* User Profile */}
                    <div className="relative">
                        <button
                            onClick={() => setShowUserMenu(!showUserMenu)}
                            className="flex items-center gap-3 px-4 py-2 rounded-lg hover:bg-gray-100 transition"
                        >
                            <img
                                src={user?.avatar}
                                alt={user?.name}
                                className="w-10 h-10 rounded-full"
                            />
                            <div className="text-left">
                                <p className="text-sm font-semibold">{user?.name}</p>
                                <p className="text-xs text-gray-500">{user?.role}</p>
                            </div>
                        </button>

                        {/* User Menu Dropdown */}
                        {showUserMenu && (
                            <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 z-10">
                                <div className="p-4 border-b">
                                    <p className="text-sm font-semibold">{user?.name}</p>
                                    <p className="text-xs text-gray-500">{user?.email}</p>
                                </div>
                                <div className="p-2">
                                    <button
                                        onClick={handleLogout}
                                        className="w-full text-left px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded transition"
                                    >
                                        Logout
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* Page Content */}
                <div className="flex-1 overflow-auto">
                    {children}
                </div>
            </div>
        </div>
    );
};

export default MainLayout;