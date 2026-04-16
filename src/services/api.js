import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5002/api';

const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Add token to requests
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('authToken');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

// Handle response errors
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            // Token expired or invalid
            localStorage.removeItem('authToken');
            sessionStorage.removeItem('pms_session');
            window.location.href = '/';
        }
        return Promise.reject(error);
    }
);

// Auth APIs
export const authAPI = {
    login: (email, password) => api.post('/auth/login', { email, password }),
    signup: (email, password, name) => api.post('/auth/signup', { email, password, name }),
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
