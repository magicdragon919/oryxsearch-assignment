import React, { useState, useRef } from 'react';
import {
  TextField,
  Paper,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Typography,
  Box,
  Chip,
  ClickAwayListener,
  Popper,
  Fade
} from '@mui/material';
import {
  Search as SearchIcon,
  History as HistoryIcon,
  LightbulbOutlined as ExampleIcon,
} from '@mui/icons-material';

interface SearchSuggestion {
  id: string;
  text: string;
  category: 'example' | 'recent';
  description?: string;
}

interface SimpleSearchAsYouTypeProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: (query: string) => void;
  disabled?: boolean;
  placeholder?: string;
  label?: string;
}

const SimpleSearchAsYouType: React.FC<SimpleSearchAsYouTypeProps> = ({
  value,
  onChange,
  onSubmit,
  disabled = false,
  placeholder = "Ask a question about your documents...",
  label = "Search Query"
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const [recentQueries] = useState<string[]>([
    'Which agreements are governed by UAE law?',
    'Show me all NDAs',
    'Find technology sector agreements'
  ]);
  const textFieldRef = useRef<HTMLDivElement>(null);

  const exampleQueries: SearchSuggestion[] = [
    {
      id: 'ex1',
      text: 'Which agreements are governed by UAE law?',
      category: 'example',
      description: 'Find documents by governing law'
    },
    {
      id: 'ex2',
      text: 'Show me all NDAs',
      category: 'example',
      description: 'Filter by agreement type'
    },
    {
      id: 'ex3',
      text: 'Find technology sector agreements',
      category: 'example',
      description: 'Search by industry sector'
    },
    {
      id: 'ex4',
      text: 'What documents mention Brazil?',
      category: 'example',
      description: 'Search by geography'
    },
    {
      id: 'ex5',
      text: 'List all master service agreements',
      category: 'example',
      description: 'Find MSAs'
    }
  ];

  const getSuggestions = (): SearchSuggestion[] => {
    if (!value || value.length < 2) {
      // Show recent queries and examples when no query
      const recent = recentQueries.slice(0, 2).map((q, index) => ({
        id: `recent-${index}`,
        text: q,
        category: 'recent' as const,
        description: 'Recent query'
      }));
      
      return [...recent, ...exampleQueries.slice(0, 4)];
    }

    const queryLower = value.toLowerCase();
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

    return suggestions.slice(0, 6);
  };

  const suggestions = getSuggestions();
  const showSuggestions = isOpen && suggestions.length > 0;

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = event.target.value;
    onChange(newValue);
    setSelectedIndex(-1);
    setIsOpen(true);
  };

  const handleFocus = () => {
    setIsOpen(true);
  };

  const handleSuggestionClick = (suggestion: SearchSuggestion) => {
    onChange(suggestion.text);
    setIsOpen(false);
    onSubmit(suggestion.text);
  };

  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (!showSuggestions) {
      if (event.key === 'Enter') {
        event.preventDefault();
        if (value.trim()) {
          onSubmit(value);
          setIsOpen(false);
        }
      }
      return;
    }

    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        setSelectedIndex(prev => 
          prev < suggestions.length - 1 ? prev + 1 : 0
        );
        break;
      case 'ArrowUp':
        event.preventDefault();
        setSelectedIndex(prev => 
          prev > 0 ? prev - 1 : suggestions.length - 1
        );
        break;
      case 'Enter':
        event.preventDefault();
        if (selectedIndex >= 0 && selectedIndex < suggestions.length) {
          handleSuggestionClick(suggestions[selectedIndex]);
        } else if (value.trim()) {
          onSubmit(value);
          setIsOpen(false);
        }
        break;
      case 'Escape':
        setIsOpen(false);
        setSelectedIndex(-1);
        break;
    }
  };

  const getCategoryIcon = (category: SearchSuggestion['category']) => {
    switch (category) {
      case 'recent':
        return <HistoryIcon fontSize="small" />;
      case 'example':
        return <ExampleIcon fontSize="small" />;
      default:
        return <SearchIcon fontSize="small" />;
    }
  };

  const getCategoryColor = (category: SearchSuggestion['category']) => {
    switch (category) {
      case 'recent':
        return 'default';
      case 'example':
        return 'primary';
      default:
        return 'default';
    }
  };

  return (
    <ClickAwayListener onClickAway={() => setIsOpen(false)}>
      <Box sx={{ position: 'relative', width: '100%' }}>
        <TextField
          ref={textFieldRef}
          fullWidth
          multiline
          minRows={2}
          maxRows={4}
          label={label}
          placeholder={placeholder}
          value={value}
          onChange={handleInputChange}
          onFocus={handleFocus}
          onKeyDown={handleKeyDown}
          disabled={disabled}
          variant="outlined"
          InputProps={{
            endAdornment: value.trim().length > 0 && (
              <SearchIcon color="action" fontSize="small" />
            )
          }}
        />
        
        <Popper
          open={showSuggestions}
          anchorEl={textFieldRef.current}
          placement="bottom-start"
          style={{ width: textFieldRef.current?.offsetWidth, zIndex: 1300 }}
          transition
        >
          {({ TransitionProps }) => (
            <Fade {...TransitionProps} timeout={200}>
              <Paper
                elevation={8}
                sx={{
                  mt: 1,
                  maxHeight: 300,
                  overflow: 'auto',
                  border: '1px solid',
                  borderColor: 'divider'
                }}
              >
                <List dense>
                  {suggestions.map((suggestion, index) => (
                    <ListItem
                      key={suggestion.id}
                      button
                      selected={index === selectedIndex}
                      onClick={() => handleSuggestionClick(suggestion)}
                      sx={{
                        '&.Mui-selected': {
                          backgroundColor: 'action.selected'
                        }
                      }}
                    >
                      <ListItemIcon sx={{ minWidth: 36 }}>
                        {getCategoryIcon(suggestion.category)}
                      </ListItemIcon>
                      <ListItemText
                        primary={
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Typography variant="body2" sx={{ flex: 1 }}>
                              {suggestion.text}
                            </Typography>
                            <Chip
                              label={suggestion.category}
                              size="small"
                              color={getCategoryColor(suggestion.category)}
                              variant="outlined"
                            />
                          </Box>
                        }
                        secondary={suggestion.description}
                      />
                    </ListItem>
                  ))}
                </List>
              </Paper>
            </Fade>
          )}
        </Popper>
      </Box>
    </ClickAwayListener>
  );
};

export default SimpleSearchAsYouType;
