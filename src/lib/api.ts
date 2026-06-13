// Central API base URL - reads from env var, falls back to localhost for dev
const API_BASE_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';

export default API_BASE_URL;
