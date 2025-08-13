import React, { useMemo, useCallback } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Typography,
  Chip,
  Box,
  Button,
  Tooltip,
  useTheme,
  alpha
} from '@mui/material';
import {
  Download as DownloadIcon,
  Description as DocumentIcon
} from '@mui/icons-material';
import { QueryResult } from '../../types/api';

interface QueryResultsTableProps {
  results: QueryResult[];
  query: string;
}

interface TableColumn {
  key: string;
  label: string;
  type: 'text' | 'array' | 'document' | 'actions';
}

const QueryResultsTable: React.FC<QueryResultsTableProps> = ({ results, query }) => {
  const theme = useTheme();

  // Helper functions defined outside useMemo to avoid hoisting issues
  const formatColumnLabel = useCallback((key: string): string => {
    return key
      .split('_')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  }, []);

  const getColumnType = useCallback((key: string, data: QueryResult[]): 'text' | 'array' | 'document' | 'actions' => {
    if (key === 'document') return 'document';
    if (key === 'geography') return 'array';

    // Check if any value for this key is an array
    const hasArrayValue = data.some(item => Array.isArray(item[key]));
    return hasArrayValue ? 'array' : 'text';
  }, []);

  // Dynamically determine columns based on the data
  const columns = useMemo((): TableColumn[] => {
    if (results.length === 0) return [];

    const allKeys = new Set<string>();
    results.forEach(result => {
      Object.keys(result).forEach(key => allKeys.add(key));
    });

    const columnOrder = ['document', 'agreement_type', 'governing_law', 'geography', 'industry_sector'];
    const orderedColumns: TableColumn[] = [];

    // Add columns in preferred order
    columnOrder.forEach(key => {
      if (allKeys.has(key)) {
        orderedColumns.push({
          key,
          label: formatColumnLabel(key),
          type: getColumnType(key, results)
        });
        allKeys.delete(key);
      }
    });

    // Add remaining columns
    Array.from(allKeys).forEach(key => {
      if (key !== 'document_id' && key !== 'download_url') { // Skip internal fields
        orderedColumns.push({
          key,
          label: formatColumnLabel(key),
          type: getColumnType(key, results)
        });
      }
    });

    // Always add actions column if we have any documents (assume they can be downloaded)
    if (results.length > 0) {
      orderedColumns.push({
        key: 'actions',
        label: 'Download',
        type: 'actions'
      });
    }

    return orderedColumns;
  }, [results, formatColumnLabel, getColumnType]);

  const renderCellContent = (value: any, column: TableColumn, row: QueryResult) => {
    switch (column.type) {
      case 'document':
        return (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <DocumentIcon color="primary" fontSize="small" />
            <Typography variant="body2" sx={{ fontWeight: 500 }}>
              {value}
            </Typography>
          </Box>
        );

      case 'array':
        if (Array.isArray(value) && value.length > 0) {
          return (
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
              {value.map((item, index) => (
                <Chip
                  key={index}
                  label={item}
                  size="small"
                  variant="outlined"
                  color="primary"
                />
              ))}
            </Box>
          );
        }
        return <Typography variant="body2" color="text.secondary">-</Typography>;

      case 'actions':
        // More flexible download availability check
        const hasDocumentId = !!(row.document_id);
        const hasDownloadUrl = !!(row.download_url);
        const hasDocumentName = !!(row.document || row.original_filename);

        // Enable download if we have any way to identify the document
        const canDownload = hasDocumentId || hasDownloadUrl || hasDocumentName;
        const filename = row.original_filename || row.document || 'document';



        return (
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Tooltip title={canDownload ? `Download ${filename}` : `No download info available`}>
              <span> {/* Wrapper span needed for disabled button tooltip */}
                <Button
                  size="small"
                  variant="outlined"
                  startIcon={<DownloadIcon />}
                  onClick={() => handleDownload(row)}
                  color="primary"
                  disabled={!canDownload}
                  sx={{ minWidth: 'auto' }}
                >
                  Download
                </Button>
              </span>
            </Tooltip>
          </Box>
        );

      case 'text':
      default:
        if (value === null || value === undefined || value === '') {
          return <Typography variant="body2" color="text.secondary">-</Typography>;
        }
        return (
          <Typography variant="body2">
            {String(value)}
          </Typography>
        );
    }
  };

  const handleDownload = async (row: QueryResult) => {
    try {
      const baseUrl = process.env.REACT_APP_API_URL || 'http://localhost:8000';

      // Determine download URL
      let downloadUrl: string;
      if (row.download_url) {
        // Use provided download URL
        downloadUrl = row.download_url.startsWith('http')
          ? row.download_url
          : `${baseUrl}${row.download_url}`;
      } else if (row.document_id) {
        // Construct download URL from document ID
        downloadUrl = `${baseUrl}/documents/${row.document_id}/download`;
      } else {
        throw new Error('No download URL or document ID available');
      }

      console.log(`Downloading: ${row.original_filename || row.document}`);

      // Fetch the file
      const response = await fetch(downloadUrl, {
        method: 'GET',
        headers: {
          'Accept': 'application/octet-stream, application/pdf, */*'
        }
      });

      if (!response.ok) {
        throw new Error(`Download failed: ${response.status} ${response.statusText}`);
      }

      // Get the blob and create download link
      const blob = await response.blob();

      if (blob.size === 0) {
        throw new Error('Downloaded file is empty');
      }

      const url = window.URL.createObjectURL(blob);

      // Use the original filename
      const filename = row.original_filename || row.document || 'document.pdf';

      // Create a temporary link and click it
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();

      // Cleanup
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);

      console.log(`Successfully downloaded: ${filename} (${blob.size} bytes)`);

    } catch (error) {
      console.error('Download failed:', error);
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
      alert(`Download failed: ${errorMessage}\n\nPlease check that the backend is running and the document exists.`);
    }
  };

  if (results.length === 0) {
    return (
      <Paper sx={{ p: 4, textAlign: 'center' }}>
        <Typography variant="h6" color="text.secondary">
          No results found
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
          Try rephrasing your question or check if documents have been uploaded
        </Typography>
      </Paper>
    );
  }

  return (
    <Paper elevation={1}>
      <Box sx={{ p: 2, borderBottom: `1px solid ${theme.palette.divider}` }}>
        <Typography variant="h6">
          Query Results ({results.length})
        </Typography>
        <Typography variant="body2" color="text.secondary">
          "{query}"
        </Typography>
      </Box>

      <TableContainer sx={{ maxHeight: 'none' }}>
        <Table stickyHeader>
          <TableHead>
            <TableRow>
              {columns.map((column) => (
                <TableCell
                  key={column.key}
                  sx={{
                    backgroundColor: alpha(theme.palette.primary.main, 0.05),
                    fontWeight: 600,
                    whiteSpace: 'nowrap'
                  }}
                >
                  {column.label}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {results.map((row, index) => (
              <TableRow
                key={index}
                hover
                sx={{
                  '&:nth-of-type(odd)': {
                    backgroundColor: alpha(theme.palette.action.hover, 0.5),
                  },
                }}
              >
                {columns.map((column) => (
                  <TableCell key={column.key} sx={{ verticalAlign: 'top' }}>
                    {renderCellContent(row[column.key], column, row)}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Paper>
  );
};

export default QueryResultsTable;
