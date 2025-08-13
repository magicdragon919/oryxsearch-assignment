import React, { useState, useEffect } from 'react';
import {
  Box,
  TextField,
  Button,
  Grid,
  Paper,
  Typography,
  Collapse,
  IconButton,
  Chip
} from '@mui/material';
import {
  FilterList as FilterIcon,
  Clear as ClearIcon,
  ExpandMore as ExpandMoreIcon,
  ExpandLess as ExpandLessIcon
} from '@mui/icons-material';
import { QueryFilters as QueryFiltersType } from '../../types/api';

interface QueryFiltersProps {
  filters: QueryFiltersType;
  onFiltersChange: (filters: QueryFiltersType) => void;
  onClearFilters: () => void;
  disabled?: boolean;
}

const QueryFilters: React.FC<QueryFiltersProps> = ({
  filters,
  onFiltersChange,
  onClearFilters,
  disabled = false
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [localFilters, setLocalFilters] = useState<QueryFiltersType>(filters);

  useEffect(() => {
    setLocalFilters(filters);
  }, [filters]);

  const handleFilterChange = (field: keyof QueryFiltersType, value: string) => {
    const newFilters = {
      ...localFilters,
      [field]: value.trim() || undefined
    };
    setLocalFilters(newFilters);
  };

  const applyFilters = () => {
    onFiltersChange(localFilters);
  };

  const clearFilters = () => {
    setLocalFilters({});
    onClearFilters();
  };

  const hasActiveFilters = Object.values(filters).some(value => value && value.length > 0);
  const hasLocalChanges = JSON.stringify(localFilters) !== JSON.stringify(filters);

  const getActiveFiltersCount = () => {
    return Object.values(filters).filter(value => value && value.length > 0).length;
  };

  return (
    <Paper elevation={1} sx={{ mb: 3 }}>
      {/* Filter Header */}
      <Box
        sx={{
          p: 2,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          cursor: 'pointer',
          '&:hover': {
            backgroundColor: 'action.hover'
          }
        }}
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <FilterIcon color="primary" />
          <Typography variant="h6">
            Filters
          </Typography>
          {hasActiveFilters && (
            <Chip
              label={`${getActiveFiltersCount()} active`}
              size="small"
              color="primary"
              variant="outlined"
            />
          )}
        </Box>
        
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          {hasActiveFilters && (
            <Button
              size="small"
              startIcon={<ClearIcon />}
              onClick={(e) => {
                e.stopPropagation();
                clearFilters();
              }}
              disabled={disabled}
            >
              Clear All
            </Button>
          )}
          <IconButton size="small">
            {isExpanded ? <ExpandLessIcon /> : <ExpandMoreIcon />}
          </IconButton>
        </Box>
      </Box>

      {/* Filter Content */}
      <Collapse in={isExpanded}>
        <Box sx={{ p: 2, pt: 0 }}>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6} md={4}>
              <TextField
                fullWidth
                label="Document Name"
                placeholder="Smart search: contract, agreement, nda..."
                value={localFilters.documentName || ''}
                onChange={(e) => handleFilterChange('documentName', e.target.value)}
                disabled={disabled}
                size="small"
                helperText="Searches filename and original name intelligently"
              />
            </Grid>

            <Grid item xs={12} sm={6} md={4}>
              <TextField
                fullWidth
                label="Agreement Type"
                placeholder="NDA, MSA, Service Agreement..."
                value={localFilters.agreementType || ''}
                onChange={(e) => handleFilterChange('agreementType', e.target.value)}
                disabled={disabled}
                size="small"
                helperText="Understands abbreviations (NDA = Non-Disclosure Agreement)"
              />
            </Grid>

            <Grid item xs={12} sm={6} md={4}>
              <TextField
                fullWidth
                label="Governing Law"
                placeholder="UAE, US, United States, UK..."
                value={localFilters.governingLaw || ''}
                onChange={(e) => handleFilterChange('governingLaw', e.target.value)}
                disabled={disabled}
                size="small"
                helperText="Smart matching (UAE = United Arab Emirates)"
              />
            </Grid>

            <Grid item xs={12} sm={6} md={4}>
              <TextField
                fullWidth
                label="Industry Sector"
                placeholder="Technology, Oil & Gas, Healthcare..."
                value={localFilters.industrySector || ''}
                onChange={(e) => handleFilterChange('industrySector', e.target.value)}
                disabled={disabled}
                size="small"
                helperText="Partial word matching supported"
              />
            </Grid>

            <Grid item xs={12} sm={6} md={4}>
              <TextField
                fullWidth
                label="Geography"
                placeholder="Dubai, Brazil, Rio de Janeiro..."
                value={localFilters.geography || ''}
                onChange={(e) => handleFilterChange('geography', e.target.value)}
                disabled={disabled}
                size="small"
                helperText="Searches all geographic mentions"
              />
            </Grid>
            
            <Grid item xs={12} sm={6} md={4} sx={{ display: 'flex', alignItems: 'center' }}>
              <Box sx={{ display: 'flex', gap: 1, width: '100%' }}>
                <Button
                  variant="contained"
                  onClick={applyFilters}
                  disabled={disabled || !hasLocalChanges}
                  sx={{ flex: 1 }}
                >
                  Apply Filters
                </Button>
                <Button
                  variant="outlined"
                  onClick={clearFilters}
                  disabled={disabled || !hasActiveFilters}
                >
                  Clear
                </Button>
              </Box>
            </Grid>
          </Grid>

          {/* Active Filters Display */}
          {hasActiveFilters && (
            <Box sx={{ mt: 2, pt: 2, borderTop: '1px solid', borderColor: 'divider' }}>
              <Typography variant="subtitle2" gutterBottom>
                Active Filters:
              </Typography>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                {Object.entries(filters).map(([key, value]) => {
                  if (!value) return null;
                  return (
                    <Chip
                      key={key}
                      label={`${key.replace(/([A-Z])/g, ' $1').toLowerCase()}: ${value}`}
                      onDelete={() => {
                        const newFilters = { ...localFilters };
                        delete newFilters[key as keyof QueryFiltersType];
                        setLocalFilters(newFilters);
                        onFiltersChange(newFilters);
                      }}
                      size="small"
                      color="primary"
                      variant="outlined"
                      disabled={disabled}
                    />
                  );
                })}
              </Box>
            </Box>
          )}

          {/* Intelligent Search Help */}
          <Box sx={{ mt: 2, p: 2, backgroundColor: 'info.light', borderRadius: 1 }}>
            <Typography variant="body2" color="info.contrastText">
              <strong>💡 Intelligent Search:</strong> Filters use smart matching - try "NDA" to find "Non-Disclosure Agreement",
              "UAE" for "United Arab Emirates", or partial words like "tech" for "technology".
              No need for exact spelling!
            </Typography>
          </Box>
        </Box>
      </Collapse>
    </Paper>
  );
};

export default QueryFilters;
