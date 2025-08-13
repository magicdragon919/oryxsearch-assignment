import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell
} from 'recharts';
import {
  Paper,
  Typography,
  Box,
  useTheme
} from '@mui/material';
import {
  Description as DocumentIcon
} from '@mui/icons-material';

interface AgreementTypesChartProps {
  data: { [key: string]: number };
  isLoading?: boolean;
}

const AgreementTypesChart: React.FC<AgreementTypesChartProps> = ({ 
  data, 
  isLoading = false 
}) => {
  const theme = useTheme();

  // Transform data for recharts
  const chartData = Object.entries(data).map(([type, count]) => ({
    type,
    count,
    displayName: type || 'Unknown'
  }));

  // Color palette for bars
  const colors = [
    theme.palette.primary.main,
    theme.palette.secondary.main,
    theme.palette.success.main,
    theme.palette.warning.main,
    theme.palette.error.main,
    theme.palette.info.main,
  ];

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <Paper sx={{ p: 1, border: `1px solid ${theme.palette.divider}` }}>
          <Typography variant="body2">
            <strong>{label}</strong>
          </Typography>
          <Typography variant="body2" color="primary">
            Documents: {payload[0].value}
          </Typography>
        </Paper>
      );
    }
    return null;
  };

  if (isLoading) {
    return (
      <Paper elevation={2} sx={{ p: 3, height: 400 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
          <DocumentIcon color="primary" sx={{ mr: 1 }} />
          <Typography variant="h6">Agreement Types</Typography>
        </Box>
        <Box sx={{ 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'center', 
          height: 300 
        }}>
          <Typography variant="body2" color="text.secondary">
            Loading chart data...
          </Typography>
        </Box>
      </Paper>
    );
  }

  if (chartData.length === 0) {
    return (
      <Paper elevation={2} sx={{ p: 3, height: 400 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
          <DocumentIcon color="primary" sx={{ mr: 1 }} />
          <Typography variant="h6">Agreement Types</Typography>
        </Box>
        <Box sx={{ 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'center', 
          height: 300 
        }}>
          <Typography variant="body2" color="text.secondary">
            No agreement type data available
          </Typography>
        </Box>
      </Paper>
    );
  }

  return (
    <Paper elevation={2} sx={{ p: 3, height: 400 }} data-testid="agreement-types-chart">
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
        <DocumentIcon color="primary" sx={{ mr: 1 }} />
        <Typography variant="h6">Agreement Types</Typography>
      </Box>
      
      <ResponsiveContainer width="100%" height={300}>
        <BarChart
          data={chartData}
          margin={{
            top: 20,
            right: 30,
            left: 20,
            bottom: 60,
          }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke={theme.palette.divider} />
          <XAxis 
            dataKey="displayName" 
            angle={-45}
            textAnchor="end"
            height={80}
            interval={0}
            fontSize={12}
            stroke={theme.palette.text.secondary}
          />
          <YAxis 
            stroke={theme.palette.text.secondary}
            fontSize={12}
          />
          <Tooltip content={<CustomTooltip />} />
          <Bar 
            dataKey="count" 
            radius={[4, 4, 0, 0]}
          >
            {chartData.map((entry, index) => (
              <Cell 
                key={`cell-${index}`} 
                fill={colors[index % colors.length]} 
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
      
      <Box sx={{ mt: 1, textAlign: 'center' }}>
        <Typography variant="caption" color="text.secondary">
          Total: {chartData.reduce((sum, item) => sum + item.count, 0)} documents
        </Typography>
      </Box>
    </Paper>
  );
};

export default AgreementTypesChart;
