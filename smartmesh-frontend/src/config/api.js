const LOCAL_ORIGIN = 'http://localhost:3000';

const normalizeApiBaseUrl = (value) => {
    const trimmed = String(value || '').trim().replace(/\/$/, '');
    if (!trimmed) return `${LOCAL_ORIGIN}/api`;
    return trimmed.endsWith('/api') ? trimmed : `${trimmed}/api`;
};

export const API_BASE_URL = normalizeApiBaseUrl(import.meta.env.VITE_API_URL);
export const API_ORIGIN = API_BASE_URL.replace(/\/api$/, '') || LOCAL_ORIGIN;
