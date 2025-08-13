import React, { useState } from 'react';
import {
  Box,
  Button,
  Typography,
  Card,
  CardContent,
  Alert,
  Grid
} from '@mui/material';
import { DashboardData } from '../../types/api';
import { AgreementTypesChart, JurisdictionsPieChart, CoverageTable } from '../charts';

// Mock data matching the API response format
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

const DashboardTestData: React.FC = () => {
  const [showCharts, setShowCharts] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleShowCharts = () => {
    setIsLoading(true);
    // Simulate loading
    setTimeout(() => {
      setIsLoading(false);
      setShowCharts(true);
    }, 1000);
  };

  const handleHideCharts = () => {
    setShowCharts(false);
  };

  return (
    <Card sx={{ mt: 3 }}>
      <CardContent>
        <Typography variant="h6" gutterBottom>
          🧪 Dashboard Test Component
        </Typography>
        
        <Alert severity="info" sx={{ mb: 2 }}>
          This component tests the dashboard charts and table with mock data that matches the API response format.
        </Alert>

        <Box sx={{ display: 'flex', gap: 1, mb: 3 }}>
          <Button 
            variant="contained" 
            onClick={handleShowCharts}
            disabled={isLoading}
          >
            {isLoading ? 'Loading...' : 'Show Dashboard Charts'}
          </Button>
          <Button 
            variant="outlined" 
            onClick={handleHideCharts}
            disabled={!showCharts}
          >
            Hide Charts
          </Button>
        </Box>

        {showCharts && (
          <Grid container spacing={3}>
            {/* Bar Chart - Agreement Types */}
            <Grid item xs={12} lg={6}>
              <AgreementTypesChart 
                data={mockDashboardData.agreement_types} 
                isLoading={isLoading}
              />
            </Grid>
            
            {/* Pie Chart - Jurisdictions */}
            <Grid item xs={12} lg={6}>
              <JurisdictionsPieChart 
                data={mockDashboardData.jurisdictions} 
                isLoading={isLoading}
              />
            </Grid>
            
            {/* Table - Industry and Geographic Coverage */}
            <Grid item xs={12}>
              <CoverageTable 
                industries={mockDashboardData.industries}
                geography={mockDashboardData.geography_summary}
                isLoading={isLoading}
              />
            </Grid>
          </Grid>
        )}

        {!showCharts && (
          <Typography variant="body2" color="text.secondary">
            Click "Show Dashboard Charts" to test the visualization components with mock data.
          </Typography>
        )}

        {/* Mock Data Display */}
        <Box sx={{ mt: 3, p: 2, backgroundColor: 'grey.50', borderRadius: 1 }}>
          <Typography variant="subtitle2" gutterBottom>
            Mock Data Structure:
          </Typography>
          <Typography variant="body2" component="pre" sx={{ fontSize: '0.75rem', overflow: 'auto' }}>
            {JSON.stringify(mockDashboardData, null, 2)}
          </Typography>
        </Box>
      </CardContent>
    </Card>
  );
};

export default DashboardTestData;
