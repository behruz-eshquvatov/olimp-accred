import axios from 'axios';
import { useAuthStore } from '../store/authStore';

const api = axios.create({
 baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000/api',
});

// Automatically add JWT token to every request
api.interceptors.request.use(
 (config) => {
 const token = useAuthStore.getState().token;
 if (token) {
 config.headers.Authorization = `Bearer ${token}`;
 }
 return config;
 },
 (error) => Promise.reject(error)
);

// Optional: Automatically logout if token is expired/invalid (401 response)
api.interceptors.response.use(
 (response) => response,
 (error) => {
 if (error.response?.status === 401) {
 useAuthStore.getState().logout();
 window.location.href = '/login';
 }
 return Promise.reject(error);
 }
);

export default api;
