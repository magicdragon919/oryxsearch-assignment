from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime

class DocumentMetadata(BaseModel):
    agreement_type: Optional[str] = None
    governing_law: Optional[str] = None
    geography: List[str] = []
    industry_sector: Optional[str] = None

class DocumentResponse(BaseModel):
    id: str
    filename: str
    original_filename: str
    file_size: int
    file_type: str
    agreement_type: Optional[str] = None
    governing_law: Optional[str] = None
    geography: List[str] = []
    industry_sector: Optional[str] = None
    total_chunks: Optional[int] = None
    processing_status: str
    error_message: Optional[str] = None
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None

class DocumentUploadResponse(BaseModel):
    status: str
    message: str
    documents: List[DocumentResponse]
    failed_files: List[dict] = []

class DocumentSearchRequest(BaseModel):
    query: str
    top_n: int = 5

class DocumentSearchResponse(BaseModel):
    query: str
    results: List[dict]
    total_results: int

class ProcessingResult(BaseModel):
    status: str
    document_id: str
    metadata: Optional[DocumentMetadata] = None
    total_chunks: Optional[int] = None
    error: Optional[str] = None

class QueryRequest(BaseModel):
    question: str

class QueryFilters(BaseModel):
    agreement_type: Optional[str] = None
    governing_law: Optional[str] = None
    geography: Optional[List[str]] = None
    industry_sector: Optional[str] = None
    search_type: str = "filter"  # "filter", "semantic", "hybrid"

class DocumentQueryResult(BaseModel):
    document: str  # filename
    original_filename: str
    document_id: str
    agreement_type: Optional[str] = None
    governing_law: Optional[str] = None
    geography: List[str] = []
    industry_sector: Optional[str] = None
    similarity_score: Optional[float] = None
    download_url: Optional[str] = None

class QueryResponse(BaseModel):
    question: str
    total_results: int
    filters_applied: QueryFilters
    results: List[DocumentQueryResult]
