import axios from 'axios';
import toast from 'react-hot-toast';

const API_URL = import.meta.env.VITE_API_URL || 'https://smart-pricing-backend-w9pj.onrender.com/api';

// Create axios instance
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor - add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    console.log('=== API REQUEST ===');
    console.log('Method:', config.method?.toUpperCase());
    console.log('URL:', config.url);
    console.log('Data:', JSON.stringify(config.data, null, 2));
    console.log('Token:', token ? token.substring(0, 50) + '...' : 'MISSING');
    console.log('==================');
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor - handle errors globally
api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.log('=== API ERROR ===');
    console.log('Status:', error.response?.status);
    console.log('URL:', error.config?.url);
    console.log('Response Data:', JSON.stringify(error.response?.data, null, 2));
    console.log('=================');
    
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      
      if (!window.location.pathname.includes('/auth')) {
        toast.error('Session expired. Please login again.');
        window.location.href = '/auth/login';
      }
    } else if (error.response?.status >= 500) {
      toast.error('Server error. Please try again later.');
    }
    
    return Promise.reject(error);
  }
);

// ==================== AUTH API ====================
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getProfile: () => api.get('/auth/profile'),
  updateProfile: (data) => api.put('/auth/profile', data),
};

// ==================== PRODUCTS API ====================
export const productsAPI = {
  getAll: (params) => api.get('/products', { params }),
  getById: (id) => api.get(`/products/${id}`),
  create: (data) => api.post('/products', data),
  update: (id, data) => api.put(`/products/${id}`, data),
  delete: (id) => api.delete(`/products/${id}`),
};

// ==================== NEGOTIATION API ====================
export const negotiationAPI = {
  // POST /api/negotiation - Submit offer with optional decisionMode
  submitOffer: (productId, offeredPrice, decisionMode = 'AI') => {
    const url = decisionMode ? `/negotiation?decisionMode=${decisionMode}` : '/negotiation';
    return api.post(url, { 
      productId: parseInt(productId), 
      offeredPrice: parseFloat(offeredPrice) 
    });
  },
  
  // GET /api/negotiation/hostory - Get history (note: typo in backend endpoint)
  getHistory: () => api.get('/negotiation/hostory'),
  
  // Get decision stats (admin)
  getDecisionStats: () => api.get('/admin/negotiation/stats'),
};

// ==================== ORDERS API ====================
export const ordersAPI = {
  // POST /api/orders/checkout - Create order from negotiation
  checkout: (productId) => api.post('/orders/checkout', { 
    productId: parseInt(productId) 
  }),
  
  // GET /api/orders/my - Get current user's orders
  getMyOrders: (params) => api.get('/orders/my', { params }),
  
  // GET /api/orders/history - User order history (alias)
  getHistory: () => api.get('/orders/my'),
  
  // GET /api/orders/:id - Get single order (both names for compatibility)
  getById: (orderId) => api.get(`/orders/${orderId}`),
  getOrderById: (orderId) => api.get(`/orders/${orderId}`),
  
  // DELETE /api/orders/{orderId}/cancel - Cancel order
  cancel: (orderId) => api.delete(`/orders/${orderId}/cancel`),
  
  // POST /api/orders/cancel - Cancel order (alternative)
  cancelOrder: (orderId) => api.post('/orders/cancel', { orderId }),

  // GET /api/orders - Admin: Get all orders (NEW)
  getAllOrders: (params) => api.get('/orders', { params }),

  // PATCH /api/orders/:id/status - Admin: Update order status (NEW)
  updateOrderStatus: (orderId, status) => api.patch(`/orders/${orderId}/status`, { status }),
};

// ==================== PAYMENT API ====================
export const paymentAPI = {
  // POST /api/payments/create - Create payment
  create: (orderId) => api.post('/payments/create', { 
    orderId: parseInt(orderId) 
  }),
  
  // POST /api/payments/verify - Verify payment
  verify: (paymentId) => api.post('/payments/verify', { 
    paymentId: parseInt(paymentId) 
  }),
};

// ==================== TRUST API ====================
export const trustAPI = {
  // GET /api/trust/history - Get current user's trust history
  getMyHistory: () => api.get('/trust/history'),
  
  // GET /api/admin/trust/history/{userId} - Admin: Get any user's trust history
  getUserHistory: (userId) => api.get(`/admin/trust/history/${userId}`),
};

// ==================== ADMIN API ====================
export const adminAPI = {
  // Order management
  getOrderHistory: () => api.get('/orders/history/admin'),
  
  // Trust management
  getUserTrustHistory: (userId) => api.get(`/admin/trust/history/${userId}`),
  
  // Dashboard stats
  getStats: () => api.get('/admin/stats'),
  getTopProducts: (params) => api.get('/admin/products/top', { params }),
  getRecentOrders: (params) => api.get('/admin/orders/recent', { params }),
  
  // Price Sensitivity Analysis
  getPriceSensitivity: (productId, trustScore) => {
    const params = {};
    if (productId) params.productId = productId;
    if (trustScore) params.trustScore = trustScore;
    return api.get('/admin/ai/price-sensitivity', { params });
  },
  
  // AI Decision Stats
  getAiDecisionStats: () => api.get('/admin/ai/decision-stats'),
  
  // AI Health & Monitoring
  getAiHealth: () => api.get('/admin/ai/health'),
  
  // AI Model Monitoring
  getAiMetrics: () => api.get('/admin/ai/metrics'),
  getDecisionTrend: (days = 14) => api.get('/admin/ai/decision-trend', { params: { days } }),
};

// ==================== BACKWARD COMPATIBILITY ====================
export const checkoutAPI = {
  create: (data) => ordersAPI.checkout(data.productId),
};

export default api;