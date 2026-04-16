import { createContext, useState, useContext, useEffect, useCallback } from "react";
import { authAPI } from "../services/api";
import websocketService from "../services/websocket";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [isSessionValid, setIsSessionValid] = useState(false);
    const [userStatus, setUserStatus] = useState('offline'); // online, offline, away
    const [lastActivity, setLastActivity] = useState(Date.now());
    const [activeSessions, setActiveSessions] = useState(1);

    const resetSession = useCallback(() => {
        localStorage.removeItem("authToken");
        localStorage.removeItem("tokenExpiry");
        sessionStorage.removeItem("pms_session");
        websocketService.disconnect();
        setUser(null);
        setIsSessionValid(false);
        setUserStatus('offline');
    }, []);

    const logout = useCallback(async () => {
        try {
            await authAPI.logout();
        } catch (err) {
            console.error("Logout error:", err);
        } finally {
            resetSession();
        }
    }, [resetSession]);

    // Auto-login from persistent session
    useEffect(() => {
        const initializeAuth = async () => {
            const token = localStorage.getItem("authToken");
            if (token) {
                try {
                    const response = await authAPI.verify();
                    const userData = response.data.user;

                    setUser(userData);
                    setIsSessionValid(true);
                    setUserStatus('online');

                    await websocketService.connect(userData.id, token).catch(() => {});

                    // Store session data
                    sessionStorage.setItem("pms_session", JSON.stringify({
                        userId: userData.id,
                        email: userData.email,
                        role: userData.role,
                        loginTime: new Date().toISOString(),
                    }));

                    console.log(`✅ Session restored for ${userData.email}`);
                } catch (err) {
                    console.error("Auth verification failed:", err);
                    resetSession();
                }
            }
            setLoading(false);
        };

        initializeAuth();

        // Set up activity tracking
        const activityHandler = () => {
            setLastActivity(Date.now());
            setUserStatus((currentStatus) => (
                currentStatus === 'away' ? 'online' : currentStatus
            ));
        };

        window.addEventListener('click', activityHandler);
        window.addEventListener('keydown', activityHandler);

        return () => {
            window.removeEventListener('click', activityHandler);
            window.removeEventListener('keydown', activityHandler);
        };
    }, [resetSession]);

    // Monitor session validity
    useEffect(() => {
        const sessionCheckInterval = setInterval(async () => {
            if (isSessionValid && user) {
                try {
                    const response = await authAPI.verify();
                    if (response.data.user) {
                        // Update user data if changed
                        if (JSON.stringify(user) !== JSON.stringify(response.data.user)) {
                            setUser(response.data.user);
                        }
                    }
                } catch (err) {
                    console.error("Session validation failed:", err);
                    setIsSessionValid(false);
                    logout();
                }
            }
        }, 5 * 60 * 1000); // Check every 5 minutes

        return () => clearInterval(sessionCheckInterval);
    }, [isSessionValid, user, logout]);

    // Detect away status based on inactivity
    useEffect(() => {
        const awayCheckInterval = setInterval(() => {
            if (userStatus === 'online' && Date.now() - lastActivity > 15 * 60 * 1000) {
                setUserStatus('away');
            }
        }, 60000); // Check every minute

        return () => clearInterval(awayCheckInterval);
    }, [userStatus, lastActivity]);

    const login = async (email, password) => {
        setLoading(true);
        setError(null);
        try {
            console.log('🔐 Attempting login with:', email);
            const response = await authAPI.login(email, password);
            console.log('✅ Login response received');

            const { token, user: userData } = response.data;

            localStorage.setItem("authToken", token);
            localStorage.setItem("tokenExpiry", (Date.now() + 24 * 60 * 60 * 1000).toString());

            setUser(userData);
            setIsSessionValid(true);
            setUserStatus('online');
            setActiveSessions(1);

            // Store session data
            sessionStorage.setItem("pms_session", JSON.stringify({
                userId: userData.id,
                email: userData.email,
                role: userData.role,
                loginTime: new Date().toISOString(),
            }));

            await websocketService.connect(userData.id, token).catch(() => {});

            console.log(`✅ User ${userData.email} logged in successfully`);
            return userData;
        } catch (err) {
            const errorMessage = err.response?.data?.error || err.message || "Login failed";
            setError(errorMessage);
            console.error("❌ Login error:", err.response?.data || err.message);
            throw err;
        } finally {
            setLoading(false);
        }
    };

    const signup = async (email, password, name) => {
        setLoading(true);
        setError(null);
        try {
            const response = await authAPI.signup(email, password, name);
            const { token, user: userData } = response.data;

            localStorage.setItem("authToken", token);
            localStorage.setItem("tokenExpiry", (Date.now() + 24 * 60 * 60 * 1000).toString());

            setUser(userData);
            setIsSessionValid(true);
            setUserStatus('online');

            // Store session data
            sessionStorage.setItem("pms_session", JSON.stringify({
                userId: userData.id,
                email: userData.email,
                role: userData.role,
                loginTime: new Date().toISOString(),
            }));

            await websocketService.connect(userData.id, token).catch(() => {});

            console.log(`✅ User ${userData.email} signed up successfully`);
            return userData;
        } catch (err) {
            const errorMessage = err.response?.data?.error || "Signup failed";
            setError(errorMessage);
            console.error("Signup error:", errorMessage);
            throw err;
        } finally {
            setLoading(false);
        }
    };

    const hasPermission = (permission) => {
        if (!user) return false;
        return user.permissions?.includes(permission) || false;
    };

    const hasRole = (role) => {
        if (!user) return false;
        return user.role === role;
    };

    const isAuthenticated = !!user && isSessionValid && !!localStorage.getItem("authToken");

    const updateUserStatus = useCallback((status) => {
        setUserStatus(status);
    }, []);

    const value = {
        user,
        loading,
        error,
        isSessionValid,
        userStatus,
        activeSessions,
        isAuthenticated,
        login,
        signup,
        logout,
        hasPermission,
        hasRole,
        updateUserStatus,
        setError,
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error("useAuth must be used within AuthProvider");
    }
    return context;
};
