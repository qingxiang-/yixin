import axios from 'axios';

const api = axios.create({
  baseURL: '/api/v1',
  timeout: 60000,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const message = error.response?.data?.message || '网络错误';
    return Promise.reject(new Error(message));
  }
);

export default api;

export const authApi = {
  login: (phone: string, password: string) => api.post('/auth/login', { phone, password }),
  register: (phone: string, password: string, nickname?: string) =>
    api.post('/auth/register', { phone, password, nickname }),
};

export const userApi = {
  getMe: () => api.get('/users/me'),
  getMembership: () => api.get('/users/me/membership'),
  getStats: () => api.get('/users/me/stats'),
};

export const translationApi = {
  create: (data: { scene_type: string; original_text: string }) => api.post('/translations', data),
  list: (params?: { page?: number; limit?: number }) => api.get('/translations', { params }),
  use: (id: string, version: string) => api.put(`/translations/${id}/use`, { version }),
};

export const decodingApi = {
  create: (data: { original_text: string; partner_role: string }) => api.post('/decodings', data),
  list: (params?: { page?: number; limit?: number }) => api.get('/decodings', { params }),
  use: (id: string) => api.put(`/decodings/${id}/use`),
};

export const scenarioApi = {
  list: (params?: { category?: string; scene_type?: string }) => api.get('/scenarios', { params }),
  get: (id: string) => api.get(`/scenarios/${id}`),
  hot: () => api.get('/scenarios/hot/list'),
  favorite: (id: string) => api.post(`/scenarios/${id}/favorite`),
  unfavorite: (id: string) => api.delete(`/scenarios/${id}/favorite`),
  checkFavorite: (id: string) => api.get(`/scenarios/${id}/favorite`),
};

export const favoriteApi = {
  list: (params?: { page?: number; limit?: number }) => api.get('/favorites', { params }),
};

export const reportApi = {
  list: (params?: { type?: string; page?: number; limit?: number }) => api.get('/reports', { params }),
  weeklyList: () => api.get('/reports/weekly/list'),
};

export const membershipApi = {
  getPlans: () => api.get('/membership/plans'),
  subscribe: (plan: string) => api.post('/membership/subscribe', { plan }),
};

export const draftApi = {
  create: (data: { type: string; scene_type: string; content: string }) => api.post('/drafts', data),
};
