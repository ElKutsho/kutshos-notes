import api from './axiosConfig';
import type { AuthResponse, User } from '../types';

export const authApi = {
  register: async (data: { email: string; username: string; password: string }): Promise<AuthResponse> => {
    const res = await api.post('/auth/register', data);
    return res.data;
  },

  login: async (data: { email: string; password: string }): Promise<AuthResponse> => {
    const res = await api.post('/auth/login', data);
    return res.data;
  },

  getMe: async (): Promise<{ user: User }> => {
    const res = await api.get('/auth/me');
    return res.data;
  },

  updateSettings: async (data: { theme: 'light' | 'dark' }): Promise<{ user: User }> => {
    const res = await api.patch('/auth/settings', data);
    return res.data;
  },
};
