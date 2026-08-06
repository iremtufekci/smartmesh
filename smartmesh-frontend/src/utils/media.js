import { API_ORIGIN } from '../config/api';

export { API_ORIGIN };

export const resolveMediaUrl = (path) => {
    if (!path) return null;
    if (path.startsWith('http://') || path.startsWith('https://')) {
        return path;
    }
    return `${API_ORIGIN}${path.startsWith('/') ? path : `/${path}`}`;
};

export const getUploadUrl = (path) => resolveMediaUrl(path);
