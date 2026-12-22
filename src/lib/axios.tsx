import Axios from 'axios';

const axios = Axios.create({
    baseURL: import.meta.env.VITE_API_URL,
    timeout: 30000,
});

/**
 * Human readable message for a failed API call.
 */
export function errorMessage(error: unknown, fallback = 'Something went wrong, please try again.'): string {
    if (Axios.isAxiosError(error)) {
        if (error.response?.status === 429) {
            return 'Too many requests, please try again later.';
        }

        const message: unknown = error.response?.data?.message;
        if (typeof message === 'string' && message !== '') {
            return message;
        }
    }

    return fallback;
}

/**
 * Only http(s) URLs coming from scanned pages may become links or image sources.
 */
export function isHttpUrl(url: string): boolean {
    return /^https?:\/\//i.test(url);
}

export default axios;
