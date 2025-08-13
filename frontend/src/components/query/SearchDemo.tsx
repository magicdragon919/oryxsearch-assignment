import React, { useState } from 'react';
import {
  Box,
  Paper,
  Typography,
  Alert,
  Chip,
  Stack
} from '@mui/material';
import SearchAsYouType from './SearchAsYouType';

/**
 * Demo component to showcase SearchAsYouType functionality
 * This can be used for testing and demonstration purposes
 */
const SearchDemo: React.FC = () => {
  const [query, setQuery] = useState('');
  const [lastSubmitted, setLastSubmitted] = useState<string>('');
  const [searchHistory, setSearchHistory] = useState<string[]>([]);

  const handleSearch = (searchQuery: string) => {
    console.log('Search executed:', searchQuery);
    setLastSubmitted(searchQuery);
    
    // Add to search history
    setSearchHistory(prev => {
      const filtered = prev.filter(q => q !== searchQuery);
      return [searchQuery, ...filtered].slice(0, 5);
    });
  };

  return (
    <Box sx={{ maxWidth: 800, mx: 'auto', p: 3 }}>
      <Typography variant="h4" gutterBottom>
        Search-as-You-Type Demo
      </Typography>
      
      <Alert severity="info" sx={{ mb: 3 }}>
        <Typography variant="body2">
          <strong>Try these features:</strong>
          <br />
          • Type to see suggestions appear
          • Use arrow keys to navigate suggestions
          • Auto-search triggers after 1.5 seconds of inactivity
          • Click on suggestions to select them
          • Recent queries are remembered
        </Typography>
      </Alert>

      <Paper elevation={2} sx={{ p: 3, mb: 3 }}>
        <Typography variant="h6" gutterBottom>
          Search Input
        </Typography>
        
        <SearchAsYouType
          value={query}
          onChange={setQuery}
          onSubmit={handleSearch}
          placeholder="Try typing 'UAE', 'NDA', or 'technology'..."
          label="Demo Search Query"
          autoSearch={true}
          autoSearchDelay={1500}
        />
      </Paper>

      {lastSubmitted && (
        <Paper elevation={1} sx={{ p: 2, mb: 2, bgcolor: 'success.light' }}>
          <Typography variant="subtitle2" color="success.contrastText">
            Last Search Executed:
          </Typography>
          <Typography variant="body1" color="success.contrastText" sx={{ fontWeight: 'bold' }}>
            "{lastSubmitted}"
          </Typography>
        </Paper>
      )}

      {searchHistory.length > 0 && (
        <Paper elevation={1} sx={{ p: 2 }}>
          <Typography variant="subtitle2" gutterBottom>
            Search History:
          </Typography>
          <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
            {searchHistory.map((historyQuery, index) => (
              <Chip
                key={index}
                label={historyQuery}
                size="small"
                variant="outlined"
                onClick={() => {
                  setQuery(historyQuery);
                  handleSearch(historyQuery);
                }}
                sx={{ mb: 1 }}
              />
            ))}
          </Stack>
        </Paper>
      )}

      <Box sx={{ mt: 3 }}>
        <Typography variant="h6" gutterBottom>
          Current State:
        </Typography>
        <Paper elevation={1} sx={{ p: 2, bgcolor: 'grey.50' }}>
          <Typography variant="body2" component="pre" sx={{ fontFamily: 'monospace' }}>
            {JSON.stringify({
              currentQuery: query,
              lastSubmitted: lastSubmitted,
              historyCount: searchHistory.length
            }, null, 2)}
          </Typography>
        </Paper>
      </Box>
    </Box>
  );
};

export default SearchDemo;
