export const API_ORIGIN = 'http://localhost:3000';

export const resolveMediaUrl = (path) => {
    if (!path) return null;
    if (path.startsWith('http://') || path.startsWith('https://')) {
        return path;
    }
    return `${API_ORIGIN}${path.startsWith('/') ? path : `/${path}`}`;
};

export const getUploadUrl = (path) => resolveMediaUrl(path);
