
import axios from 'axios';

const api = axios.create({
  // Set VITE_API_URL to the backend's address (ending in /api) when deploying.
  baseURL:
    import.meta.env.VITE_API_URL ||
    (import.meta.env.DEV ? 'http://localhost:5000/api' : '/api'),
  // Long enough for a sleeping free-tier server to wake up.
  timeout: 70000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Attach the saved JWT to every API request.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

// An expired or revoked token ends the session wherever it is noticed.
export const SESSION_EXPIRED = 'session-expired';

api.interceptors.response.use(undefined, (error) => {
  if (error.response?.status === 401 && localStorage.getItem('token')) {
    localStorage.removeItem('token');
    window.dispatchEvent(new Event(SESSION_EXPIRED));
  }

  return Promise.reject(error);
});

export default api;
