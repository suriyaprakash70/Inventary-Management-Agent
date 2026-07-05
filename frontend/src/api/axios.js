import axios from 'axios';

// In development, Vite's dev server proxy forwards /api to localhost:5000 (see vite.config.js).
// In production (e.g. deployed on Vercel), there is no proxy, so we point directly at the
// deployed backend URL via the VITE_API_URL environment variable.
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api'
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('stockpilot_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 403 && error.response.data?.message?.includes('token')) {
      localStorage.removeItem('stockpilot_token');
      localStorage.removeItem('stockpilot_user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;
