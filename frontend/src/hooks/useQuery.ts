import { useState, useCallback } from 'react';
import { queryApi } from '../services/api';
import { QueryRequest, QueryResult, QueryFilters } from '../types/api';

export interface QueryState {
  isLoading: boolean;
  results: QueryResult[];
  filteredResults: QueryResult[];
  error: string | null;
  lastQuery: string;
  hasSearched: boolean;
  pagination: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
  };
  filters: QueryFilters;
}

export const useQuery = () => {
  const [state, setState] = useState<QueryState>({
    isLoading: false,
    results: [],
    filteredResults: [],
    error: null,
    lastQuery: '',
    hasSearched: false,
    pagination: {
      page: 1,
      pageSize: 10,
      total: 0,
      totalPages: 0
    },
    filters: {}
  });

  const executeQuery = useCallback(async (question: string): Promise<void> => {
    if (!question.trim()) {
      setState(prev => ({ ...prev, error: 'Please enter a question' }));
      return;
    }

    setState(prev => ({
      ...prev,
      isLoading: true,
      error: null,
      lastQuery: question
    }));

    try {
      const request: QueryRequest = { question: question.trim() };
      const results = await queryApi.queryDocuments(request);

      setState(prev => ({
        ...prev,
        isLoading: false,
        results,
        filteredResults: results,
        hasSearched: true,
        error: null,
        pagination: {
          ...prev.pagination,
          page: 1,
          total: results.length,
          totalPages: Math.ceil(results.length / prev.pagination.pageSize)
        }
      }));
    } catch (error: any) {
      setState(prev => ({
        ...prev,
        isLoading: false,
        error: error.response?.data?.detail || error.message || 'Query failed',
        results: [],
        filteredResults: [],
        hasSearched: true
      }));
    }
  }, []);

  // Helper function for intelligent search
  const intelligentMatch = useCallback((text: string, searchTerm: string): boolean => {
    if (!text || !searchTerm) return true;

    const textLower = text.toLowerCase();
    const searchLower = searchTerm.toLowerCase();

    // Direct substring match
    if (textLower.includes(searchLower)) return true;

    // Word boundary matches (partial word matching)
    const searchWords = searchLower.split(/\s+/).filter(word => word.length > 0);
    const textWords = textLower.split(/\s+/);

    // Check if all search words have partial matches in text
    return searchWords.every(searchWord =>
      textWords.some(textWord =>
        textWord.includes(searchWord) || searchWord.includes(textWord)
      )
    );
  }, []);

  // Helper function for abbreviation and full name matching
  const smartAgreementMatch = useCallback((agreementType: string, searchTerm: string): boolean => {
    if (!agreementType || !searchTerm) return true;

    const agreementLower = agreementType.toLowerCase();
    const searchLower = searchTerm.toLowerCase();

    // Direct match
    if (intelligentMatch(agreementType, searchTerm)) return true;

    // Common abbreviations and full names
    const abbreviationMap: { [key: string]: string[] } = {
      'nda': ['non-disclosure agreement', 'confidentiality agreement', 'non disclosure agreement'],
      'msa': ['master service agreement', 'master services agreement'],
      'sla': ['service level agreement', 'service-level agreement'],
      'sow': ['statement of work', 'statement-of-work'],
      'psa': ['professional services agreement', 'professional service agreement'],
      'non-disclosure agreement': ['nda', 'confidentiality agreement'],
      'master service agreement': ['msa', 'master services agreement'],
      'service level agreement': ['sla', 'service-level agreement'],
      'statement of work': ['sow', 'statement-of-work'],
      'professional services agreement': ['psa', 'professional service agreement']
    };

    // Check if search term matches any abbreviation or full name
    const searchVariants = abbreviationMap[searchLower] || [];
    return searchVariants.some(variant =>
      agreementLower.includes(variant) || variant.includes(searchLower)
    );
  }, [intelligentMatch]);

  // Helper function for jurisdiction matching
  const smartJurisdictionMatch = useCallback((jurisdiction: string, searchTerm: string): boolean => {
    if (!jurisdiction || !searchTerm) return true;

    const jurisdictionLower = jurisdiction.toLowerCase();
    const searchLower = searchTerm.toLowerCase();

    // Direct match
    if (intelligentMatch(jurisdiction, searchTerm)) return true;

    // Common jurisdiction abbreviations and full names
    const jurisdictionMap: { [key: string]: string[] } = {
      'uae': ['united arab emirates', 'emirates'],
      'us': ['united states', 'usa', 'america', 'united states of america'],
      'uk': ['united kingdom', 'britain', 'great britain', 'england'],
      'united arab emirates': ['uae', 'emirates'],
      'united states': ['us', 'usa', 'america'],
      'united kingdom': ['uk', 'britain', 'great britain']
    };

    const searchVariants = jurisdictionMap[searchLower] || [];
    return searchVariants.some(variant =>
      jurisdictionLower.includes(variant) || variant.includes(searchLower)
    );
  }, [intelligentMatch]);

  const applyFilters = useCallback((filters: QueryFilters) => {
    setState(prev => {
      let filtered = [...prev.results];

      // Apply document name filter with intelligent search
      if (filters.documentName) {
        filtered = filtered.filter(item =>
          intelligentMatch(item.document || '', filters.documentName!) ||
          intelligentMatch(item.original_filename || '', filters.documentName!)
        );
      }

      // Apply agreement type filter with smart matching
      if (filters.agreementType) {
        filtered = filtered.filter(item =>
          smartAgreementMatch(item.agreement_type || '', filters.agreementType!)
        );
      }

      // Apply governing law filter with smart matching
      if (filters.governingLaw) {
        filtered = filtered.filter(item =>
          smartJurisdictionMatch(item.governing_law || '', filters.governingLaw!)
        );
      }

      // Apply industry sector filter with intelligent search
      if (filters.industrySector) {
        filtered = filtered.filter(item =>
          intelligentMatch(item.industry_sector || '', filters.industrySector!)
        );
      }

      // Apply geography filter with intelligent search
      if (filters.geography) {
        filtered = filtered.filter(item =>
          item.geography?.some(geo =>
            intelligentMatch(geo, filters.geography!) ||
            smartJurisdictionMatch(geo, filters.geography!)
          )
        );
      }

      return {
        ...prev,
        filteredResults: filtered,
        filters,
        pagination: {
          ...prev.pagination,
          page: 1,
          total: filtered.length,
          totalPages: Math.ceil(filtered.length / prev.pagination.pageSize)
        }
      };
    });
  }, [intelligentMatch, smartAgreementMatch, smartJurisdictionMatch]);

  const changePage = useCallback((newPage: number) => {
    setState(prev => ({
      ...prev,
      pagination: {
        ...prev.pagination,
        page: newPage
      }
    }));
  }, []);

  const changePageSize = useCallback((newPageSize: number) => {
    setState(prev => ({
      ...prev,
      pagination: {
        page: 1,
        pageSize: newPageSize,
        total: prev.filteredResults.length,
        totalPages: Math.ceil(prev.filteredResults.length / newPageSize)
      }
    }));
  }, []);

  const clearResults = useCallback(() => {
    setState({
      isLoading: false,
      results: [],
      filteredResults: [],
      error: null,
      lastQuery: '',
      hasSearched: false,
      pagination: {
        page: 1,
        pageSize: 10,
        total: 0,
        totalPages: 0
      },
      filters: {}
    });
  }, []);

  const clearError = useCallback(() => {
    setState(prev => ({ ...prev, error: null }));
  }, []);

  const clearFilters = useCallback(() => {
    setState(prev => ({
      ...prev,
      filteredResults: prev.results,
      filters: {},
      pagination: {
        ...prev.pagination,
        page: 1,
        total: prev.results.length,
        totalPages: Math.ceil(prev.results.length / prev.pagination.pageSize)
      }
    }));
  }, []);

  // Get paginated results
  const getPaginatedResults = useCallback(() => {
    const { page, pageSize } = state.pagination;
    const startIndex = (page - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    return state.filteredResults.slice(startIndex, endIndex);
  }, [state.filteredResults, state.pagination]);

  return {
    ...state,
    executeQuery,
    applyFilters,
    changePage,
    changePageSize,
    clearResults,
    clearError,
    clearFilters,
    getPaginatedResults
  };
};
