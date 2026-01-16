import axios from 'axios';

const API_BASE_URL = '/api/v1';

// Create axios instance
const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Add token to requests
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('access_token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// Handle 401 errors
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            localStorage.removeItem('access_token');
            localStorage.removeItem('user');
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

// Auth APIs
export const authAPI = {
    register: (data) => api.post('/auth/register', data),
    login: (data) => api.post('/auth/login', data),
    telegramAuth: (data) => api.post('/auth/telegram', data),
    requestPasswordReset: (email) => api.post('/auth/password-reset', { email }),
    confirmPasswordReset: (token, newPassword) =>
        api.post('/auth/password-reset/confirm', { token, new_password: newPassword }),
    logout: () => api.post('/auth/logout'),
};

// Tracking APIs
export const trackingAPI = {
    trackPackage: (code) => api.get(`/tracking/${code}`),
    getMyPackages: () => api.get('/tracking/my-packages'),
};

// Logistics APIs
export const logisticsAPI = {
    getVehicles: (vehicleType) => {
        const params = vehicleType ? { vehicle_type: vehicleType } : {};
        return api.get('/logistics/vehicles', { params });
    },
    createBooking: (data) => api.post('/logistics/book', data),
    getBookings: () => api.get('/logistics/bookings'),
    getBooking: (id) => api.get(`/logistics/bookings/${id}`),
    cancelBooking: (id) => api.delete(`/logistics/bookings/${id}`),
};

// Vendor APIs
export const vendorAPI = {
    getCategories: () => api.get('/vendors/categories'),
    getVendors: () => api.get('/vendors'),
    getVendor: (id) => api.get(`/vendors/${id}`),
    getProducts: (vendorId, category) => {
        const params = category ? { category } : {};
        return api.get(`/vendors/${vendorId}/products`, { params });
    },
    createOrder: (data) => api.post('/vendors/orders', data),
    getOrders: () => api.get('/vendors/orders'),
    getOrder: (id) => api.get(`/vendors/orders/${id}`),
};

// Report APIs
export const reportAPI = {
    createReport: (data) => api.post('/reports', data),
    getReports: () => api.get('/reports'),
    getReport: (id) => api.get(`/reports/${id}`),
};

export default api;
