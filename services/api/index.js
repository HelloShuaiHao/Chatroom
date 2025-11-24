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
      // Notify other tabs about login
      localStorage.setItem('auth_event', Date.now().toString());
    }
    return response.data;
  },

  login: async (identifier, password) => {
    const response = await api.post('/auth/login', { identifier, password });
    if (response.data.token) {
      localStorage.setItem('auth_token', response.data.token);
      // Notify other tabs about login
      localStorage.setItem('auth_event', Date.now().toString());
    }
    return response.data;
  },

  googleAuth: async (googleToken) => {
    const response = await api.post('/auth/oauth/google', { token: googleToken });
    if (response.data.token) {
      localStorage.setItem('auth_token', response.data.token);
      // Notify other tabs about login
      localStorage.setItem('auth_event', Date.now().toString());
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
    // Notify other tabs about logout
    localStorage.setItem('logout_event', Date.now().toString());
  }
};

// Club API
export const clubAPI = {
  getAll: async () => {
    const response = await api.get('/clubs');
    return response.data;
  },

  getById: async (clubId) => {
    const response = await api.get(`/clubs/${clubId}`);
    return response.data;
  },

  getPosts: async (clubId, limit = 50) => {
    const response = await api.get(`/clubs/${clubId}/posts`, { params: { limit } });
    return response.data;
  },

  getMembers: async (clubId) => {
    const response = await api.get(`/clubs/${clubId}/members`);
    return response.data;
  },

  join: async (clubId) => {
    const response = await api.post(`/clubs/${clubId}/join`);
    return response.data;
  },

  leave: async (clubId) => {
    const response = await api.post(`/clubs/${clubId}/leave`);
    return response.data;
  },

  createPost: async (clubId, postData) => {
    const response = await api.post(`/clubs/${clubId}/posts`, postData);
    return response.data;
  },

  create: async (clubData) => {
    const response = await api.post('/clubs', clubData);
    return response.data;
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

// Friend API
export const friendAPI = {
  // Get all friends
  getFriends: async () => {
    const response = await api.get('/friends');
    return response.data;
  },

  // Search users to add as friends
  searchUsers: async (query) => {
    const response = await api.get('/friends/search', { params: { q: query } });
    return response.data;
  },

  // Send friend request
  sendRequest: async (friendId) => {
    const response = await api.post('/friends/request', { friendId });
    return response.data;
  },

  // Accept friend request
  acceptRequest: async (friendId) => {
    const response = await api.post('/friends/accept', { friendId });
    return response.data;
  },

  // Reject friend request
  rejectRequest: async (friendId) => {
    const response = await api.post('/friends/reject', { friendId });
    return response.data;
  },

  // Remove friend
  removeFriend: async (friendId) => {
    const response = await api.delete(`/friends/${friendId}`);
    return response.data;
  },

  // Get pending friend requests (received)
  getPendingRequests: async () => {
    const response = await api.get('/friends/requests/pending');
    return response.data;
  },

  // Get sent friend requests
  getSentRequests: async () => {
    const response = await api.get('/friends/requests/sent');
    return response.data;
  },

  // Check friendship status
  getFriendshipStatus: async (userId) => {
    const response = await api.get(`/friends/status/${userId}`);
    return response.data;
  }
};

export default api;
