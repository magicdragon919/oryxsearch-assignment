import React, { useState } from 'react';
import {
  Paper,
  Typography,
  Box,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tabs,
  Tab,
  Chip,
  useTheme,
  alpha
} from '@mui/material';
import {
  Business as IndustryIcon,
  Public as GeographyIcon
} from '@mui/icons-material';

interface CoverageTableProps {
  industries: { [key: string]: number };
  geography: { [key: string]: number };
  isLoading?: boolean;
}

const CoverageTable: React.FC<CoverageTableProps> = ({ 
  industries, 
  geography, 
  isLoading = false 
}) => {
  const theme = useTheme();
  const [activeTab, setActiveTab] = useState(0);

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setActiveTab(newValue);
  };

  // Transform data for table display
  const industryData = Object.entries(industries)
    .map(([name, count]) => ({ name: name || 'Unknown', count }))
    .sort((a, b) => b.count - a.count);

  const geographyData = Object.entries(geography)
    .map(([name, count]) => ({ name: name || 'Unknown', count }))
    .sort((a, b) => b.count - a.count);

  const getPercentage = (count: number, total: number) => {
    return total > 0 ? Math.round((count / total) * 100) : 0;
  };

  const industryTotal = industryData.reduce((sum, item) => sum + item.count, 0);
  const geographyTotal = geographyData.reduce((sum, item) => sum + item.count, 0);

  const renderTableContent = (data: Array<{name: string, count: number}>, total: number, type: 'industry' | 'geography') => {
    if (isLoading) {
      return (
        <TableRow>
          <TableCell colSpan={3} sx={{ textAlign: 'center', py: 4 }}>
            <Typography variant="body2" color="text.secondary">
              Loading {type} data...
            </Typography>
          </TableCell>
        </TableRow>
      );
    }

    if (data.length === 0) {
      return (
        <TableRow>
          <TableCell colSpan={3} sx={{ textAlign: 'center', py: 4 }}>
            <Typography variant="body2" color="text.secondary">
              No {type} data available
            </Typography>
          </TableCell>
        </TableRow>
      );
    }

    return data.map((item, index) => {
      const percentage = getPercentage(item.count, total);
      const isTopItem = index < 3; // Highlight top 3 items
      
      return (
        <TableRow 
          key={item.name}
          sx={{
            backgroundColor: isTopItem ? alpha(theme.palette.primary.main, 0.05) : 'inherit',
            '&:hover': {
              backgroundColor: alpha(theme.palette.action.hover, 0.5),
            },
          }}
        >
          <TableCell>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Typography variant="body2" fontWeight={isTopItem ? 600 : 400}>
                {item.name}
              </Typography>
              {isTopItem && (
                <Chip 
                  label={`Top ${index + 1}`} 
                  size="small" 
                  color="primary" 
                  variant="outlined"
                />
              )}
            </Box>
          </TableCell>
          <TableCell align="center">
            <Typography variant="body2" fontWeight={isTopItem ? 600 : 400}>
              {item.count}
            </Typography>
          </TableCell>
          <TableCell align="center">
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Typography variant="body2" fontWeight={isTopItem ? 600 : 400}>
                {percentage}%
              </Typography>
              <Box
                sx={{
                  width: 60,
                  height: 8,
                  backgroundColor: alpha(theme.palette.primary.main, 0.1),
                  borderRadius: 4,
                  overflow: 'hidden'
                }}
              >
                <Box
                  sx={{
                    width: `${percentage}%`,
                    height: '100%',
                    backgroundColor: isTopItem ? theme.palette.primary.main : theme.palette.primary.light,
                    transition: 'width 0.3s ease'
                  }}
                />
              </Box>
            </Box>
          </TableCell>
        </TableRow>
      );
    });
  };

  return (
    <Paper elevation={2} sx={{ height: 400 }} data-testid="coverage-table">
      <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
        <Tabs value={activeTab} onChange={handleTabChange} aria-label="coverage tabs">
          <Tab
            icon={<IndustryIcon />}
            label="Industry Coverage"
            iconPosition="start"
            sx={{ minHeight: 48 }}
          />
          <Tab
            icon={<GeographyIcon />}
            label="Geographic Coverage"
            iconPosition="start"
            sx={{ minHeight: 48 }}
          />
        </Tabs>
      </Box>

      <Box sx={{ p: 2 }}>
        <Typography variant="h6" gutterBottom>
          {activeTab === 0 ? 'Industry Sectors' : 'Geographic Regions'}
        </Typography>
        
        <TableContainer sx={{ maxHeight: 280 }}>
          <Table stickyHeader size="small">
            <TableHead>
              <TableRow>
                <TableCell>
                  <Typography variant="subtitle2" fontWeight={600}>
                    {activeTab === 0 ? 'Industry' : 'Location'}
                  </Typography>
                </TableCell>
                <TableCell align="center">
                  <Typography variant="subtitle2" fontWeight={600}>
                    Documents
                  </Typography>
                </TableCell>
                <TableCell align="center">
                  <Typography variant="subtitle2" fontWeight={600}>
                    Distribution
                  </Typography>
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {activeTab === 0 
                ? renderTableContent(industryData, industryTotal, 'industry')
                : renderTableContent(geographyData, geographyTotal, 'geography')
              }
            </TableBody>
          </Table>
        </TableContainer>

        <Box sx={{ mt: 2, textAlign: 'center' }}>
          <Typography variant="caption" color="text.secondary">
            {activeTab === 0 
              ? `Total: ${industryTotal} documents across ${industryData.length} industry sector${industryData.length !== 1 ? 's' : ''}`
              : `Total: ${geographyTotal} documents across ${geographyData.length} geographic location${geographyData.length !== 1 ? 's' : ''}`
            }
          </Typography>
        </Box>
      </Box>
    </Paper>
  );
};

export default CoverageTable;
