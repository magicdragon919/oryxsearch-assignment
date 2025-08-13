import React, { useState } from 'react';
import {
  Container,
  Typography,
  Box,
  Button,
  Alert,
  Snackbar,
  Card,
  CardContent,
  Grid,
  Chip,
  LinearProgress,
  Divider
} from '@mui/material';
import {
  Upload as UploadIcon,
  Clear as ClearIcon,
  CheckCircle as CheckCircleIcon,
  Error as ErrorIcon
} from '@mui/icons-material';
import FileDropZone from '../components/FileDropZone';
import FileList from '../components/FileList';
import { useFileUpload } from '../hooks/useFileUpload';
import { DocumentUploadResponse } from '../types/api';

const UploadPage: React.FC = () => {
  const {
    files,
    isUploading,
    uploadProgress,
    addFiles,
    removeFile,
    clearFiles,
    uploadFiles,
    getUploadStats
  } = useFileUpload();

  const [uploadResult, setUploadResult] = useState<DocumentUploadResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showSuccess, setShowSuccess] = useState(false);

  const stats = getUploadStats();

  const handleUpload = async () => {
    try {
      setError(null);
      const result = await uploadFiles();
      
      if (result) {
        setUploadResult(result);
        setShowSuccess(true);
      }
    } catch (err: any) {
      setError(err.response?.data?.detail || err.message || 'Upload failed');
    }
  };

  const handleClearAll = () => {
    clearFiles();
    setUploadResult(null);
    setError(null);
  };

  const getSuccessMessage = () => {
    if (!uploadResult) return '';
    
    const { documents, failed_files } = uploadResult;
    const successCount = documents.length;
    const failedCount = failed_files.length;
    
    if (failedCount === 0) {
      return `Successfully uploaded ${successCount} document${successCount !== 1 ? 's' : ''}!`;
    } else {
      return `Uploaded ${successCount} document${successCount !== 1 ? 's' : ''}, ${failedCount} failed.`;
    }
  };

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      {/* Header */}
      <Box sx={{ mb: 4, textAlign: 'center' }}>
        <Typography variant="h3" component="h1" gutterBottom>
          Document Upload
        </Typography>
        <Typography variant="h6" color="text.secondary">
          Upload legal documents for AI-powered analysis and metadata extraction
        </Typography>
      </Box>

      {/* Upload Statistics */}
      {files.length > 0 && (
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Upload Status
            </Typography>
            <Grid container spacing={2} sx={{ mb: 2 }}>
              <Grid item xs={6} sm={3}>
                <Chip 
                  label={`Total: ${stats.total}`} 
                  color="default" 
                  variant="outlined" 
                />
              </Grid>
              <Grid item xs={6} sm={3}>
                <Chip 
                  label={`Completed: ${stats.completed}`} 
                  color="success" 
                  variant="outlined"
                  icon={<CheckCircleIcon />}
                />
              </Grid>
              <Grid item xs={6} sm={3}>
                <Chip 
                  label={`Failed: ${stats.failed}`} 
                  color="error" 
                  variant="outlined"
                  icon={<ErrorIcon />}
                />
              </Grid>
              <Grid item xs={6} sm={3}>
                <Chip 
                  label={`Pending: ${stats.pending + stats.uploading}`} 
                  color="primary" 
                  variant="outlined"
                  icon={<UploadIcon />}
                />
              </Grid>
            </Grid>
            
            {isUploading && (
              <Box>
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  Upload Progress: {uploadProgress}%
                </Typography>
                <LinearProgress 
                  variant="determinate" 
                  value={uploadProgress} 
                  sx={{ height: 8, borderRadius: 4 }}
                />
              </Box>
            )}
          </CardContent>
        </Card>
      )}

      {/* File Drop Zone */}
      <FileDropZone
        onFilesAdded={addFiles}
        disabled={isUploading}
        acceptedTypes={['.pdf', '.docx']}
        maxFileSize={50 * 1024 * 1024} // 50MB
      />

      {/* File List */}
      <FileList
        files={files}
        onRemoveFile={removeFile}
        disabled={isUploading}
      />

      {/* Action Buttons */}
      {files.length > 0 && (
        <Box sx={{ mt: 3, display: 'flex', gap: 2, justifyContent: 'center' }}>
          <Button
            variant="contained"
            size="large"
            startIcon={<UploadIcon />}
            onClick={handleUpload}
            disabled={isUploading || stats.pending === 0}
            sx={{ minWidth: 150 }}
          >
            {isUploading ? 'Uploading...' : `Upload ${stats.pending} File${stats.pending !== 1 ? 's' : ''}`}
          </Button>
          
          <Button
            variant="outlined"
            size="large"
            startIcon={<ClearIcon />}
            onClick={handleClearAll}
            disabled={isUploading}
          >
            Clear All
          </Button>
        </Box>
      )}

      {/* Upload Results */}
      {uploadResult && (
        <Card sx={{ mt: 3 }}>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Upload Results
            </Typography>
            <Divider sx={{ mb: 2 }} />
            
            {uploadResult.documents.length > 0 && (
              <Box sx={{ mb: 2 }}>
                <Typography variant="subtitle1" color="success.main" gutterBottom>
                  Successfully Uploaded ({uploadResult.documents.length})
                </Typography>
                {uploadResult.documents.map((doc, index) => (
                  <Typography key={index} variant="body2" sx={{ ml: 2 }}>
                    • {doc.original_filename} (ID: {doc.id})
                  </Typography>
                ))}
              </Box>
            )}
            
            {uploadResult.failed_files.length > 0 && (
              <Box>
                <Typography variant="subtitle1" color="error.main" gutterBottom>
                  Failed Uploads ({uploadResult.failed_files.length})
                </Typography>
                {uploadResult.failed_files.map((file, index) => (
                  <Typography key={index} variant="body2" sx={{ ml: 2 }}>
                    • {file.filename}: {file.error}
                  </Typography>
                ))}
              </Box>
            )}
          </CardContent>
        </Card>
      )}

      {/* Success Snackbar */}
      <Snackbar
        open={showSuccess}
        autoHideDuration={6000}
        onClose={() => setShowSuccess(false)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert 
          onClose={() => setShowSuccess(false)} 
          severity="success" 
          sx={{ width: '100%' }}
        >
          {getSuccessMessage()}
        </Alert>
      </Snackbar>

      {/* Error Snackbar */}
      <Snackbar
        open={!!error}
        autoHideDuration={6000}
        onClose={() => setError(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert 
          onClose={() => setError(null)} 
          severity="error" 
          sx={{ width: '100%' }}
        >
          {error}
        </Alert>
      </Snackbar>
    </Container>
  );
};

export default UploadPage;
