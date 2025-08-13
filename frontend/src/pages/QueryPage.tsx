import React, { useState } from 'react';
import {
  Container,
  Typography,
  Box,
  Button,
  Paper,
  Alert,
  Snackbar,
  CircularProgress
} from '@mui/material';
import {
  Search as SearchIcon,
  Clear as ClearIcon
} from '@mui/icons-material';
import {
  QueryResultsTable,
  QueryFilters,
  QueryPagination
} from '../components/query';
import SimpleSearchAsYouType from '../components/query/SimpleSearchAsYouType';
import { useQuery } from '../hooks/useQuery';

const QueryPage: React.FC = () => {
  const [question, setQuestion] = useState('');
  const {
    isLoading,
    results,
    filteredResults,
    error,
    lastQuery,
    hasSearched,
    pagination,
    filters,
    executeQuery,
    applyFilters,
    changePage,
    changePageSize,
    clearResults,
    clearError,
    clearFilters,
    getPaginatedResults
  } = useQuery();

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    await executeQuery(question);
  };

  const handleSearchAsYouType = async (query: string) => {
    await executeQuery(query);
  };

  const handleClear = () => {
    setQuestion('');
    clearResults();
  };

  const handleExampleQuery = (exampleQuestion: string) => {
    setQuestion(exampleQuestion);
  };

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      {/* Header */}
      <Box sx={{ mb: 4, textAlign: 'center' }}>
        <Typography variant="h3" component="h1" gutterBottom>
          Mass Interrogation
        </Typography>
        <Typography variant="h6" color="text.secondary">
          Ask questions about your documents in natural language
        </Typography>
      </Box>

      {/* Query Input with Search-as-you-type */}
      <Paper elevation={2} sx={{ p: 3, mb: 3 }}>
        <form onSubmit={handleSubmit}>
          <Box sx={{ display: 'flex', gap: 2, alignItems: 'flex-start' }}>
            <SimpleSearchAsYouType
              value={question}
              onChange={setQuestion}
              onSubmit={handleSearchAsYouType}
              disabled={isLoading}
              placeholder="e.g., Which agreements are governed by UAE law?"
              label="Ask a question about your documents"
            />
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              <Button
                type="submit"
                variant="contained"
                size="large"
                startIcon={isLoading ? <CircularProgress size={20} /> : <SearchIcon />}
                disabled={isLoading || !question.trim()}
                sx={{ minWidth: 120 }}
              >
                {isLoading ? 'Searching...' : 'Search'}
              </Button>
              <Button
                variant="outlined"
                size="large"
                startIcon={<ClearIcon />}
                onClick={handleClear}
                disabled={isLoading}
                sx={{ minWidth: 120 }}
              >
                Clear
              </Button>
            </Box>
          </Box>
        </form>
      </Paper>

      {/* Loading State */}
      {isLoading && (
        <Paper sx={{ p: 4, textAlign: 'center' }}>
          <CircularProgress size={40} sx={{ mb: 2 }} />
          <Typography variant="h6" color="text.secondary">
            Searching documents...
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Analyzing your question: "{question}"
          </Typography>
        </Paper>
      )}

      {/* Filters */}
      {hasSearched && !isLoading && results.length > 0 && (
        <QueryFilters
          filters={filters}
          onFiltersChange={applyFilters}
          onClearFilters={clearFilters}
          disabled={isLoading}
        />
      )}

      {/* Results */}
      {hasSearched && !isLoading && filteredResults.length > 0 && (
        <>
          <QueryResultsTable
            results={getPaginatedResults()}
            query={lastQuery}
          />
          <QueryPagination
            page={pagination.page}
            pageSize={pagination.pageSize}
            total={pagination.total}
            totalPages={pagination.totalPages}
            onPageChange={changePage}
            onPageSizeChange={changePageSize}
            disabled={isLoading}
          />
        </>
      )}

      {/* No Results Message */}
      {hasSearched && !isLoading && results.length === 0 && !error && (
        <Paper sx={{ p: 4, textAlign: 'center', mt: 3 }}>
          <Typography variant="h6" color="text.secondary" gutterBottom>
            No documents found
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Your query "{lastQuery}" didn't match any documents.
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
            Try rephrasing your question or check if documents have been uploaded and processed.
          </Typography>
        </Paper>
      )}

      {/* No Filtered Results Message */}
      {hasSearched && !isLoading && results.length > 0 && filteredResults.length === 0 && (
        <Paper sx={{ p: 4, textAlign: 'center', mt: 3 }}>
          <Typography variant="h6" color="text.secondary" gutterBottom>
            No results match your filters
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Found {results.length} documents for "{lastQuery}", but none match your current filters.
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
            Try adjusting or clearing your filters to see more results.
          </Typography>
        </Paper>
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

export default QueryPage;
