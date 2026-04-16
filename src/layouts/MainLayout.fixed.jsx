import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { ConnectionStatusAlert } from "../components/RealtimeIndicators";

const MainLayout = ({ children }) => {
    const { user, logout, userStatus } = useAuth();
    const navigate = useNavigate();
    const [showUserMenu, setShowUserMenu] = useState(false);

    const handleLogout = async () => {
        await logout();
        navigate("/");
    };

    const navItems = user?.role === "employee" ? [
        { path: "/employee", label: "Dashboard" },
        { path: "/create-goal", label: "Create Goal" },
        { path: "/feedback", label: "Feedback" },
        { path: "/company-goals", label: "Company Goals" },
    ] : user?.role === "manager" ? [
        { path: "/manager", label: "Dashboard" },
        { path: "/create-goal", label: "Create Goal" },
        { path: "/goal-approval", label: "Goal Approvals" },
        { path: "/feedback", label: "Feedback" },
        { path: "/company-goals", label: "Company Goals" },
    ] : [
        { path: "/admin", label: "Dashboard" },
        { path: "/goal-approval", label: "Goal Approvals" },
        { path: "/probation", label: "Probation Track" },
        { path: "/automation", label: "Automation Rules" },
        { path: "/feedback", label: "Feedback" },
        { path: "/company-goals", label: "Company Goals" },
    ];

    const initials = user?.name
        ? user.name
            .split(" ")
            .slice(0, 2)
            .map((part) => part[0]?.toUpperCase())
            .join("")
        : "PM";

    const roleLabel = user?.role ? user.role[0].toUpperCase() + user.role.slice(1) : "User";
    const statusTone = userStatus === "online"
        ? "bg-green-500"
        : userStatus === "away"
            ? "bg-yellow-500"
            : "bg-gray-400";

    return (
        <div className="min-h-screen bg-bg text-copy">
            <ConnectionStatusAlert />
            <div className="mx-auto flex min-h-screen w-full max-w-[1600px] gap-6 p-4 md:p-6">
                <aside className="panel hidden w-72 shrink-0 rounded-[28px] p-6 lg:flex lg:flex-col">
                    <div className="mb-8">
                        <div className="inline-flex rounded-full bg-primary-soft px-3 py-1 text-xs font-semibold uppercase tracking-[0.24em] text-primary">
                            PMS Workspace
                        </div>
                        <h1 className="mt-4 text-3xl font-bold text-copy">Performance Hub</h1>
                        <p className="mt-2 text-sm text-copy-muted">
                            Goal tracking, approvals, feedback, and review workflows in one place.
                        </p>
                    </div>

                    <nav className="flex-1">
                        <ul className="space-y-2">
                            {navItems.map((item) => (
                                <li key={item.path}>
                                    <Link
                                        to={item.path}
                                        className="block rounded-2xl border border-transparent px-4 py-3 text-sm font-medium text-copy-muted transition hover:border-primary-soft hover:bg-primary-soft hover:text-primary"
                                    >
                                        {item.label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </nav>

                    <div className="mt-8 rounded-3xl bg-surface-muted p-4">
                        <div className="mb-3 flex items-center gap-3">
                            <span className={`h-3 w-3 rounded-full ${statusTone}`}></span>
                            <span className="text-sm font-medium capitalize text-copy">{userStatus}</span>
                        </div>
                        <button
                            onClick={handleLogout}
                            className="w-full rounded-2xl bg-red-500 px-4 py-3 text-sm font-semibold text-white transition hover:bg-red-600"
                        >
                            Logout
                        </button>
                    </div>
                </aside>

                <main className="flex min-w-0 flex-1 flex-col gap-6">
                    <div className="panel rounded-[28px] p-5 md:p-6">
                        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                            <div>
                                <p className="text-sm font-medium text-copy-muted">Signed in as {roleLabel}</p>
                                <h2 className="mt-1 text-2xl font-bold text-copy">Welcome back, {user?.name || "there"}</h2>
                                <p className="mt-2 text-sm text-copy-muted">{user?.department || "Performance Management System"}</p>
                            </div>

                            <div className="relative">
                                <button
                                    onClick={() => setShowUserMenu((currentValue) => !currentValue)}
                                    className="flex items-center gap-3 rounded-2xl border border-border bg-white px-4 py-3 transition hover:border-primary-soft hover:bg-primary-soft"
                                >
                                    <div className="flex h-11 w-11 items-center justify-center rounded-full bg-primary text-sm font-bold text-white">
                                        {initials}
                                    </div>
                                    <div className="text-left">
                                        <p className="text-sm font-semibold text-copy">{user?.name}</p>
                                        <p className="text-xs text-copy-muted">{user?.email}</p>
                                    </div>
                                </button>

                                {showUserMenu && (
                                    <div className="absolute right-0 z-10 mt-2 w-56 rounded-2xl border border-border bg-white p-3 shadow-xl">
                                        <div className="border-b border-border px-2 pb-3">
                                            <p className="text-sm font-semibold text-copy">{user?.name}</p>
                                            <p className="text-xs text-copy-muted">{user?.email}</p>
                                        </div>
                                        <button
                                            onClick={handleLogout}
                                            className="mt-3 w-full rounded-xl px-3 py-2 text-left text-sm font-medium text-red-600 transition hover:bg-red-50"
                                        >
                                            Logout
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    <div className="min-w-0">
                        {children}
                    </div>
                </main>
            </div>
        </div>
    );
};

export default MainLayout;
