import axios from 'axios';

const TOKEN_KEY = 'ff_token';

export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const setToken = (t) => (t ? localStorage.setItem(TOKEN_KEY, t) : localStorage.removeItem(TOKEN_KEY));

/* global __API_URL__ */
const API_URL =
  typeof __API_URL__ !== 'undefined' ? __API_URL__ : 'http://localhost:5000/api';

const http = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
});

http.interceptors.request.use((config) => {
  const token = getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

http.interceptors.response.use(
  (res) => res,
  (error) => {
    if (error.response?.status === 401 && !error.config.url?.includes('/auth/login')) {
      setToken(null);
      if (!window.location.pathname.startsWith('/login')) {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

// Unwrap the backend envelope { success, data, message? }
export const unwrap = (body) => (body && typeof body === 'object' && 'data' in body ? body.data : body);

export default http;
