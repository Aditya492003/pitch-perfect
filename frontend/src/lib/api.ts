// Central API base URL - reads from env var, defaults to relative path in production, or localhost for local dev
const rawUrl = import.meta.env.VITE_BACKEND_URL !== undefined && import.meta.env.VITE_BACKEND_URL !== ''
    ? import.meta.env.VITE_BACKEND_URL
    : (import.meta.env.PROD ? '' : 'http://localhost:5000');

// Strip trailing slash to prevent double-slash in URLs like //api/venues
const API_BASE_URL = rawUrl.replace(/\/$/, '');

export default API_BASE_URL;
