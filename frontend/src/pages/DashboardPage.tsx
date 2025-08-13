import React, { useRef } from 'react';
import {
  Container,
  Typography,
  Box,
  Grid,
  Card,
  CardContent,
  Alert,
  Snackbar,
  Button,
  CircularProgress,
  Chip
} from '@mui/material';
import {
  Refresh as RefreshIcon,
  Dashboard as DashboardIcon,
  TrendingUp as TrendingUpIcon,
  Description as DocumentIcon,
  CheckCircle as CheckCircleIcon,
  Error as ErrorIcon
} from '@mui/icons-material';
import { useDashboard } from '../hooks/useDashboard';
import { AgreementTypesChart, JurisdictionsPieChart, CoverageTable } from '../components/charts';
import { DashboardExportControls } from '../components/export';

const DashboardPage: React.FC = () => {
  const { data, isLoading, error, lastUpdated, refetch, clearError } = useDashboard();
  const dashboardRef = useRef<HTMLDivElement>(null);

  const formatLastUpdated = (date: Date | null) => {
    if (!date) return 'Never';
    return new Intl.DateTimeFormat('en-US', {
      dateStyle: 'short',
      timeStyle: 'short'
    }).format(date);
  };

  const getProcessingStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'completed': return 'success';
      case 'failed': return 'error';
      case 'processing': return 'warning';
      default: return 'default';
    }
  };

  const getProcessingStatusIcon = (status: string) => {
    switch (status.toLowerCase()) {
      case 'completed': return <CheckCircleIcon fontSize="small" />;
      case 'failed': return <ErrorIcon fontSize="small" />;
      default: return <CircularProgress size={16} />;
    }
  };

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <DashboardIcon color="primary" sx={{ fontSize: 32 }} />
            <Typography variant="h3" component="h1">
              Dashboard
            </Typography>
          </Box>

          <Box sx={{ display: 'flex', gap: 2 }}>
            <DashboardExportControls
              data={data}
              dashboardRef={dashboardRef}
              disabled={isLoading}
            />
            <Button
              variant="outlined"
              startIcon={isLoading ? <CircularProgress size={20} /> : <RefreshIcon />}
              onClick={refetch}
              disabled={isLoading}
            >
              {isLoading ? 'Refreshing...' : 'Refresh'}
            </Button>
          </Box>
        </Box>
        
        <Typography variant="h6" color="text.secondary">
          Document processing insights and analytics
        </Typography>
        
        <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
          Last updated: {formatLastUpdated(lastUpdated)}
        </Typography>
      </Box>

      {/* Summary Cards */}
      {data && (
        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <DocumentIcon color="primary" />
                  <Typography variant="h6" color="primary">
                    {data.total_documents}
                  </Typography>
                </Box>
                <Typography variant="body2" color="text.secondary">
                  Total Documents
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <TrendingUpIcon color="success" />
                  <Typography variant="h6" color="success.main">
                    {Object.keys(data.agreement_types).length}
                  </Typography>
                </Box>
                <Typography variant="body2" color="text.secondary">
                  Agreement Types
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <TrendingUpIcon color="info" />
                  <Typography variant="h6" color="info.main">
                    {Object.keys(data.jurisdictions).length}
                  </Typography>
                </Box>
                <Typography variant="body2" color="text.secondary">
                  Jurisdictions
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <TrendingUpIcon color="warning" />
                  <Typography variant="h6" color="warning.main">
                    {Object.keys(data.industries).length}
                  </Typography>
                </Box>
                <Typography variant="body2" color="text.secondary">
                  Industries
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}

      {/* Processing Status */}
      {data && data.processing_status && (
        <Card sx={{ mb: 4 }}>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Processing Status
            </Typography>
            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
              {Object.entries(data.processing_status).map(([status, count]) => (
                <Chip
                  key={status}
                  icon={getProcessingStatusIcon(status)}
                  label={`${status}: ${count}`}
                  color={getProcessingStatusColor(status) as any}
                  variant="outlined"
                />
              ))}
            </Box>
          </CardContent>
        </Card>
      )}

      {/* Charts and Table */}
      {data ? (
        <Box ref={dashboardRef}>
          <Grid container spacing={3}>
            {/* Bar Chart - Agreement Types */}
            <Grid item xs={12} lg={6}>
              <AgreementTypesChart
                data={data.agreement_types}
                isLoading={isLoading}
              />
            </Grid>

            {/* Pie Chart - Jurisdictions */}
            <Grid item xs={12} lg={6}>
              <JurisdictionsPieChart
                data={data.jurisdictions}
                isLoading={isLoading}
              />
            </Grid>

            {/* Table - Industry and Geographic Coverage */}
            <Grid item xs={12}>
              <CoverageTable
                industries={data.industries}
                geography={data.geography_summary}
                isLoading={isLoading}
              />
            </Grid>
          </Grid>
        </Box>
      ) : !isLoading && (
        <Card>
          <CardContent sx={{ textAlign: 'center', py: 8 }}>
            <Typography variant="h6" color="text.secondary" gutterBottom>
              No dashboard data available
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              Upload and process some documents to see analytics
            </Typography>
            <Button variant="contained" onClick={refetch}>
              Try Again
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Loading State */}
      {isLoading && !data && (
        <Card>
          <CardContent sx={{ textAlign: 'center', py: 8 }}>
            <CircularProgress size={40} sx={{ mb: 2 }} />
            <Typography variant="h6" color="text.secondary">
              Loading dashboard data...
            </Typography>
          </CardContent>
        </Card>
      )}

      {/* Error Snackbar */}
      <Snackbar
        open={!!error}
        autoHideDuration={6000}
        onClose={clearError}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert 
          onClose={clearError} 
          severity="error" 
          sx={{ width: '100%' }}
        >
          {error}
        </Alert>
      </Snackbar>
    </Container>
  );
};

export default DashboardPage;
