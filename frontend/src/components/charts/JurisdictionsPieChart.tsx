import React from 'react';
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  Legend
} from 'recharts';
import {
  Paper,
  Typography,
  Box,
  useTheme
} from '@mui/material';
import {
  Gavel as LegalIcon
} from '@mui/icons-material';

interface JurisdictionsPieChartProps {
  data: { [key: string]: number };
  isLoading?: boolean;
}

const JurisdictionsPieChart: React.FC<JurisdictionsPieChartProps> = ({ 
  data, 
  isLoading = false 
}) => {
  const theme = useTheme();

  // Transform data for recharts
  const chartData = Object.entries(data).map(([jurisdiction, count]) => ({
    name: jurisdiction || 'Unknown',
    value: count,
    percentage: 0 // Will be calculated below
  }));

  // Calculate percentages
  const total = chartData.reduce((sum, item) => sum + item.value, 0);
  chartData.forEach(item => {
    item.percentage = total > 0 ? Math.round((item.value / total) * 100) : 0;
  });

  // Color palette for pie slices
  const colors = [
    theme.palette.primary.main,
    theme.palette.secondary.main,
    theme.palette.success.main,
    theme.palette.warning.main,
    theme.palette.error.main,
    theme.palette.info.main,
    '#8884d8',
    '#82ca9d',
    '#ffc658',
    '#ff7300',
    '#00ff00',
    '#0088fe'
  ];

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <Paper sx={{ p: 1, border: `1px solid ${theme.palette.divider}` }}>
          <Typography variant="body2">
            <strong>{data.name}</strong>
          </Typography>
          <Typography variant="body2" color="primary">
            Documents: {data.value} ({data.percentage}%)
          </Typography>
        </Paper>
      );
    }
    return null;
  };

  const CustomLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }: any) => {
    if (percent < 0.05) return null; // Don't show labels for slices < 5%
    
    const RADIAN = Math.PI / 180;
    const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
    const x = cx + radius * Math.cos(-midAngle * RADIAN);
    const y = cy + radius * Math.sin(-midAngle * RADIAN);

    return (
      <text 
        x={x} 
        y={y} 
        fill="white" 
        textAnchor={x > cx ? 'start' : 'end'} 
        dominantBaseline="central"
        fontSize={12}
        fontWeight="bold"
      >
        {`${(percent * 100).toFixed(0)}%`}
      </text>
    );
  };

  if (isLoading) {
    return (
      <Paper elevation={2} sx={{ p: 3, height: 400 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
          <LegalIcon color="primary" sx={{ mr: 1 }} />
          <Typography variant="h6">Governing Law Breakdown</Typography>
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
          <LegalIcon color="primary" sx={{ mr: 1 }} />
          <Typography variant="h6">Governing Law Breakdown</Typography>
        </Box>
        <Box sx={{ 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'center', 
          height: 300 
        }}>
          <Typography variant="body2" color="text.secondary">
            No jurisdiction data available
          </Typography>
        </Box>
      </Paper>
    );
  }

  return (
    <Paper elevation={2} sx={{ p: 3, height: 400 }} data-testid="jurisdictions-pie-chart">
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
        <LegalIcon color="primary" sx={{ mr: 1 }} />
        <Typography variant="h6">Governing Law Breakdown</Typography>
      </Box>
      
      <ResponsiveContainer width="100%" height={300}>
        <PieChart>
          <Pie
            data={chartData}
            cx="50%"
            cy="50%"
            labelLine={false}
            label={CustomLabel}
            outerRadius={80}
            fill="#8884d8"
            dataKey="value"
          >
            {chartData.map((entry, index) => (
              <Cell 
                key={`cell-${index}`} 
                fill={colors[index % colors.length]} 
              />
            ))}
          </Pie>
          <Tooltip content={<CustomTooltip />} />
          <Legend 
            verticalAlign="bottom" 
            height={36}
            formatter={(value, entry: any) => (
              <span style={{ color: entry.color }}>
                {value} ({entry.payload.value})
              </span>
            )}
          />
        </PieChart>
      </ResponsiveContainer>
      
      <Box sx={{ mt: 1, textAlign: 'center' }}>
        <Typography variant="caption" color="text.secondary">
          Total: {total} documents across {chartData.length} jurisdiction{chartData.length !== 1 ? 's' : ''}
        </Typography>
      </Box>
    </Paper>
  );
};

export default JurisdictionsPieChart;
