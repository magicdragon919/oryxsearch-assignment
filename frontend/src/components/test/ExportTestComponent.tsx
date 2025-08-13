import React, { useRef } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Alert,
  Grid
} from '@mui/material';
import { DashboardData } from '../../types/api';
import { AgreementTypesChart, JurisdictionsPieChart, CoverageTable } from '../charts';
import { DashboardExportControls } from '../export';

// Mock data for testing exports
const mockDashboardData: DashboardData = {
  agreement_types: {
    "NDA": 6,
    "MSA": 3,
    "Service Agreement": 2,
    "License Agreement": 1,
    "Employment Contract": 1
  },
  jurisdictions: {
    "Brazil": 6,
    "Germany": 1,
    "UAE": 3,
    "United States": 2,
    "United Kingdom": 1
  },
  industries: {
    "Insurance": 2,
    "Technology": 4,
    "Oil & Gas": 3,
    "Healthcare": 2,
    "Finance": 2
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
    "Germany": 1,
    "Dubai": 3,
    "Abu Dhabi": 2,
    "California": 2,
    "London": 1
  }
};

const ExportTestComponent: React.FC = () => {
  const dashboardRef = useRef<HTMLDivElement>(null);

  return (
    <Card sx={{ mt: 3 }}>
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Typography variant="h6">
            🧪 Export Test Component
          </Typography>
          
          <DashboardExportControls 
            data={mockDashboardData}
            dashboardRef={dashboardRef}
          />
        </Box>
        
        <Alert severity="info" sx={{ mb: 3 }}>
          This component tests the CSV and PDF export functionality with mock dashboard data. 
          Click the "Export Report" button to test both formats.
        </Alert>

        {/* Mock Dashboard Content for Export Testing */}
        <Box ref={dashboardRef} sx={{ p: 2, backgroundColor: 'background.paper' }}>
          <Typography variant="h5" gutterBottom sx={{ textAlign: 'center', mb: 3 }}>
            Dashboard Report - Test Data
          </Typography>
          
          <Grid container spacing={3}>
            {/* Summary Cards */}
            <Grid item xs={12}>
              <Grid container spacing={2}>
                <Grid item xs={3}>
                  <Card variant="outlined">
                    <CardContent sx={{ textAlign: 'center' }}>
                      <Typography variant="h4" color="primary">
                        {mockDashboardData.total_documents}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Total Documents
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>
                <Grid item xs={3}>
                  <Card variant="outlined">
                    <CardContent sx={{ textAlign: 'center' }}>
                      <Typography variant="h4" color="success.main">
                        {Object.keys(mockDashboardData.agreement_types).length}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Agreement Types
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>
                <Grid item xs={3}>
                  <Card variant="outlined">
                    <CardContent sx={{ textAlign: 'center' }}>
                      <Typography variant="h4" color="info.main">
                        {Object.keys(mockDashboardData.jurisdictions).length}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Jurisdictions
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>
                <Grid item xs={3}>
                  <Card variant="outlined">
                    <CardContent sx={{ textAlign: 'center' }}>
                      <Typography variant="h4" color="warning.main">
                        {Object.keys(mockDashboardData.industries).length}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Industries
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>
              </Grid>
            </Grid>

            {/* Charts */}
            <Grid item xs={12} lg={6}>
              <AgreementTypesChart 
                data={mockDashboardData.agreement_types} 
                isLoading={false}
              />
            </Grid>
            
            <Grid item xs={12} lg={6}>
              <JurisdictionsPieChart 
                data={mockDashboardData.jurisdictions} 
                isLoading={false}
              />
            </Grid>
            
            <Grid item xs={12}>
              <CoverageTable 
                industries={mockDashboardData.industries}
                geography={mockDashboardData.geography_summary}
                isLoading={false}
              />
            </Grid>
          </Grid>
        </Box>

        {/* Export Information */}
        <Box sx={{ mt: 3, p: 2, backgroundColor: 'grey.50', borderRadius: 1 }}>
          <Typography variant="subtitle2" gutterBottom>
            Export Features:
          </Typography>
          <Typography variant="body2" component="ul" sx={{ pl: 2 }}>
            <li><strong>CSV Export:</strong> Includes all data tables with summary, agreement types, jurisdictions, industries, and geographic coverage</li>
            <li><strong>PDF Export:</strong> Full report with data tables and visual charts captured as images</li>
            <li><strong>Filename Format:</strong> dashboard-report-YYYY-MM-DD.csv/pdf</li>
            <li><strong>Data Included:</strong> All dashboard metrics with percentages and totals</li>
          </Typography>
        </Box>
      </CardContent>
    </Card>
  );
};

export default ExportTestComponent;
