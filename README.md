# OryxSearch - Document Processing & Search System

A full-stack document processing and search application that extracts metadata from PDF and DOCX files using AI-powered analysis and provides intelligent search capabilities.

## 🚀 Features

- **Document Upload & Processing**: Upload PDF and DOCX files with automatic metadata extraction
- **AI-Powered Metadata Extraction**: Extract agreement types, governing law, geography, and industry sectors
- **Intelligent Search**: Natural language queries with search-as-you-type functionality
- **Interactive Dashboard**: Visual analytics and document management
- **Real-time Processing**: Background document processing with status tracking
- **Modern UI**: React-based frontend with Material-UI components

## 📋 Prerequisites

- **Python 3.8+** (for backend)
- **Node.js 16+** (for frontend)
- **OpenAI API Key** (for metadata extraction)

## 🛠️ Setup Instructions

### Backend Setup

1. **Navigate to backend directory**:
   ```bash
   cd backend
   ```

2. **Create and activate virtual environment**:
   ```bash
   python -m venv venv
   
   # On Windows
   venv\Scripts\activate
   
   # On macOS/Linux
   source venv/bin/activate
   ```

3. **Install dependencies**:
   ```bash
   pip install -r requirements.txt
   ```

4. **Configure environment variables**:
   Create a `.env` file in the backend directory:
   ```env
   OPENAI_API_KEY=your_openai_api_key_here
   DATABASE_URL=sqlite:///./documents.db
   UPLOAD_DIR=./uploads
   MAX_FILE_SIZE=50000000
   CHUNK_SIZE=1000
   CHUNK_OVERLAP=200
   MAX_FILES_PER_REQUEST=10
   HOST=0.0.0.0
   PORT=8000
   DEBUG=True
   ```

5. **Start the backend server**:
   ```bash
   uvicorn main:app --reload
   ```

   The backend will be available at `http://localhost:8000`

### Frontend Setup

1. **Navigate to frontend directory**:
   ```bash
   cd frontend
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Configure environment variables** (optional):
   Create a `.env` file in the frontend directory:
   ```env
   REACT_APP_API_URL=http://localhost:8000
   ```

4. **Start the frontend development server**:
   ```bash
   npm start
   ```

   The frontend will be available at `http://localhost:3000`

## 🏗️ Backend Architecture

### Core Components

#### **FastAPI Application Structure**
```
backend/
├── main.py                 # Application entry point
├── config.py              # Configuration management
├── database.py            # Database setup and session management
├── models/                # SQLAlchemy models
│   ├── document.py        # Document and DocumentChunk models
│   └── user.py           # User authentication model
├── routes/               # API endpoints
│   ├── documents.py      # Document CRUD operations
│   ├── query.py         # Search and query endpoints
│   ├── dashboard.py     # Analytics endpoints
│   └── auth.py          # Authentication endpoints
├── services/            # Business logic
│   ├── document_service.py  # Document processing
│   ├── query_service.py     # Search functionality
│   └── dashboard_service.py # Analytics
├── schema/              # Pydantic models
└── utils/               # Utility functions
```

#### **Metadata Extraction Approach**

1. **Document Processing Pipeline**:
   - **Text Extraction**: Uses `pdfplumber` for PDFs and `python-docx` for DOCX files
   - **Text Chunking**: Splits documents into manageable chunks (1000 tokens with 200 overlap)
   - **AI Analysis**: Leverages OpenAI GPT models for intelligent metadata extraction

2. **Metadata Categories**:
   - **Agreement Type**: NDA, MSA, Service Agreement, etc.
   - **Governing Law**: Legal jurisdiction (UAE, US, UK, etc.)
   - **Geography**: Locations mentioned in documents
   - **Industry Sector**: Technology, Oil & Gas, Healthcare, etc.

3. **Processing Strategy**:
   ```python
   # Structured prompt for consistent extraction
   prompt = f"""
   Analyze this legal document and extract:
   1. Agreement Type (NDA, MSA, etc.)
   2. Governing Law (jurisdiction)
   3. Geography (locations mentioned)
   4. Industry Sector
   
   Document text: {chunk_text}
   """
   ```

#### **Database Design**

- **SQLite** for development (easily replaceable with PostgreSQL for production)
- **Document Model**: Stores file metadata and extracted information
- **DocumentChunk Model**: Stores text chunks for efficient searching
- **User Model**: Authentication and authorization

#### **API Design**

- **RESTful endpoints** with clear resource-based URLs
- **Background processing** for time-intensive operations
- **Pagination** for large result sets
- **Error handling** with detailed error messages
- **CORS support** for frontend integration

## 🎨 Frontend Component Structure

### Architecture Overview

```
frontend/src/
├── components/           # Reusable UI components
│   ├── layout/          # Layout components (Header, Navigation)
│   ├── charts/          # Data visualization components
│   ├── query/           # Search and query components
│   ├── upload/          # File upload components
│   └── export/          # Data export components
├── pages/               # Page-level components
│   ├── DashboardPage.tsx    # Analytics dashboard
│   ├── UploadPage.tsx       # Document upload
│   ├── QueryPage.tsx        # Search interface
│   └── LoginPage.tsx        # Authentication
├── hooks/               # Custom React hooks
│   ├── useQuery.ts          # Search functionality
│   ├── useFileUpload.ts     # Upload management
│   ├── useDashboard.ts      # Dashboard data
│   └── useDebounce.ts       # Input debouncing
├── services/            # API communication
│   ├── api.ts              # HTTP client setup
│   └── exportService.ts    # Data export
├── contexts/            # React contexts
│   └── AuthContext.tsx     # Authentication state
└── types/               # TypeScript definitions
```

### Key Features

#### **Dashboard Rendering**
- **Chart.js Integration**: Interactive charts for data visualization
- **Real-time Updates**: Live data refresh for processing status
- **Responsive Design**: Mobile-friendly layout with Material-UI
- **Export Functionality**: CSV/Excel export capabilities

#### **Search-as-You-Type**
- **Intelligent Autocomplete**: Contextual suggestions based on user input
- **Debounced Search**: Optimized API calls with input debouncing
- **Keyboard Navigation**: Full accessibility support
- **Recent Queries**: Smart suggestion system

#### **File Upload System**
- **Drag & Drop**: Intuitive file upload interface
- **Progress Tracking**: Real-time upload progress
- **Validation**: Client-side file type and size validation
- **Batch Processing**: Multiple file upload support

## 🚀 Production Scaling Strategy

### Backend Scaling

#### **Real LLM Integration**
```python
# Current: OpenAI API
# Production: Multiple LLM providers with fallback
class LLMService:
    def __init__(self):
        self.providers = [
            OpenAIProvider(),
            AnthropicProvider(),
            LocalLLMProvider()  # Self-hosted models
        ]
    
    async def extract_metadata(self, text: str):
        for provider in self.providers:
            try:
                return await provider.process(text)
            except Exception:
                continue  # Fallback to next provider
```

#### **Document Indexing & Search**
```python
# Production: Vector database integration
from pinecone import Pinecone
from chromadb import Client

class VectorSearchService:
    def __init__(self):
        self.vector_db = Pinecone()  # or ChromaDB, Weaviate
        self.embeddings = OpenAIEmbeddings()
    
    async def index_document(self, document: Document):
        # Generate embeddings for document chunks
        embeddings = await self.embeddings.embed_documents(
            document.chunks
        )
        # Store in vector database
        await self.vector_db.upsert(embeddings)
```

#### **Infrastructure Scaling**
- **Containerization**: Docker containers for consistent deployment
- **Orchestration**: Kubernetes for auto-scaling and load balancing
- **Database**: PostgreSQL with read replicas for high availability
- **Caching**: Redis for session management and query caching
- **Message Queue**: Celery with Redis for background task processing
- **CDN**: CloudFront for static asset delivery

### Frontend Scaling

#### **Performance Optimization**
- **Code Splitting**: Lazy loading for route-based components
- **Memoization**: React.memo and useMemo for expensive operations
- **Virtual Scrolling**: For large document lists
- **Service Workers**: Offline functionality and caching

#### **State Management**
```typescript
// Production: Redux Toolkit for complex state
import { configureStore } from '@reduxjs/toolkit'

const store = configureStore({
  reducer: {
    documents: documentsSlice.reducer,
    search: searchSlice.reducer,
    auth: authSlice.reducer
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false,
      immutableCheck: false
    })
})
```

### Monitoring & Observability

#### **Backend Monitoring**
- **Logging**: Structured logging with ELK stack
- **Metrics**: Prometheus + Grafana for system metrics
- **Tracing**: Jaeger for distributed tracing
- **Health Checks**: Comprehensive endpoint monitoring

#### **Frontend Monitoring**
- **Error Tracking**: Sentry for error monitoring
- **Performance**: Web Vitals tracking
- **User Analytics**: Google Analytics or Mixpanel
- **A/B Testing**: Feature flag management

### Security Enhancements

- **Authentication**: OAuth2 with JWT tokens
- **Authorization**: Role-based access control (RBAC)
- **Data Encryption**: At-rest and in-transit encryption
- **API Security**: Rate limiting, input validation, OWASP compliance
- **File Scanning**: Malware detection for uploaded files

## 📊 API Documentation

The backend provides a comprehensive REST API. When running locally, visit:
- **Swagger UI**: `http://localhost:8000/docs`
- **ReDoc**: `http://localhost:8000/redoc`

### Key Endpoints

#### Document Management
- `POST /documents/upload` - Upload documents for processing
- `GET /documents/` - List all documents with pagination
- `GET /documents/{id}` - Get specific document details
- `DELETE /documents/{id}` - Delete document
- `GET /documents/{id}/download` - Download original file

#### Search & Query
- `POST /query/` - Natural language document search
- `POST /documents/search` - Content-based document search

#### Analytics
- `GET /dashboard/` - Get dashboard analytics data

#### Authentication
- `POST /auth/login` - User authentication
- `GET /auth/me` - Get current user info

## 🧪 Testing

### Backend Tests
```bash
cd backend
python -m pytest tests/ -v
```

## 🔧 Troubleshooting

### Common Issues

1. **OpenAI API Key Error**:
   - Ensure your OpenAI API key is set in the `.env` file
   - Verify the key has sufficient credits

2. **File Upload Fails**:
   - Check file size limits (default: 50MB)
   - Ensure file format is supported (PDF, DOCX)

3. **Frontend Connection Issues**:
   - Verify backend is running on port 8000
   - Check CORS configuration in backend

4. **Database Issues**:
   - Run `python init_db.py` to reinitialize database
   - Check SQLite file permissions

## 🚀 Deployment

### Docker Deployment

1. **Build and run with Docker Compose**:
   ```bash
   docker-compose up --build
   ```

2. **Environment Configuration**:
   ```yaml
   # docker-compose.yml
   version: '3.8'
   services:
     backend:
       build: ./backend
       ports:
         - "8000:8000"
       environment:
         - OPENAI_API_KEY=${OPENAI_API_KEY}
     frontend:
       build: ./frontend
       ports:
         - "3000:3000"
   ```

### Production Deployment

1. **Backend (FastAPI)**:
   ```bash
   # Using Gunicorn
   gunicorn main:app -w 4 -k uvicorn.workers.UvicornWorker
   ```

2. **Frontend (React)**:
   ```bash
   npm run build
   # Serve with nginx or similar
   ```

## 📈 Performance Metrics

### Current Capabilities
- **Document Processing**: ~2-5 seconds per document
- **Search Response**: <500ms for typical queries
- **Concurrent Users**: 10-50 (development setup)
- **File Size Limit**: 50MB per file
- **Supported Formats**: PDF, DOCX

### Production Targets
- **Document Processing**: <1 second per document
- **Search Response**: <100ms
- **Concurrent Users**: 1000+
- **File Size Limit**: 500MB per file
- **Additional Formats**: TXT, RTF, HTML

## 📝 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Create a Pull Request

## 📞 Support

For questions or support:
- Open an issue in the GitHub repository
- Check the documentation at `/docs` endpoint
- Review the troubleshooting section above

---

**Built with ❤️ using FastAPI, React, and OpenAI**
