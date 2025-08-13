// API Response Types
export interface DocumentResponse {
  id: string;
  filename: string;
  original_filename: string;
  file_size: number;
  file_type: string;
  agreement_type?: string;
  governing_law?: string;
  geography: string[];
  industry_sector?: string;
  total_chunks?: number;
  processing_status: 'pending' | 'processing' | 'completed' | 'failed';
  error_message?: string;
  created_at?: string;
  updated_at?: string;
}

export interface DocumentUploadResponse {
  status: string;
  message: string;
  documents: DocumentResponse[];
  failed_files: FailedFile[];
}

export interface FailedFile {
  filename: string;
  error: string;
}

// Upload Progress Types
export interface UploadProgress {
  file: File;
  progress: number;
  status: 'pending' | 'uploading' | 'completed' | 'error';
  error?: string;
  documentId?: string;
}

export interface FileWithProgress {
  originalFile: File;
  id: string;
  progress: number;
  status: 'pending' | 'uploading' | 'completed' | 'error';
  error?: string;
  documentResponse?: DocumentResponse;
  // File properties for display
  name: string;
  size: number;
  type: string;
  lastModified: number;
  webkitRelativePath: string;
  // File methods
  stream: () => ReadableStream<Uint8Array>;
  text: () => Promise<string>;
  arrayBuffer: () => Promise<ArrayBuffer>;
  slice: (start?: number, end?: number, contentType?: string) => Blob;
}

// API Error Types
export interface ApiError {
  detail: string;
  status?: number;
}

// Query Types
export interface QueryRequest {
  question: string;
}

export interface QueryResult {
  document: string;
  document_id?: string;
  original_filename?: string;
  agreement_type?: string;
  governing_law?: string;
  geography?: string[];
  industry_sector?: string;
  similarity_score?: number;
  download_url?: string;
  [key: string]: any;
}

// Pagination Types
export interface PaginationParams {
  page: number;
  pageSize: number;
}

export interface PaginatedQueryResponse {
  results: QueryResult[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

// Filter Types
export interface QueryFilters {
  documentName?: string;
  agreementType?: string;
  governingLaw?: string;
  industrySector?: string;
  geography?: string;
}

// Dashboard Types
export interface DashboardData {
  agreement_types: { [key: string]: number };
  jurisdictions: { [key: string]: number };
  industries: { [key: string]: number };
  total_documents: number;
  processing_status: { [key: string]: number };
  geography_summary: { [key: string]: number };
}

// Dashboard Types
export interface DashboardData {
  agreement_types: Record<string, number>;
  jurisdictions: Record<string, number>;
  industries: Record<string, number>;
  total_documents: number;
  processing_status: Record<string, number>;
  geography_summary: Record<string, number>;
}
