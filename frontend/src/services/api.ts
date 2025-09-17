import axios from 'axios';
import { User, Client, Project, Task, Invoice, DashboardData, SubscriptionStatus } from '../types';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  register: (name: string, email: string, password: string) =>
    api.post('/auth/register', { name, email, password }),
  
  login: (email: string, password: string) =>
    api.post('/auth/login', { email, password }),
  
  getProfile: () =>
    api.get('/auth/profile'),
  
  updateProfile: (data: Partial<User>) =>
    api.put('/auth/profile', data),
  
  changePassword: (currentPassword: string, newPassword: string) =>
    api.put('/auth/change-password', { currentPassword, newPassword }),
};

// Client API
export const clientAPI = {
  getClients: (search?: string) =>
    api.get('/clients', { params: { search } }),
  
  createClient: (data: Omit<Client, '_id' | 'userId' | 'createdAt' | 'updatedAt'>) =>
    api.post('/clients', data),
  
  getClient: (id: string) =>
    api.get(`/clients/${id}`),
  
  updateClient: (id: string, data: Partial<Client>) =>
    api.put(`/clients/${id}`, data),
  
  deleteClient: (id: string) =>
    api.delete(`/clients/${id}`),
};

// Project API
export const projectAPI = {
  getProjects: (clientId?: string, status?: string) =>
    api.get('/projects', { params: { clientId, status } }),
  
  createProject: (data: Omit<Project, '_id' | 'userId' | 'totalHours' | 'createdAt' | 'updatedAt'>) =>
    api.post('/projects', data),
  
  getProject: (id: string) =>
    api.get(`/projects/${id}`),
  
  updateProject: (id: string, data: Partial<Project>) =>
    api.put(`/projects/${id}`, data),
  
  deleteProject: (id: string) =>
    api.delete(`/projects/${id}`),
};

// Task API
export const taskAPI = {
  getTasks: (projectId?: string, status?: string) =>
    api.get('/tasks', { params: { projectId, status } }),
  
  createTask: (data: Omit<Task, '_id' | 'assignedTo' | 'timeSpent' | 'isTimerRunning' | 'createdAt' | 'updatedAt'>) =>
    api.post('/tasks', data),
  
  getTask: (id: string) =>
    api.get(`/tasks/${id}`),
  
  updateTask: (id: string, data: Partial<Task>) =>
    api.put(`/tasks/${id}`, data),
  
  deleteTask: (id: string) =>
    api.delete(`/tasks/${id}`),
  
  startTimer: (id: string) =>
    api.post(`/tasks/${id}/start-timer`),
  
  stopTimer: (id: string) =>
    api.post(`/tasks/${id}/stop-timer`),
};

// Invoice API
export const invoiceAPI = {
  getInvoices: (status?: string, clientId?: string) =>
    api.get('/invoices', { params: { status, clientId } }),
  
  createInvoice: (data: {
    projectId: string;
    taskIds: string[];
    dueDate: string;
    notes?: string;
  }) =>
    api.post('/invoices', data),
  
  getInvoice: (id: string) =>
    api.get(`/invoices/${id}`),
  
  updateInvoiceStatus: (id: string, status: 'paid' | 'unpaid') =>
    api.put(`/invoices/${id}/status`, { status }),
  
  generatePDF: (id: string) =>
    api.get(`/invoices/${id}/pdf`, { responseType: 'blob' }),
  
  deleteInvoice: (id: string) =>
    api.delete(`/invoices/${id}`),
};

// Dashboard API
export const dashboardAPI = {
  getStats: (): Promise<{ data: DashboardData }> =>
    api.get('/dashboard'),
};

// Client Portal API
export const clientPortalAPI = {
  getDashboard: () =>
    api.get('/client-portal/dashboard'),
  
  getProjects: () =>
    api.get('/client-portal/projects'),
  
  getInvoices: () =>
    api.get('/client-portal/invoices'),
  
  getInvoice: (id: string) =>
    api.get(`/client-portal/invoices/${id}`),
  
  downloadInvoice: (id: string) =>
    api.get(`/client-portal/invoices/${id}/download`, { responseType: 'blob' }),
};

// Subscription API
export const subscriptionAPI = {
  createSubscription: (priceId: string) =>
    api.post('/subscription/create', { priceId }),
  
  cancelSubscription: () =>
    api.post('/subscription/cancel'),
  
  getStatus: (): Promise<{ data: SubscriptionStatus }> =>
    api.get('/subscription/status'),
  
  createPaymentIntent: (amount: number) =>
    api.post('/subscription/create-payment-intent', { amount }),
};

export default api;
