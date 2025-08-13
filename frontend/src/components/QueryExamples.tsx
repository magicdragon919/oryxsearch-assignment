import React from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Grid,
  Chip,
  Divider
} from '@mui/material';
import {
  Gavel as LegalIcon,
  Public as GeographyIcon,
  Business as IndustryIcon,
  Description as DocumentIcon
} from '@mui/icons-material';

interface QueryExamplesProps {
  onExampleClick: (query: string) => void;
  disabled?: boolean;
}

const QueryExamples: React.FC<QueryExamplesProps> = ({ onExampleClick, disabled = false }) => {
  const exampleCategories = [
    {
      title: "Legal & Jurisdiction",
      icon: <LegalIcon color="primary" />,
      examples: [
        "Which agreements are governed by UAE law?",
        "Show me contracts under US jurisdiction",
        "Find documents governed by UK law",
        "List agreements with Brazilian governing law"
      ]
    },
    {
      title: "Agreement Types",
      icon: <DocumentIcon color="secondary" />,
      examples: [
        "Show me all NDAs",
        "Find Master Service Agreements",
        "List all franchise agreements",
        "Show employment contracts"
      ]
    },
    {
      title: "Geography & Locations",
      icon: <GeographyIcon color="success" />,
      examples: [
        "What documents mention Dubai?",
        "Find agreements mentioning Brazil",
        "Show contracts that reference Abu Dhabi",
        "List documents mentioning Rio de Janeiro"
      ]
    },
    {
      title: "Industry Sectors",
      icon: <IndustryIcon color="warning" />,
      examples: [
        "Find technology sector agreements",
        "Show oil & gas contracts",
        "List healthcare industry documents",
        "Find financial services agreements"
      ]
    }
  ];

  return (
    <Box>
      <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        💡 Example Queries
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        Click on any example to try it out, or use them as inspiration for your own questions:
      </Typography>

      <Grid container spacing={3}>
        {exampleCategories.map((category, categoryIndex) => (
          <Grid item xs={12} md={6} key={categoryIndex}>
            <Card variant="outlined" sx={{ height: '100%' }}>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                  {category.icon}
                  <Typography variant="h6">
                    {category.title}
                  </Typography>
                </Box>
                <Divider sx={{ mb: 2 }} />
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                  {category.examples.map((example, exampleIndex) => (
                    <Chip
                      key={exampleIndex}
                      label={example}
                      variant="outlined"
                      clickable
                      disabled={disabled}
                      onClick={() => onExampleClick(example)}
                      sx={{
                        justifyContent: 'flex-start',
                        '&:hover': {
                          backgroundColor: 'primary.main',
                          color: 'primary.contrastText'
                        }
                      }}
                    />
                  ))}
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Box sx={{ mt: 3, p: 2, backgroundColor: 'info.light', borderRadius: 1 }}>
        <Typography variant="body2" color="info.contrastText">
          <strong>💡 Tips:</strong> You can ask questions in natural language. The system understands both 
          abbreviations (like "NDA") and full terms (like "Non-Disclosure Agreement"). 
          Try combining different criteria, like "Show me technology NDAs governed by UAE law".
        </Typography>
      </Box>
    </Box>
  );
};

export default QueryExamples;
