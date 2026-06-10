import axios from 'axios';

const LOCAL_HTTP_API_URL = 'http://localhost:5298/api';
const LOCAL_HTTPS_API_URL = 'https://localhost:7228/api';

const API_BASE_URL = (
    import.meta.env.VITE_API_URL ||
    import.meta.env.VITE_API_BASE_URL ||
    LOCAL_HTTP_API_URL
).replace(/\/+$/, '');

const getAlternateLocalUrl = (baseUrl) => {
    if (baseUrl === LOCAL_HTTP_API_URL) {
        return LOCAL_HTTPS_API_URL;
    }

    if (baseUrl === LOCAL_HTTPS_API_URL) {
        return LOCAL_HTTP_API_URL;
    }

    return null;
};

const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json'
    }
});

api.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config;

        if (!originalRequest || error.response) {
            return Promise.reject(error);
        }

        if (originalRequest._retry) {
            return Promise.reject(error);
        }

        const alternateBaseUrl = getAlternateLocalUrl(originalRequest.baseURL || API_BASE_URL);
        if (!alternateBaseUrl) {
            return Promise.reject(error);
        }

        originalRequest._retry = true;
        originalRequest.baseURL = alternateBaseUrl;

        return api.request(originalRequest);
    }
);

export default api;