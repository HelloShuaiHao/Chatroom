import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:13000';

const api = axios.create({
  baseURL: `${API_URL}/api`,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Add token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('auth_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth API
export const authAPI = {
  register: async (data) => {
    const response = await api.post('/auth/register', data);
    if (response.data.token) {
      localStorage.setItem('auth_token', response.data.token);
    }
    return response.data;
  },

  login: async (identifier, password) => {
    const response = await api.post('/auth/login', { identifier, password });
    if (response.data.token) {
      localStorage.setItem('auth_token', response.data.token);
    }
    return response.data;
  },

  googleAuth: async (googleToken) => {
    const response = await api.post('/auth/oauth/google', { token: googleToken });
    if (response.data.token) {
      localStorage.setItem('auth_token', response.data.token);
    }
    return response.data;
  },

  getProfile: async () => {
    const response = await api.get('/auth/me');
    return response.data;
  },

  updateProfile: async (updates) => {
    const response = await api.patch('/auth/me', updates);
    return response.data;
  },

  logout: () => {
    localStorage.removeItem('auth_token');
  }
};

// Chat API
export const chatAPI = {
  getRoomMessages: async (roomId, limit = 50, before = null) => {
    const params = { limit };
    if (before) params.before = before;
    const response = await api.get(`/chat/rooms/${roomId}/messages`, { params });
    return response.data;
  },

  getDirectMessages: async (userId, limit = 50, before = null) => {
    const params = { limit };
    if (before) params.before = before;
    const response = await api.get(`/chat/dm/${userId}/messages`, { params });
    return response.data;
  },

  getRoomMembers: async (roomId) => {
    const response = await api.get(`/chat/rooms/${roomId}/members`);
    return response.data;
  }
};

export default api;
