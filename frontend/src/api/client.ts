import axios from 'axios';

const envApiUrl = import.meta.env.VITE_API_URL?.trim();

if (import.meta.env.PROD && !envApiUrl) {
  console.error('VITE_API_URL is missing in production build! API requests will fail.');
}

const rawUrl = (envApiUrl || (import.meta.env.DEV ? 'http://localhost:3000/api' : '')).replace(/\/+$/, '');
const baseURL = rawUrl ? (rawUrl.endsWith('/api') ? rawUrl : `${rawUrl}/api`) : '';

const apiClient = axios.create({
  baseURL,
  withCredentials: true, // IMPORTANT: This tells the browser to always attach the HttpOnly cookie
});

export default apiClient;
