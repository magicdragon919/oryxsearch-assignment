from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from database import get_db
from services.query_service import query_service
from schema.query import QueryRequest
from utils.auth import get_current_active_user
from models.user import User

router = APIRouter(prefix="/query", tags=["query"])

@router.post("/")
async def query_documents(
    query_request: QueryRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """
    Mass interrogation API - Query documents using natural language
    
    Returns a simplified list with only relevant fields based on the query.
    
    Example questions:
    - "Which agreements are governed by UAE law?"
    - "Show me all NDAs"
    - "Find technology sector agreements"
    - "What documents mention Brazil?"
    
    Example response:
    [
        {'document': 'nda_abudhabi.pdf', 'governing_law': 'UAE'},
        {'document': 'supplier_contract_dubai.docx', 'governing_law': 'UAE'}
    ]
    """
    return query_service.execute_query(db, query_request.question)
