import axios, { AxiosProgressEvent } from 'axios';
import {
  DocumentUploadResponse,
  DocumentResponse,
  QueryRequest,
  QueryResult,
  DashboardData
} from '../types/api';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000, // 30 seconds timeout
});

// Token management
const TOKEN_KEY = 'auth_token';

export const tokenManager = {
  getToken: (): string | null => {
    return localStorage.getItem(TOKEN_KEY);
  },

  setToken: (token: string): void => {
    localStorage.setItem(TOKEN_KEY, token);
  },

  removeToken: (): void => {
    localStorage.removeItem(TOKEN_KEY);
  },

  isTokenValid: (): boolean => {
    const token = tokenManager.getToken();
    if (!token) return false;

    try {
      // Simple JWT payload decode (without verification for mock purposes)
      const payload = JSON.parse(atob(token.split('.')[1]));
      const currentTime = Date.now() / 1000;
      return payload.exp > currentTime;
    } catch {
      return false;
    }
  }
};

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = tokenManager.getToken();
    if (token && tokenManager.isTokenValid()) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle auth errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      tokenManager.removeToken();
      // Redirect to login page
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Document API
export const documentApi = {
  // Upload documents with progress tracking
  uploadDocuments: (
    files: File[], 
    onProgress?: (progress: number) => void
  ): Promise<DocumentUploadResponse> => {
    const formData = new FormData();
    files.forEach(file => {
      formData.append('files', file);
    });

    return api.post('/documents/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      onUploadProgress: (progressEvent: AxiosProgressEvent) => {
        if (progressEvent.total && onProgress) {
          const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          onProgress(progress);
        }
      },
    }).then(response => response.data);
  },

  // Get all documents
  getDocuments: (skip = 0, limit = 100): Promise<DocumentResponse[]> => {
    return api.get(`/documents/?skip=${skip}&limit=${limit}`)
      .then(response => response.data);
  },

  // Get specific document
  getDocument: (documentId: string): Promise<DocumentResponse> => {
    return api.get(`/documents/${documentId}`)
      .then(response => response.data);
  },

  // Download document
  downloadDocument: (documentId: string): Promise<Blob> => {
    return api.get(`/documents/${documentId}/download`, {
      responseType: 'blob'
    }).then(response => response.data);
  },

  // Delete document
  deleteDocument: (documentId: string): Promise<{ message: string }> => {
    return api.delete(`/documents/${documentId}`)
      .then(response => response.data);
  },

  // Reprocess document
  reprocessDocument: (documentId: string): Promise<any> => {
    return api.post(`/documents/${documentId}/reprocess`)
      .then(response => response.data);
  }
};

// Query API
export const queryApi = {
  // Natural language query
  queryDocuments: (request: QueryRequest): Promise<QueryResult[]> => {
    return api.post('/query/', request)
      .then(response => response.data);
  }
};

// Dashboard API
export const dashboardApi = {
  // Get dashboard data
  getDashboardData: (): Promise<DashboardData> => {
    return api.get('/dashboard/')
      .then(response => response.data);
  }
};

// Authentication API (Real backend implementation)
export const authApi = {
  // Login function
  login: (username: string, password: string): Promise<{ access_token: string; user: any }> => {
    return api.post('/auth/login', {
      username,
      password
    }).then(response => {
      const data = response.data;
      return {
        access_token: data.access_token,
        user: data.user
      };
    });
  },

  // Logout function
  logout: (): Promise<void> => {
    return new Promise((resolve) => {
      // For now, just clear the token locally
      // In a real app, you might want to call a logout endpoint
      tokenManager.removeToken();
      resolve();
    });
  },

  // Get current user info
  getCurrentUser: (): Promise<any> => {
    return api.get('/auth/me').then(response => response.data);
  }
};

// Health check
export const healthApi = {
  checkHealth: (): Promise<any> => {
    return api.get('/health')
      .then(response => response.data);
  }
};

export default api;
