import axios from 'axios';

const API_URL = import.meta.env?.VITE_API_URL || '/api';
const sessionExpiredListeners = new Set();

export const subscribeSessionExpired = (listener) => {
  sessionExpiredListeners.add(listener);
  return () => sessionExpiredListeners.delete(listener);
};

const api = axios.create({
  baseURL: API_URL,
  timeout: 20000,
  headers: {
    'Content-Type': 'application/json'
  }
});

api.interceptors.request.use(
  (config) => {
    const token = config.skipSession ? null : localStorage.getItem('token');
    config.sessionToken = token;
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const rejectedToken = error.config?.sessionToken;
    // A delayed response from an old login must not invalidate a newer session.
    if (error.response?.status === 401 && rejectedToken
      && localStorage.getItem('token') === rejectedToken) {
      localStorage.removeItem('token');
      sessionExpiredListeners.forEach((listener) => listener());
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  register: (userData) => api.post('/auth/register', userData, { skipSession: true }),
  login: (credentials) => api.post('/auth/login', credentials, { skipSession: true }),
  getMe: () => api.get('/auth/me')
};

export const productsAPI = {
  getAll: (config) => api.get('/products', config),
  getOne: (id, config) => api.get(`/products/${id}`, config),
  create: (productData) => api.post('/products', productData),
  update: (id, productData) => api.put(`/products/${id}`, productData),
  delete: (id) => api.delete(`/products/${id}`)
};

export const marketAPI = {
  getGoldPrice: () => api.get('/market/gold')
};

export const quotationsAPI = {
  estimate: (quotationData) => api.post('/quotations/estimate', quotationData),
  create: (quotationData) => api.post('/quotations', quotationData),
  getMyQuotations: () => api.get('/quotations/my-quotations'),
  getAll: () => api.get('/quotations'),
  getOne: (id) => api.get(`/quotations/${id}`),
  update: (id, quotationData) => api.put(`/quotations/${id}`, quotationData),
  delete: (id) => api.delete(`/quotations/${id}`)
};

export default api;
