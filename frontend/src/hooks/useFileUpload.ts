import { useState, useCallback } from 'react';
import { documentApi } from '../services/api';
import { FileWithProgress, DocumentUploadResponse } from '../types/api';

export const useFileUpload = () => {
  const [files, setFiles] = useState<FileWithProgress[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  // Add files to upload queue
  const addFiles = useCallback((newFiles: File[]) => {
    const filesWithProgress: FileWithProgress[] = newFiles.map((file, index) => ({
      originalFile: file, // Store the original file object
      id: `${Date.now()}-${index}`,
      progress: 0,
      status: 'pending' as const,
      name: file.name,
      size: file.size,
      type: file.type,
      lastModified: file.lastModified,
      webkitRelativePath: file.webkitRelativePath,
      // File methods - delegate to original file
      stream: file.stream.bind(file),
      text: file.text.bind(file),
      arrayBuffer: file.arrayBuffer.bind(file),
      slice: file.slice.bind(file)
    }));

    setFiles(prev => [...prev, ...filesWithProgress]);
  }, []);

  // Remove file from queue
  const removeFile = useCallback((fileId: string) => {
    setFiles(prev => prev.filter(file => file.id !== fileId));
  }, []);

  // Clear all files
  const clearFiles = useCallback(() => {
    setFiles([]);
    setUploadProgress(0);
  }, []);

  // Update file status
  const updateFileStatus = useCallback((fileId: string, updates: Partial<FileWithProgress>) => {
    setFiles(prev => prev.map(file => 
      file.id === fileId ? { ...file, ...updates } : file
    ));
  }, []);

  // Upload only pending files
  const uploadFiles = useCallback(async (): Promise<DocumentUploadResponse | null> => {
    // Filter only pending files
    const pendingFiles = files.filter(file => file.status === 'pending');

    if (pendingFiles.length === 0) return null;

    setIsUploading(true);
    setUploadProgress(0);

    try {
      // Use the original File objects for upload (only pending ones)
      const filesToUpload = pendingFiles.map(fileWithProgress => fileWithProgress.originalFile);

      // Update only pending files to uploading status
      pendingFiles.forEach(file => {
        updateFileStatus(file.id, { status: 'uploading', progress: 0 });
      });

      const response = await documentApi.uploadDocuments(
        filesToUpload,
        (progress) => {
          setUploadProgress(progress);
          // Update progress for only the files being uploaded
          pendingFiles.forEach(file => {
            updateFileStatus(file.id, { progress });
          });
        }
      );

      // Update file statuses based on response
      if (response.documents) {
        response.documents.forEach((doc, index) => {
          if (index < pendingFiles.length) {
            updateFileStatus(pendingFiles[index].id, {
              status: 'completed',
              progress: 100,
              documentResponse: doc
            });
          }
        });
      }

      // Handle failed files
      if (response.failed_files) {
        response.failed_files.forEach((failedFile) => {
          const fileIndex = filesToUpload.findIndex(f => f.name === failedFile.filename);
          if (fileIndex >= 0 && fileIndex < pendingFiles.length) {
            updateFileStatus(pendingFiles[fileIndex].id, {
              status: 'error',
              error: failedFile.error
            });
          }
        });
      }

      return response;

    } catch (error: any) {
      // Update only the files that were being uploaded to error status
      pendingFiles.forEach(file => {
        updateFileStatus(file.id, {
          status: 'error',
          error: error.response?.data?.detail || error.message || 'Upload failed'
        });
      });

      throw error;
    } finally {
      setIsUploading(false);
    }
  }, [files, updateFileStatus]);

  // Get upload statistics
  const getUploadStats = useCallback(() => {
    const total = files.length;
    const completed = files.filter(f => f.status === 'completed').length;
    const failed = files.filter(f => f.status === 'error').length;
    const pending = files.filter(f => f.status === 'pending').length;
    const uploading = files.filter(f => f.status === 'uploading').length;

    return { total, completed, failed, pending, uploading };
  }, [files]);

  return {
    files,
    isUploading,
    uploadProgress,
    addFiles,
    removeFile,
    clearFiles,
    uploadFiles,
    getUploadStats,
    updateFileStatus
  };
};
