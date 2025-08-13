from pydantic import BaseModel
from typing import List, Optional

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
