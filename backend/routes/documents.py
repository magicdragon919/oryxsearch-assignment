from fastapi import APIRouter, Depends, UploadFile, File, HTTPException, BackgroundTasks
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session
from typing import List
import asyncio
from pathlib import Path

from database import get_db
from services.document_service import document_service
from services.query_service import query_service
from utils.file_storage import file_storage
from schema.document import (
    DocumentUploadResponse,
    DocumentResponse,
    DocumentSearchRequest,
    DocumentSearchResponse,
    ProcessingResult,
    QueryRequest
)
from config import settings

router = APIRouter(prefix="/documents", tags=["documents"])

async def process_document_background(document_id: str, db: Session):
    """Background task to process document"""
    document = document_service.get_document_by_id(db, document_id)
    if document:
        result = document_service.process_single_document(db, document)
        return result

@router.post("/upload", response_model=DocumentUploadResponse)
async def upload_documents(
    background_tasks: BackgroundTasks,
    files: List[UploadFile] = File(...),
    db: Session = Depends(get_db)
):
    """Upload multiple documents for processing"""
    
    if len(files) > settings.MAX_FILES_PER_REQUEST:
        raise HTTPException(
            status_code=400,
            detail=f"Too many files. Maximum {settings.MAX_FILES_PER_REQUEST} files per request."
        )
    
    uploaded_documents = []
    failed_files = []
    
    for file in files:
        try:
            # Validate and save file
            file_path, unique_filename, file_size = await file_storage.save_file(file)
            file_type = Path(file.filename).suffix.lower().replace('.', '')
            
            # Create document record
            document = document_service.create_document_record(
                db=db,
                filename=unique_filename,
                original_filename=file.filename,
                file_path=file_path,
                file_size=file_size,
                file_type=file_type
            )
            
            # Add background processing task
            background_tasks.add_task(process_document_background, document.id, db)
            
            uploaded_documents.append(DocumentResponse(**document.to_dict()))
            
        except Exception as e:
            failed_files.append({
                "filename": file.filename,
                "error": str(e)
            })
    
    return DocumentUploadResponse(
        status="success" if uploaded_documents else "failed",
        message=f"Uploaded {len(uploaded_documents)} documents successfully. {len(failed_files)} failed.",
        documents=uploaded_documents,
        failed_files=failed_files
    )

@router.get("/", response_model=List[DocumentResponse])
async def get_documents(
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db)
):
    """Get all documents with pagination"""
    documents = document_service.get_all_documents(db, skip=skip, limit=limit)
    return [DocumentResponse(**doc.to_dict()) for doc in documents]

@router.get("/{document_id}", response_model=DocumentResponse)
async def get_document(
    document_id: str,
    db: Session = Depends(get_db)
):
    """Get a specific document by ID"""
    document = document_service.get_document_by_id(db, document_id)
    if not document:
        raise HTTPException(status_code=404, detail="Document not found")
    
    return DocumentResponse(**document.to_dict())

@router.post("/search", response_model=DocumentSearchResponse)
async def search_documents(
    search_request: DocumentSearchRequest,
    db: Session = Depends(get_db)
):
    """Search documents by content similarity"""
    results = document_service.search_documents(
        db, 
        search_request.query, 
        search_request.top_n
    )
    
    return DocumentSearchResponse(
        query=search_request.query,
        results=results,
        total_results=len(results)
    )

@router.post("/{document_id}/reprocess", response_model=ProcessingResult)
async def reprocess_document(
    document_id: str,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db)
):
    """Reprocess a specific document"""
    document = document_service.get_document_by_id(db, document_id)
    if not document:
        raise HTTPException(status_code=404, detail="Document not found")
    
    # Add background processing task
    background_tasks.add_task(process_document_background, document.id, db)
    
    return ProcessingResult(
        status="processing",
        document_id=document.id
    )

@router.delete("/{document_id}")
async def delete_document(
    document_id: str,
    db: Session = Depends(get_db)
):
    """Delete a document and its associated file"""
    document = document_service.get_document_by_id(db, document_id)
    if not document:
        raise HTTPException(status_code=404, detail="Document not found")
    
    # Delete file from storage
    file_storage.delete_file(document.file_path)
    
    # Delete from database
    db.delete(document)
    db.commit()
    
    return {"message": "Document deleted successfully"}

@router.get("/{document_id}/download")
async def download_document(
    document_id: str,
    db: Session = Depends(get_db)
):
    """Download a document file"""
    document = document_service.get_document_by_id(db, document_id)
    if not document:
        raise HTTPException(status_code=404, detail="Document not found")

    file_path = Path(document.file_path)
    if not file_path.exists():
        raise HTTPException(status_code=404, detail="File not found on disk")

    return FileResponse(
        path=str(file_path),
        filename=document.original_filename,
        media_type='application/octet-stream'
    )

@router.post("/query")
async def query_documents(
    query_request: QueryRequest,
    db: Session = Depends(get_db)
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
