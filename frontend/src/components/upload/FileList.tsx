import React from 'react';
import {
  Box,
  Paper,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  ListItemSecondaryAction,
  IconButton,
  LinearProgress,
  Typography,
  Chip,
  Tooltip,
  alpha,
  useTheme
} from '@mui/material';
import {
  Description as DescriptionIcon,
  PictureAsPdf as PdfIcon,
  Delete as DeleteIcon,
  CheckCircle as CheckCircleIcon,
  Error as ErrorIcon,
  Upload as UploadIcon
} from '@mui/icons-material';
import { FileWithProgress } from '../../types/api';

interface FileListProps {
  files: FileWithProgress[];
  onRemoveFile: (fileId: string) => void;
  disabled?: boolean;
}

const FileList: React.FC<FileListProps> = ({
  files,
  onRemoveFile,
  disabled = false
}) => {
  const theme = useTheme();

  const getFileIcon = (fileName: string) => {
    const extension = fileName.split('.').pop()?.toLowerCase();
    switch (extension) {
      case 'pdf':
        return <PdfIcon color="error" />;
      case 'docx':
      case 'doc':
        return <DescriptionIcon color="primary" />;
      default:
        return <DescriptionIcon />;
    }
  };

  const getStatusChip = (file: FileWithProgress) => {
    switch (file.status) {
      case 'pending':
        return (
          <Chip 
            label="Pending" 
            size="small" 
            color="default"
            icon={<UploadIcon />}
          />
        );
      case 'uploading':
        return (
          <Chip 
            label="Uploading" 
            size="small" 
            color="primary"
            icon={<UploadIcon />}
          />
        );
      case 'completed':
        return (
          <Chip 
            label="Completed" 
            size="small" 
            color="success"
            icon={<CheckCircleIcon />}
          />
        );
      case 'error':
        return (
          <Tooltip title={file.error || 'Upload failed'}>
            <Chip 
              label="Error" 
              size="small" 
              color="error"
              icon={<ErrorIcon />}
            />
          </Tooltip>
        );
      default:
        return null;
    }
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  if (files.length === 0) {
    return null;
  }

  return (
    <Paper elevation={1} sx={{ mt: 3 }}>
      <Box sx={{ p: 2, borderBottom: `1px solid ${theme.palette.divider}` }}>
        <Typography variant="h6">
          Selected Files ({files.length})
        </Typography>
      </Box>
      
      <List sx={{ maxHeight: 400, overflow: 'auto' }}>
        {files.map((file) => (
          <ListItem
            key={file.id}
            sx={{
              borderBottom: `1px solid ${alpha(theme.palette.divider, 0.5)}`,
              '&:last-child': {
                borderBottom: 'none'
              }
            }}
          >
            <ListItemIcon>
              {getFileIcon(file.name)}
            </ListItemIcon>
            
            <ListItemText
              primary={
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Typography variant="body1" noWrap sx={{ flex: 1 }}>
                    {file.name}
                  </Typography>
                  {getStatusChip(file)}
                </Box>
              }
              secondary={
                <Box>
                  <Typography variant="caption" color="text.secondary">
                    {formatFileSize(file.size)}
                  </Typography>
                  
                  {(file.status === 'uploading' || file.status === 'completed') && (
                    <Box sx={{ mt: 1 }}>
                      <LinearProgress
                        variant="determinate"
                        value={file.progress}
                        sx={{
                          height: 4,
                          borderRadius: 2,
                          backgroundColor: alpha(theme.palette.primary.main, 0.1),
                          '& .MuiLinearProgress-bar': {
                            borderRadius: 2,
                            backgroundColor: file.status === 'completed' 
                              ? theme.palette.success.main 
                              : theme.palette.primary.main
                          }
                        }}
                      />
                      <Typography variant="caption" color="text.secondary">
                        {file.progress}%
                      </Typography>
                    </Box>
                  )}
                  
                  {file.error && (
                    <Typography 
                      variant="caption" 
                      color="error" 
                      sx={{ display: 'block', mt: 0.5 }}
                    >
                      {file.error}
                    </Typography>
                  )}
                  
                  {file.documentResponse && (
                    <Typography 
                      variant="caption" 
                      color="success.main" 
                      sx={{ display: 'block', mt: 0.5 }}
                    >
                      Document ID: {file.documentResponse.id}
                    </Typography>
                  )}
                </Box>
              }
            />
            
            <ListItemSecondaryAction>
              <IconButton
                edge="end"
                onClick={() => onRemoveFile(file.id)}
                disabled={disabled || file.status === 'uploading'}
                size="small"
              >
                <DeleteIcon />
              </IconButton>
            </ListItemSecondaryAction>
          </ListItem>
        ))}
      </List>
    </Paper>
  );
};

export default FileList;
