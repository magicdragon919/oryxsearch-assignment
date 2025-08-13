import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  AppBar,
  Toolbar,
  Typography,
  Container,
  Tabs,
  Tab,
  Box,
  useTheme
} from '@mui/material';
import {
  Upload as UploadIcon,
  Search as SearchIcon
} from '@mui/icons-material';

interface LayoutProps {
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const theme = useTheme();

  const getCurrentTab = () => {
    if (location.pathname === '/query') return 1;
    return 0; // Default to upload tab for '/' and '/upload'
  };

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    switch (newValue) {
      case 0:
        navigate('/upload');
        break;
      case 1:
        navigate('/query');
        break;
      default:
        navigate('/upload');
    }
  };

  return (
    <Box sx={{ flexGrow: 1 }}>
      {/* App Bar */}
      <AppBar position="static" elevation={1}>
        <Toolbar>
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            Document Processing System
          </Typography>
        </Toolbar>
      </AppBar>

      {/* Navigation Tabs */}
      <Box sx={{ borderBottom: 1, borderColor: 'divider', backgroundColor: 'background.paper' }}>
        <Container maxWidth="lg">
          <Tabs
            value={getCurrentTab()}
            onChange={handleTabChange}
            aria-label="navigation tabs"
            sx={{ minHeight: 48 }}
          >
            <Tab
              icon={<UploadIcon />}
              label="Upload Documents"
              iconPosition="start"
              sx={{ minHeight: 48 }}
            />
            <Tab
              icon={<SearchIcon />}
              label="Query Documents"
              iconPosition="start"
              sx={{ minHeight: 48 }}
            />
          </Tabs>
        </Container>
      </Box>

      {/* Main Content */}
      <Box sx={{ minHeight: 'calc(100vh - 112px)', backgroundColor: 'background.default' }}>
        {children}
      </Box>
    </Box>
  );
};

export default Layout;
