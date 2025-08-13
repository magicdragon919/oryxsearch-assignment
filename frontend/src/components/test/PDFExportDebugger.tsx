import React, { useRef, useState } from 'react';
import {
  Box,
  Button,
  Typography,
  Card,
  CardContent,
  Alert,
  Grid,
  Paper
} from '@mui/material';
import {
  PictureAsPdf as PdfIcon,
  BugReport as DebugIcon
} from '@mui/icons-material';
import { DashboardData } from '../../types/api';
import { AgreementTypesChart, JurisdictionsPieChart, CoverageTable } from '../charts';
import { ExportService } from '../../services/exportService';

// Mock data for testing
const mockData: DashboardData = {
  agreement_types: {
    "NDA": 6,
    "MSA": 3,
    "Service Agreement": 2,
    "License Agreement": 1
  },
  jurisdictions: {
    "Brazil": 6,
    "Germany": 1,
    "UAE": 3,
    "United States": 2
  },
  industries: {
    "Insurance": 2,
    "Technology": 4,
    "Oil & Gas": 3
  },
  total_documents: 13,
  processing_status: {
    "completed": 12,
    "failed": 1
  },
  geography_summary: {
    "Brazil": 6,
    "Rio de Janeiro": 6,
    "Hamburg": 2,
    "Germany": 1
  }
};

const PDFExportDebugger: React.FC = () => {
  const dashboardRef = useRef<HTMLDivElement>(null);
  const [isExporting, setIsExporting] = useState(false);
  const [debugInfo, setDebugInfo] = useState<string>('');

  const handleDebugExport = async () => {
    if (!dashboardRef.current) return;

    setIsExporting(true);
    setDebugInfo('Starting export...\n');

    try {
      // Get element dimensions
      const element = dashboardRef.current;
      const rect = element.getBoundingClientRect();
      
      const info = `
Dashboard Element Debug Info:
- Offset Width: ${element.offsetWidth}px
- Offset Height: ${element.offsetHeight}px
- Scroll Width: ${element.scrollWidth}px
- Scroll Height: ${element.scrollHeight}px
- Client Width: ${element.clientWidth}px
- Client Height: ${element.clientHeight}px
- Bounding Rect: ${rect.width}x${rect.height}
- Position: ${rect.left}, ${rect.top}

Attempting PDF export...
`;
      
      setDebugInfo(info);
      
      // Call the export function
      await ExportService.exportToPDF(mockData, element);
      
      setDebugInfo(prev => prev + '\n✅ PDF export completed successfully!');
      
    } catch (error) {
      setDebugInfo(prev => prev + `\n❌ PDF export failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <Card sx={{ mt: 3 }}>
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Typography variant="h6">
            🐛 PDF Export Debugger
          </Typography>
          
          <Button
            variant="contained"
            startIcon={isExporting ? <DebugIcon /> : <PdfIcon />}
            onClick={handleDebugExport}
            disabled={isExporting}
          >
            {isExporting ? 'Debugging...' : 'Debug PDF Export'}
          </Button>
        </Box>
        
        <Alert severity="info" sx={{ mb: 3 }}>
          This component helps debug PDF export issues by showing dashboard element dimensions 
          and testing the export functionality with controlled chart sizes.
        </Alert>

        {/* Debug Info Display */}
        {debugInfo && (
          <Paper sx={{ p: 2, mb: 3, backgroundColor: 'grey.100' }}>
            <Typography variant="subtitle2" gutterBottom>
              Debug Information:
            </Typography>
            <Typography variant="body2" component="pre" sx={{ fontSize: '0.75rem', whiteSpace: 'pre-wrap' }}>
              {debugInfo}
            </Typography>
          </Paper>
        )}

        {/* Test Dashboard Content */}
        <Box 
          ref={dashboardRef} 
          sx={{ 
            p: 2, 
            backgroundColor: 'background.paper',
            border: '2px dashed',
            borderColor: 'primary.main',
            borderRadius: 1
          }}
        >
          <Typography variant="h5" gutterBottom sx={{ textAlign: 'center', mb: 3 }}>
            Test Dashboard for PDF Export
          </Typography>
          
          <Grid container spacing={3}>
            {/* Summary Cards */}
            <Grid item xs={12}>
              <Grid container spacing={2}>
                <Grid item xs={3}>
                  <Card variant="outlined" sx={{ height: 100 }}>
                    <CardContent sx={{ textAlign: 'center', pt: 2 }}>
                      <Typography variant="h4" color="primary">
                        {mockData.total_documents}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Total Documents
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>
                <Grid item xs={3}>
                  <Card variant="outlined" sx={{ height: 100 }}>
                    <CardContent sx={{ textAlign: 'center', pt: 2 }}>
                      <Typography variant="h4" color="success.main">
                        {Object.keys(mockData.agreement_types).length}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Agreement Types
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>
                <Grid item xs={3}>
                  <Card variant="outlined" sx={{ height: 100 }}>
                    <CardContent sx={{ textAlign: 'center', pt: 2 }}>
                      <Typography variant="h4" color="info.main">
                        {Object.keys(mockData.jurisdictions).length}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Jurisdictions
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>
                <Grid item xs={3}>
                  <Card variant="outlined" sx={{ height: 100 }}>
                    <CardContent sx={{ textAlign: 'center', pt: 2 }}>
                      <Typography variant="h4" color="warning.main">
                        {Object.keys(mockData.industries).length}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Industries
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>
              </Grid>
            </Grid>

            {/* Charts - Fixed Height for Testing */}
            <Grid item xs={12} lg={6}>
              <Box sx={{ height: 400 }}>
                <AgreementTypesChart 
                  data={mockData.agreement_types} 
                  isLoading={false}
                />
              </Box>
            </Grid>
            
            <Grid item xs={12} lg={6}>
              <Box sx={{ height: 400 }}>
                <JurisdictionsPieChart 
                  data={mockData.jurisdictions} 
                  isLoading={false}
                />
              </Box>
            </Grid>
            
            <Grid item xs={12}>
              <Box sx={{ height: 400 }}>
                <CoverageTable 
                  industries={mockData.industries}
                  geography={mockData.geography_summary}
                  isLoading={false}
                />
              </Box>
            </Grid>
          </Grid>
        </Box>

        {/* Instructions */}
        <Box sx={{ mt: 3, p: 2, backgroundColor: 'info.light', borderRadius: 1 }}>
          <Typography variant="body2" color="info.contrastText">
            <strong>How to use:</strong>
            <br />
            1. Click "Debug PDF Export" to test the export functionality
            <br />
            2. Check the debug information for element dimensions
            <br />
            3. Review the generated PDF to see if charts are properly sized
            <br />
            4. The dashboard content above has fixed heights (400px) for consistent testing
          </Typography>
        </Box>
      </CardContent>
    </Card>
  );
};

export default PDFExportDebugger;
