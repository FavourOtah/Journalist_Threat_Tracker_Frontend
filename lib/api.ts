import axios from 'axios';

// Create a central axios instance
export const api = axios.create({
    baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000',
    withCredentials: true, // Crucial for sending/receiving secure cookies
    headers: {
        'Content-Type': 'application/json',
    },
});

export const userApi = {
    getMe: () => api.get('/users/me')
}

// Auth Endpoints (Matching your AuthController)
export const authApi = {
    signup: (data: any) => api.post('/auth/signup', data),
    signin: (data: any) => api.post('/auth/signin', data),
    logout: () => api.post('/auth/logout'),
    refresh: () => api.post('/auth/refresh'),
};

// Threat Endpoints (Matching your ThreatController)
export const threatApi = {
    //ADMIN ONLY: Get everything
    getAll: () => api.get('/threats/all'),

    //REGULAR USER: get only their reports
    getMine: () => api.get('/threats/me'),

    //REPORT: new reports
    create: (data: any) => api.post('/threats/report', data),

    //OTHER: Stats or checking phishing 
    getStats: () => api.get('/threats/stats'),
    checkPhishing: (url: string) => api.post('/threats/check-phishing', { url }),

};

// Interceptor for automatic token refresh based on your RefreshStrategy
api.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config;
        if (error.response?.status === 401 && !originalRequest._retry) {
            originalRequest._retry = true;
            try {
                await authApi.refresh();
                return api(originalRequest);
            } catch (refreshError) {
                if (typeof window !== 'undefined') {
                    window.location.href = '/login';
                }
                return Promise.reject(refreshError);
            }
        }
        return Promise.reject(error);
    }
);