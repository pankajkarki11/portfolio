import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8080/api',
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

export interface Project {
  id?: number;
  title: string;
  description: string;
  category: string;
  techStack: string[];
  image: string;
  link?: string;
  github?: string;
}

export interface BlogPost {
  id?: number;
  title: string;
  excerpt: string;
  content: string;
  category: string;
  image: string;
  author?: string;
  date?: string;
  readTime?: string;
}

export interface AuthUser {
  email: string;
  password: string;
  name?: string;
}

export const authApi = {
  register: async (data: AuthUser) => {
    const response = await api.post('/auth/register', data);
    return response.data;
  },
  login: async (data: AuthUser) => {
    const response = await api.post('/auth/login', data);
    return response.data;
  },
};

export const projectApi = {
  getAll: async () => {
    const response = await api.get('/projects');
    return response.data;
  },
  getById: async (id: number) => {
    const response = await api.get(`/projects/${id}`);
    return response.data;
  },
  create: async (data: Project) => {
    const response = await api.post('/projects', data);
    return response.data;
  },
  update: async (id: number, data: Project) => {
    const response = await api.put(`/projects/${id}`, data);
    return response.data;
  },
  delete: async (id: number) => {
    const response = await api.delete(`/projects/${id}`);
    return response.data;
  },
};

export const blogApi = {
  getAll: async () => {
    const response = await api.get('/blogs');
    return response.data;
  },
  getById: async (id: number) => {
    const response = await api.get(`/blogs/${id}`);
    return response.data;
  },
  create: async (data: BlogPost) => {
    const response = await api.post('/blogs', data);
    return response.data;
  },
  update: async (id: number, data: BlogPost) => {
    const response = await api.put(`/blogs/${id}`, data);
    return response.data;
  },
  delete: async (id: number) => {
    const response = await api.delete(`/blogs/${id}`);
    return response.data;
  },
};

export const uploadApi = {
  image: async (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    const response = await api.post('/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  },
};

export default api;