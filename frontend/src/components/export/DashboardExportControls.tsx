import React, { useState } from 'react';
import {
  Box,
  Button,
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
  CircularProgress,
  Alert,
  Snackbar,
  Typography
} from '@mui/material';
import {
  Download as DownloadIcon,
  TableChart as CsvIcon,
  PictureAsPdf as PdfIcon,
  ExpandMore as ExpandMoreIcon
} from '@mui/icons-material';
import { DashboardData } from '../../types/api';
import { ExportService } from '../../services/exportService';

interface DashboardExportControlsProps {
  data: DashboardData | null;
  dashboardRef?: React.RefObject<HTMLDivElement>;
  disabled?: boolean;
}

const DashboardExportControls: React.FC<DashboardExportControlsProps> = ({
  data,
  dashboardRef,
  disabled = false
}) => {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [isExporting, setIsExporting] = useState(false);
  const [exportType, setExportType] = useState<'csv' | 'pdf' | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const open = Boolean(anchorEl);

  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleExportCSV = async () => {
    if (!data) return;

    try {
      setIsExporting(true);
      setExportType('csv');
      handleClose();

      ExportService.exportToCSV(data);
      
      setSuccess('CSV report downloaded successfully!');
    } catch (error) {
      console.error('CSV export failed:', error);
      setError('Failed to export CSV report. Please try again.');
    } finally {
      setIsExporting(false);
      setExportType(null);
    }
  };

  const handleExportPDF = async () => {
    if (!data) return;

    try {
      setIsExporting(true);
      setExportType('pdf');
      handleClose();

      // Get the dashboard element for chart capture
      const dashboardElement = dashboardRef?.current;
      
      await ExportService.exportToPDF(data, dashboardElement || undefined);
      
      setSuccess('PDF report downloaded successfully!');
    } catch (error) {
      console.error('PDF export failed:', error);
      setError('Failed to export PDF report. Please try again.');
    } finally {
      setIsExporting(false);
      setExportType(null);
    }
  };

  const clearMessages = () => {
    setError(null);
    setSuccess(null);
  };

  const canExport = !disabled && data && !isExporting;

  return (
    <>
      <Button
        variant="outlined"
        startIcon={
          isExporting ? (
            <CircularProgress size={20} />
          ) : (
            <DownloadIcon />
          )
        }
        endIcon={!isExporting ? <ExpandMoreIcon /> : undefined}
        onClick={handleClick}
        disabled={!canExport}
        sx={{ minWidth: 140 }}
      >
        {isExporting 
          ? `Exporting ${exportType?.toUpperCase()}...` 
          : 'Export Report'
        }
      </Button>

      <Menu
        anchorEl={anchorEl}
        open={open}
        onClose={handleClose}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'right',
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'right',
        }}
      >
        <MenuItem onClick={handleExportCSV} disabled={isExporting}>
          <ListItemIcon>
            <CsvIcon fontSize="small" color="success" />
          </ListItemIcon>
          <ListItemText>
            <Box>
              <Typography component="span" fontWeight={600}>
                Export as CSV
              </Typography>
              <Typography variant="caption" color="text.secondary" display="block">
                Data tables and summary
              </Typography>
            </Box>
          </ListItemText>
        </MenuItem>

        <MenuItem onClick={handleExportPDF} disabled={isExporting}>
          <ListItemIcon>
            <PdfIcon fontSize="small" color="error" />
          </ListItemIcon>
          <ListItemText>
            <Box>
              <Typography component="span" fontWeight={600}>
                Export as PDF
              </Typography>
              <Typography variant="caption" color="text.secondary" display="block">
                Full report with charts
              </Typography>
            </Box>
          </ListItemText>
        </MenuItem>
      </Menu>

      {/* Success Snackbar */}
      <Snackbar
        open={!!success}
        autoHideDuration={4000}
        onClose={clearMessages}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert 
          onClose={clearMessages} 
          severity="success" 
          sx={{ width: '100%' }}
        >
          {success}
        </Alert>
      </Snackbar>

      {/* Error Snackbar */}
      <Snackbar
        open={!!error}
        autoHideDuration={6000}
        onClose={clearMessages}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert 
          onClose={clearMessages} 
          severity="error" 
          sx={{ width: '100%' }}
        >
          {error}
        </Alert>
      </Snackbar>
    </>
  );
};

export default DashboardExportControls;
