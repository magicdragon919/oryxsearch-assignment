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

// Health check
export const healthApi = {
  checkHealth: (): Promise<any> => {
    return api.get('/health')
      .then(response => response.data);
  }
};

export default api;
