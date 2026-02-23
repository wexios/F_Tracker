import axios from 'axios';

const API_Base_URL = 'http://localhost:5179/api';

const api = axios.create({
    baseURL: API_Base_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Attach the app-issued JWT (stored after login) to every request
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

export const UserService = {
    getUser: async (firebaseUid: string) => {
        try {
            const response = await api.get(`/Users/Firebase/${firebaseUid}`);
            return response.data;
        } catch (error) {
            return null;
        }
    },
    createUser: async (user: any) => {
        const response = await api.post('/Users', user);
        return response.data;
    }
};

export const FoodService = {
    getEntries: async (userId: number) => {
        const response = await api.get(`/FoodHistory/User/${userId}`);
        return response.data;
    },
    addEntry: async (entry: any) => {
        const response = await api.post('/FoodHistory', entry);
        return response.data;
    },
    deleteEntry: async (id: number) => {
        await api.delete(`/FoodHistory/${id}`);
    }
};

export const DietService = {
    getPlan: async (userId: number) => {
        const response = await api.get(`/DietPlans/User/${userId}`);
        return response.data;
    },
    createPlan: async (plan: any) => {
        const response = await api.post('/DietPlans', plan);
        return response.data;
    }
};

export default api;
