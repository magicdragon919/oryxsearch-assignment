import React, { useCallback, useState } from 'react';
import {
  Box,
  Paper,
  Typography,
  Button,
  alpha,
  useTheme
} from '@mui/material';
import {
  CloudUpload as CloudUploadIcon,
  Description as DescriptionIcon
} from '@mui/icons-material';

interface FileDropZoneProps {
  onFilesAdded: (files: File[]) => void;
  acceptedTypes?: string[];
  maxFileSize?: number; // in bytes
  disabled?: boolean;
}

const FileDropZone: React.FC<FileDropZoneProps> = ({
  onFilesAdded,
  acceptedTypes = ['.pdf', '.docx'],
  maxFileSize = 50 * 1024 * 1024, // 50MB
  disabled = false
}) => {
  const theme = useTheme();
  const [isDragOver, setIsDragOver] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const validateFile = useCallback((file: File): string | null => {
    // Check if file exists and has content
    if (!file || file.size === 0) {
      return 'File is empty or corrupted';
    }

    // Check file type
    const fileExtension = '.' + file.name.split('.').pop()?.toLowerCase();
    if (!acceptedTypes.includes(fileExtension)) {
      return `File type ${fileExtension} is not supported. Accepted types: ${acceptedTypes.join(', ')}`;
    }

    // Check file size
    if (file.size > maxFileSize) {
      const maxSizeMB = Math.round(maxFileSize / (1024 * 1024));
      return `File size exceeds ${maxSizeMB}MB limit`;
    }

    // Additional validation for PDF files
    if (fileExtension === '.pdf') {
      // Basic PDF header check
      const reader = new FileReader();
      reader.onload = (e) => {
        const arrayBuffer = e.target?.result as ArrayBuffer;
        if (arrayBuffer) {
          const uint8Array = new Uint8Array(arrayBuffer.slice(0, 5));
          const header = String.fromCharCode.apply(null, Array.from(uint8Array));
          if (!header.startsWith('%PDF')) {
            console.warn('File may not be a valid PDF - missing PDF header');
          }
        }
      };
      reader.readAsArrayBuffer(file.slice(0, 5));
    }

    return null;
  }, [acceptedTypes, maxFileSize]);

  const handleFiles = useCallback((fileList: FileList | null) => {
    if (!fileList) return;

    const files = Array.from(fileList);
    const validFiles: File[] = [];
    const errors: string[] = [];

    files.forEach(file => {
      const error = validateFile(file);
      if (error) {
        errors.push(`${file.name}: ${error}`);
      } else {
        validFiles.push(file);
      }
    });

    if (errors.length > 0) {
      setError(errors.join('\n'));
    } else {
      setError(null);
    }

    if (validFiles.length > 0) {
      onFilesAdded(validFiles);
    }
  }, [validateFile, onFilesAdded]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!disabled) {
      setIsDragOver(true);
    }
  }, [disabled]);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);

    if (disabled) return;

    const files = e.dataTransfer.files;
    handleFiles(files);
  }, [disabled, handleFiles]);

  const handleFileInput = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    handleFiles(e.target.files);
    // Reset input value to allow selecting the same file again
    e.target.value = '';
  }, [handleFiles]);

  const handleClick = useCallback(() => {
    if (disabled) return;
    
    const input = document.createElement('input');
    input.type = 'file';
    input.multiple = true;
    input.accept = acceptedTypes.join(',');
    input.onchange = (e) => handleFileInput(e as any);
    input.click();
  }, [disabled, acceptedTypes, handleFileInput]);

  return (
    <Box>
      <Paper
        elevation={isDragOver ? 8 : 2}
        sx={{
          p: 4,
          textAlign: 'center',
          cursor: disabled ? 'not-allowed' : 'pointer',
          border: `2px dashed ${
            isDragOver 
              ? theme.palette.primary.main 
              : alpha(theme.palette.primary.main, 0.3)
          }`,
          backgroundColor: isDragOver 
            ? alpha(theme.palette.primary.main, 0.05)
            : 'transparent',
          transition: 'all 0.3s ease',
          opacity: disabled ? 0.6 : 1,
          '&:hover': disabled ? {} : {
            backgroundColor: alpha(theme.palette.primary.main, 0.02),
            borderColor: theme.palette.primary.main,
          }
        }}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={handleClick}
      >
        <CloudUploadIcon 
          sx={{ 
            fontSize: 64, 
            color: isDragOver ? 'primary.main' : 'text.secondary',
            mb: 2 
          }} 
        />
        
        <Typography variant="h6" gutterBottom>
          {isDragOver ? 'Drop files here' : 'Drag & drop files here'}
        </Typography>
        
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          or click to browse files
        </Typography>
        
        <Button
          variant="outlined"
          startIcon={<DescriptionIcon />}
          disabled={disabled}
          sx={{ mb: 2 }}
        >
          Choose Files
        </Button>
        
        <Typography variant="caption" display="block" color="text.secondary">
          Supported formats: {acceptedTypes.join(', ')}
        </Typography>
        
        <Typography variant="caption" display="block" color="text.secondary">
          Maximum file size: {Math.round(maxFileSize / (1024 * 1024))}MB
        </Typography>
      </Paper>

      {error && (
        <Paper 
          elevation={1} 
          sx={{ 
            p: 2, 
            mt: 2, 
            backgroundColor: alpha(theme.palette.error.main, 0.1),
            border: `1px solid ${alpha(theme.palette.error.main, 0.3)}`
          }}
        >
          <Typography variant="body2" color="error" sx={{ whiteSpace: 'pre-line' }}>
            {error}
          </Typography>
        </Paper>
      )}
    </Box>
  );
};

export default FileDropZone;
