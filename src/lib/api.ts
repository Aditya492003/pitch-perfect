// Central API base URL - reads from env var, defaults to relative path in production, or localhost for local dev
const API_BASE_URL = import.meta.env.VITE_BACKEND_URL !== undefined && import.meta.env.VITE_BACKEND_URL !== ''
    ? import.meta.env.VITE_BACKEND_URL
    : (import.meta.env.PROD ? '' : 'http://localhost:5000');

export default API_BASE_URL;
