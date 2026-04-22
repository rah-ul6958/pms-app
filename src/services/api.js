import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5002/api';

const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
    timeout: 30000, // 30 second timeout
});

// Add token to requests
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('authToken');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        console.debug(`🔄 API Request: ${config.method?.toUpperCase()} ${config.url}`);
        return config;
    },
    (error) => {
        console.error("❌ Request error:", error.message);
        return Promise.reject(error);
    }
);

// Handle response errors
api.interceptors.response.use(
    (response) => {
        console.debug(`✅ API Response: ${response.status} ${response.config.url}`);
        return response;
    },
    (error) => {
        const status = error.response?.status;
        const errorData = error.response?.data;
        const url = error.response?.config?.url || error.config?.url;

        console.error(`❌ API Error: ${status} ${url}`, {
            error: errorData?.error || error.message,
            details: errorData,
        });

        // Handle 401 (Unauthorized)
        if (status === 401) {
            console.warn("⚠️ Unauthorized (401) - Clearing authentication");
            localStorage.removeItem('authToken');
            localStorage.removeItem('tokenExpiry');
            sessionStorage.removeItem('pms_session');
            
            // Only redirect if we're not on the login page
            if (!window.location.pathname.includes('/login')) {
                window.location.href = '/';
            }
        }

        // Handle 403 (Forbidden)
        if (status === 403) {
            console.warn("⚠️ Forbidden (403) - Access denied");
        }

        // Handle 500 (Server Error)
        if (status === 500) {
            console.error("❌ Server Error (500)");
        }

        return Promise.reject(error);
    }
);

// Auth APIs
export const authAPI = {
    login: (email, password) => {
        if (!email || !password) {
            return Promise.reject(new Error("Email and password are required"));
        }
        return api.post('/auth/login', { email, password });
    },
    signup: (email, password, name) => {
        if (!email || !password || !name) {
            return Promise.reject(new Error("Email, password, and name are required"));
        }
        return api.post('/auth/signup', { email, password, name });
    },
    verify: () => api.get('/auth/verify'),
    logout: () => api.post('/auth/logout'),
};

// User APIs
export const userAPI = {
    getProfile: () => api.get('/users/profile'),
    updateProfile: (data) => api.put('/users/profile', data),
    getTeamMembers: () => api.get('/users/team/members'),
    changePassword: (currentPassword, newPassword) =>
        api.post('/users/change-password', { currentPassword, newPassword }),
    getEmailLogs: () => api.get('/users/emails/logs'),
};

// Goal APIs
export const goalAPI = {
    createGoal: (data) => api.post('/goals', data),
    getGoals: () => api.get('/goals'),
    getGoalById: (id) => api.get(`/goals/${id}`),
    updateGoal: (id, data) => api.put(`/goals/${id}`, data),
    deleteGoal: (id) => api.delete(`/goals/${id}`),
    submitGoal: (id) => api.post(`/goals/${id}/submit`, {}),
    approveGoal: (id) => api.post(`/goals/${id}/approve`, {}),
    rejectGoal: (id, reason) => api.post(`/goals/${id}/reject`, { reason }),
};

// Feedback APIs
export const feedbackAPI = {
    submitFeedback: (data) => api.post('/feedback', data),
    getFeedback: () => api.get('/feedback'),
    getAllFeedback: () => api.get('/feedback/all'),
    getFeedbackById: (id) => api.get(`/feedback/${id}`),
    updateFeedback: (id, data) => api.put(`/feedback/${id}`, data),
    flagFeedback: (id, reason) => api.post(`/feedback/${id}/flag`, { reason }),
};

export default api;
