import axios from "axios";
import { API_BASE_URL } from "./constants";

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json"
  }
});

// Request interceptor - add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor - handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

// Auth APIs
export const authAPI = {
  register: (data) => api.post("/auth/register", data),
  login: (data) => api.post("/auth/login", data),
  getMe: () => api.get("/auth/me"),
  updateProfile: (data) => api.put("/auth/update", data),
  changePassword: (data) => api.put("/auth/change-password", data),
  updateNotifications: (data) => api.put("/auth/notifications", data)
};

// Store APIs
export const storeAPI = {
  getMyStore: () => api.get("/stores/my-store"),
  createStore: (data) => api.post("/stores", data),
  updateStore: (id, data) => api.put(`/stores/${id}`, data),
  deleteStore: (id) => api.delete(`/stores/${id}`),
  getStoreBySlug: (slug) => api.get(`/stores/${slug}`)
};

// Product APIs
export const productAPI = {
  getProducts: (params) => api.get("/products", { params }),
  getProduct: (id) => api.get(`/products/${id}`),
  getStoreProducts: (slug, params) => api.get(`/products/store/${slug}`, { params }),
  createProduct: (data) => api.post("/products", data),
  updateProduct: (id, data) => api.put(`/products/${id}`, data),
  deleteProduct: (id) => api.delete(`/products/${id}`)
};

// Order APIs
export const orderAPI = {
  getOrders: (params) => api.get("/orders", { params }),
  getOrder: (id) => api.get(`/orders/${id}`),
  createOrder: (data) => api.post("/orders", data),
  updateOrderStatus: (id, status) => api.put(`/orders/${id}/status`, { status }),
  trackOrder: (orderNumber) => api.get(`/orders/track/${orderNumber}`)
};

// Analytics APIs
export const analyticsAPI = {
  getDashboardStats: () => api.get("/analytics/dashboard"),
  getSalesData: (period) => api.get("/analytics/sales", { params: { period } })
};

// User/Subscription APIs
export const userAPI = {
  getSubscription: () => api.get("/users/subscription"),
  updateSubscription: (plan) => api.put("/users/subscription", { plan })
};

// Coupon APIs
export const couponAPI = {
  getCoupons: () => api.get("/coupons"),
  getCoupon: (id) => api.get(`/coupons/${id}`),
  createCoupon: (data) => api.post("/coupons", data),
  updateCoupon: (id, data) => api.put(`/coupons/${id}`, data),
  deleteCoupon: (id) => api.delete(`/coupons/${id}`),
  validateCoupon: (code, storeId, totalAmount) => api.post("/coupons/validate", { code, storeId, totalAmount })
};

export default api;
