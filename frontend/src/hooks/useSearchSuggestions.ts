import { useState, useCallback, useMemo } from 'react';
import { useDebounce } from './useDebounce';

export interface SearchSuggestion {
  id: string;
  text: string;
  category: 'example' | 'recent' | 'template';
  description?: string;
}

export const useSearchSuggestions = () => {
  const [recentQueries, setRecentQueries] = useState<string[]>([]);
  const [isOpen, setIsOpen] = useState(false);

  // Predefined example queries and templates
  const exampleQueries = useMemo(() => [
    {
      id: 'ex1',
      text: 'Which agreements are governed by UAE law?',
      category: 'example' as const,
      description: 'Find documents by governing law'
    },
    {
      id: 'ex2',
      text: 'Show me all NDAs',
      category: 'example' as const,
      description: 'Filter by agreement type'
    },
    {
      id: 'ex3',
      text: 'Find technology sector agreements',
      category: 'example' as const,
      description: 'Search by industry sector'
    },
    {
      id: 'ex4',
      text: 'What documents mention Brazil?',
      category: 'example' as const,
      description: 'Search by geography'
    },
    {
      id: 'ex5',
      text: 'List all master service agreements',
      category: 'example' as const,
      description: 'Find MSAs'
    },
    {
      id: 'ex6',
      text: 'Which contracts are in the oil and gas industry?',
      category: 'example' as const,
      description: 'Industry-specific search'
    }
  ], []);

  const queryTemplates = useMemo(() => [
    {
      id: 'tmpl1',
      text: 'Which agreements are governed by [COUNTRY] law?',
      category: 'template' as const,
      description: 'Template for jurisdiction queries'
    },
    {
      id: 'tmpl2',
      text: 'Show me all [AGREEMENT_TYPE]',
      category: 'template' as const,
      description: 'Template for agreement type queries'
    },
    {
      id: 'tmpl3',
      text: 'Find [INDUSTRY] sector agreements',
      category: 'template' as const,
      description: 'Template for industry queries'
    },
    {
      id: 'tmpl4',
      text: 'What documents mention [LOCATION]?',
      category: 'template' as const,
      description: 'Template for geography queries'
    }
  ], []);

  const getSuggestions = useCallback((query: string): SearchSuggestion[] => {
    if (!query || query.length < 2) {
      // Show recent queries and examples when no query
      const recent = recentQueries.slice(0, 3).map((q, index) => ({
        id: `recent-${index}`,
        text: q,
        category: 'recent' as const,
        description: 'Recent query'
      }));

      return [...recent, ...exampleQueries.slice(0, 4)];
    }

    const queryLower = query.toLowerCase();
    const suggestions: SearchSuggestion[] = [];

    // Add matching examples
    const matchingExamples = exampleQueries.filter(example =>
      example.text.toLowerCase().includes(queryLower) ||
      example.description?.toLowerCase().includes(queryLower)
    );
    suggestions.push(...matchingExamples);

    // Add matching recent queries
    const matchingRecent = recentQueries
      .filter(recent => recent.toLowerCase().includes(queryLower))
      .slice(0, 3)
      .map((q, index) => ({
        id: `recent-match-${index}`,
        text: q,
        category: 'recent' as const,
        description: 'Recent query'
      }));
    suggestions.push(...matchingRecent);

    // Add relevant templates
    const matchingTemplates = queryTemplates.filter(template =>
      template.text.toLowerCase().includes(queryLower) ||
      template.description?.toLowerCase().includes(queryLower)
    );
    suggestions.push(...matchingTemplates);

    // Remove duplicates and limit results
    const uniqueSuggestions = suggestions.filter((suggestion, index, self) =>
      index === self.findIndex(s => s.text === suggestion.text)
    );

    return uniqueSuggestions.slice(0, 8);
  }, [recentQueries]);

  const addRecentQuery = useCallback((query: string) => {
    if (!query.trim()) return;
    
    setRecentQueries(prev => {
      const filtered = prev.filter(q => q !== query);
      return [query, ...filtered].slice(0, 10); // Keep last 10 queries
    });
  }, []);

  const clearRecentQueries = useCallback(() => {
    setRecentQueries([]);
  }, []);

  return {
    getSuggestions,
    addRecentQuery,
    clearRecentQueries,
    isOpen,
    setIsOpen,
    recentQueries
  };
};
