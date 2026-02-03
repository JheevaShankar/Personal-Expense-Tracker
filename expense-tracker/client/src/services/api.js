import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// Create axios instance
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Add token to requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  register: (userData) => api.post('/auth/register', userData),
  login: (userData) => api.post('/auth/login', userData),
  getMe: () => api.get('/auth/me')
};

// Expense API
export const expenseAPI = {
  getAll: (params) => api.get('/expenses', { params }),
  getOne: (id) => api.get(`/expenses/${id}`),
  create: (data) => api.post('/expenses', data),
  update: (id, data) => api.put(`/expenses/${id}`, data),
  delete: (id) => api.delete(`/expenses/${id}`),
  getAnalytics: (period) => api.get('/expenses/analytics/summary', { params: { period } })
};

// Income API
export const incomeAPI = {
  getAll: (params) => api.get('/incomes', { params }),
  getOne: (id) => api.get(`/incomes/${id}`),
  create: (data) => api.post('/incomes', data),
  update: (id, data) => api.put(`/incomes/${id}`, data),
  delete: (id) => api.delete(`/incomes/${id}`),
  getSummary: (period) => api.get('/incomes/analytics/summary', { params: { period } })
};

// Budget API
export const budgetAPI = {
  getAll: (params) => api.get('/budgets', { params }),
  set: (data) => api.post('/budgets', data),
  delete: (id) => api.delete(`/budgets/${id}`),
  getComparison: (params) => api.get('/budgets/comparison', { params })
};

// Report API
export const reportAPI = {
  get: (params) => api.get('/reports', { params }),
  getTrends: (params) => api.get('/reports/trends', { params })
};

export default api;
