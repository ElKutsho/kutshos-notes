import api from './axiosConfig';
import type { Page, CreatePageData, UpdatePageData } from '../types';

export const pagesApi = {
  getAll: async (): Promise<Page[]> => {
    const res = await api.get('/pages');
    return res.data;
  },

  getOne: async (id: string): Promise<Page> => {
    const res = await api.get(`/pages/${id}`);
    return res.data;
  },

  create: async (data: CreatePageData): Promise<Page> => {
    const res = await api.post('/pages', data);
    return res.data;
  },

  update: async (id: string, data: UpdatePageData): Promise<Page> => {
    const res = await api.patch(`/pages/${id}`, data);
    return res.data;
  },

  archive: async (id: string): Promise<void> => {
    await api.delete(`/pages/${id}`);
  },

  restore: async (id: string): Promise<void> => {
    await api.patch(`/pages/${id}/restore`);
  },

  permanentDelete: async (id: string): Promise<void> => {
    await api.delete(`/pages/${id}/permanent`);
  },

  getTrash: async (): Promise<Page[]> => {
    const res = await api.get('/pages/trash');
    return res.data;
  },

  reorder: async (id: string, data: { parentId?: string | null; order: number }): Promise<Page> => {
    const res = await api.patch(`/pages/${id}/reorder`, data);
    return res.data;
  },

  uploadFile: async (file: File): Promise<string> => {
    const formData = new FormData();
    formData.append('file', file);
    const res = await api.post('/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res.data.url;
  },
};
