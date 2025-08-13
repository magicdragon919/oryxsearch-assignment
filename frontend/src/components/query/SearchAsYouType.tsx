import React, { useState, useRef, useEffect } from 'react';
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
  Divider,
  ClickAwayListener,
  Popper,
  Fade
} from '@mui/material';
import {
  Search as SearchIcon,
  History as HistoryIcon,
  LightbulbOutlined as ExampleIcon,
  Code as TemplateIcon,
  TrendingUp as TrendingIcon,
  AutoAwesome as AutoSearchIcon
} from '@mui/icons-material';
import { useDebounce } from '../../hooks/useDebounce';
import { useSearchSuggestions, SearchSuggestion } from '../../hooks/useSearchSuggestions';

interface SearchAsYouTypeProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: (query: string) => void;
  disabled?: boolean;
  placeholder?: string;
  label?: string;
  autoSearch?: boolean;
  autoSearchDelay?: number;
}

const SearchAsYouType: React.FC<SearchAsYouTypeProps> = ({
  value,
  onChange,
  onSubmit,
  disabled = false,
  placeholder = "Ask a question about your documents...",
  label = "Search Query",
  autoSearch = true,
  autoSearchDelay = 1000
}) => {
  const [isFocused, setIsFocused] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const textFieldRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  
  const debouncedValue = useDebounce(value, autoSearchDelay);
  const {
    getSuggestions,
    addRecentQuery,
    isOpen,
    setIsOpen
  } = useSearchSuggestions();

  const suggestions = React.useMemo(() => getSuggestions(value), [getSuggestions, value]);
  const showSuggestions = isFocused && suggestions.length > 0 && isOpen;

  // Auto-search functionality - disabled to prevent infinite loops
  // TODO: Re-implement with better state management
  // useEffect(() => {
  //   if (autoSearch && debouncedValue && debouncedValue.trim().length > 3) {
  //     if (debouncedValue !== value) {
  //       onSubmit(debouncedValue);
  //       addRecentQuery(debouncedValue);
  //     }
  //   }
  // }, [debouncedValue, autoSearch]);

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = event.target.value;
    onChange(newValue);
    setSelectedIndex(-1);
    if (newValue.trim().length > 0) {
      setIsOpen(true);
    }
  };

  const handleFocus = () => {
    setIsFocused(true);
    setIsOpen(true);
  };

  const handleBlur = () => {
    setIsFocused(false);
    // Delay closing to allow for suggestion clicks
    setTimeout(() => setIsOpen(false), 150);
  };

  const handleSuggestionClick = (suggestion: SearchSuggestion) => {
    let queryText = suggestion.text;
    
    // Handle template suggestions by removing placeholder brackets
    if (suggestion.category === 'template') {
      queryText = suggestion.text.replace(/\[.*?\]/g, '___');
    }
    
    onChange(queryText);
    setIsOpen(false);
    setIsFocused(false);
    
    // Submit immediately for non-template suggestions
    if (suggestion.category !== 'template') {
      onSubmit(queryText);
      addRecentQuery(queryText);
    }
  };

  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (!showSuggestions) {
      if (event.key === 'Enter') {
        event.preventDefault();
        if (value.trim()) {
          onSubmit(value);
          addRecentQuery(value);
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
          addRecentQuery(value);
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
      case 'template':
        return <TemplateIcon fontSize="small" />;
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
      case 'template':
        return 'secondary';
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
          onBlur={handleBlur}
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
          open={showSuggestions && isOpen}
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
                  maxHeight: 400,
                  overflow: 'auto',
                  border: '1px solid',
                  borderColor: 'divider'
                }}
              >
                <List ref={listRef} dense>
                  {suggestions.map((suggestion, index) => (
                    <React.Fragment key={suggestion.id}>
                      <ListItem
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
                      {index < suggestions.length - 1 && <Divider />}
                    </React.Fragment>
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

export default SearchAsYouType;
