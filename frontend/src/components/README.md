# Components Organization

This directory contains all React components organized by functionality and purpose for better maintainability and developer experience.

## 📁 Folder Structure

```
src/components/
├── layout/              # Layout and navigation components
│   ├── Layout.tsx      # Main application layout with navigation
│   └── index.ts        # Layout exports
├── charts/             # Dashboard visualization components
│   ├── AgreementTypesChart.tsx    # Bar chart for agreement types
│   ├── JurisdictionsPieChart.tsx  # Pie chart for jurisdictions
│   ├── CoverageTable.tsx          # Industry/geography coverage table
│   └── index.ts                   # Chart exports
├── upload/             # File upload related components
│   ├── FileDropZone.tsx           # Drag & drop upload area
│   ├── FileList.tsx               # File list with progress
│   └── index.ts                   # Upload exports
├── query/              # Query and search related components
│   ├── QueryResultsTable.tsx      # Dynamic results table
│   ├── QueryFilters.tsx           # Advanced filtering interface
│   ├── QueryPagination.tsx        # Pagination controls
│   ├── QueryExamples.tsx          # Example queries component
│   └── index.ts                   # Query exports
├── export/             # Export functionality components
│   ├── DashboardExportControls.tsx # CSV/PDF export controls
│   └── index.ts                    # Export exports
├── test/               # Test and debugging components
│   ├── DashboardTestData.tsx       # Dashboard test component
│   ├── ExportTestComponent.tsx     # Export test component
│   ├── PDFExportDebugger.tsx       # PDF export debugger
│   └── index.ts                    # Test exports
└── index.ts            # Main components export file
```

## 🎯 Component Categories

### Layout Components (`/layout`)
**Purpose**: Application structure and navigation
- **Layout.tsx**: Main application layout with header, navigation tabs, and content area

### Chart Components (`/charts`)
**Purpose**: Data visualization for dashboard
- **AgreementTypesChart.tsx**: Interactive bar chart showing document counts by agreement type
- **JurisdictionsPieChart.tsx**: Pie chart displaying governing law distribution
- **CoverageTable.tsx**: Tabbed table showing industry and geographic coverage

### Upload Components (`/upload`)
**Purpose**: File upload functionality
- **FileDropZone.tsx**: Drag & drop interface for file uploads
- **FileList.tsx**: Display uploaded files with progress tracking

### Query Components (`/query`)
**Purpose**: Document search and filtering
- **QueryResultsTable.tsx**: Dynamic table for displaying query results
- **QueryFilters.tsx**: Advanced filtering interface with intelligent search
- **QueryPagination.tsx**: Pagination controls with customizable page sizes
- **QueryExamples.tsx**: Categorized example queries for user guidance

### Export Components (`/export`)
**Purpose**: Data export functionality
- **DashboardExportControls.tsx**: Controls for exporting dashboard data as CSV or PDF

### Test Components (`/test`)
**Purpose**: Development and debugging tools
- **DashboardTestData.tsx**: Test component for dashboard with mock data
- **ExportTestComponent.tsx**: Test component for export functionality
- **PDFExportDebugger.tsx**: Debugging tool for PDF export issues

## 📦 Import Usage

### Individual Component Imports
```typescript
// Import specific components from categories
import { Layout } from '../components/layout';
import { AgreementTypesChart, JurisdictionsPieChart } from '../components/charts';
import { FileDropZone, FileList } from '../components/upload';
import { QueryResultsTable, QueryFilters } from '../components/query';
import { DashboardExportControls } from '../components/export';
```

### Bulk Imports
```typescript
// Import all components (use sparingly)
import * from '../components';

// Import all from specific category
import * as ChartComponents from '../components/charts';
import * as QueryComponents from '../components/query';
```

## 🔧 Adding New Components

### 1. Determine Category
Choose the appropriate folder based on component functionality:
- **Layout**: Navigation, headers, footers, main structure
- **Charts**: Data visualization, graphs, tables
- **Upload**: File handling, progress tracking
- **Query**: Search, filtering, results display
- **Export**: Data export, download functionality
- **Test**: Development tools, debugging components

### 2. Create Component
```typescript
// Example: src/components/charts/NewChart.tsx
import React from 'react';

interface NewChartProps {
  data: any[];
}

const NewChart: React.FC<NewChartProps> = ({ data }) => {
  return (
    <div>
      {/* Chart implementation */}
    </div>
  );
};

export default NewChart;
```

### 3. Update Index File
```typescript
// Add to src/components/charts/index.ts
export { default as NewChart } from './NewChart';
```

### 4. Update Main Index (if needed)
The main `src/components/index.ts` automatically exports all categories.

## 🎨 Component Guidelines

### Naming Conventions
- **PascalCase** for component files: `ComponentName.tsx`
- **Descriptive names** that indicate purpose: `QueryResultsTable`, `FileDropZone`
- **Category prefixes** when helpful: `DashboardExportControls`

### File Organization
- One component per file
- Co-locate related types and interfaces
- Use index files for clean imports
- Group similar functionality together

### Import/Export Patterns
- Use named exports in index files
- Default exports for individual components
- Consistent import paths using category folders

## 🚀 Benefits of This Organization

1. **Better Maintainability**: Related components are grouped together
2. **Cleaner Imports**: Use category-based imports instead of long relative paths
3. **Easier Navigation**: Developers can quickly find components by purpose
4. **Scalability**: Easy to add new components to appropriate categories
5. **Team Collaboration**: Clear structure helps team members understand codebase
6. **Testing**: Test components are separated from production code

## 📝 Migration Notes

All existing imports have been updated to use the new structure. The main changes:
- `../components/ComponentName` → `../components/category`
- Added index files for clean exports
- Maintained backward compatibility through main index file
