from fastapi import APIRouter, Depends, UploadFile, File, HTTPException, BackgroundTasks
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session
from typing import List
import asyncio
from pathlib import Path

from database import get_db
from services.document_service import document_service
from utils.file_storage import file_storage
from utils.auth import get_current_active_user
from models.user import User
from schema.document import (
    DocumentUploadResponse,
    DocumentResponse,
    DocumentSearchRequest,
    DocumentSearchResponse,
    ProcessingResult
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
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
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
            # Basic file validation
            if not file.filename:
                raise HTTPException(status_code=400, detail="File has no name")

            if file.size == 0:
                raise HTTPException(status_code=400, detail="File is empty")

            # Validate and save file
            file_path, unique_filename, file_size = await file_storage.save_file(file)
            file_type = Path(file.filename).suffix.lower().replace('.', '')

            # Additional validation for PDF files
            if file_type == 'pdf':
                try:
                    # Quick validation by reading the first few bytes
                    with open(file_path, 'rb') as f:
                        header = f.read(5)
                        if not header.startswith(b'%PDF'):
                            raise ValueError("Invalid PDF file - missing PDF header")
                except Exception as pdf_error:
                    # Clean up the saved file if validation fails
                    if Path(file_path).exists():
                        Path(file_path).unlink()
                    raise ValueError(f"Invalid PDF file: {str(pdf_error)}")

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
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Get all documents with pagination"""
    documents = document_service.get_all_documents(db, skip=skip, limit=limit)
    return [DocumentResponse(**doc.to_dict()) for doc in documents]

@router.get("/{document_id}", response_model=DocumentResponse)
async def get_document(
    document_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Get a specific document by ID"""
    document = document_service.get_document_by_id(db, document_id)
    if not document:
        raise HTTPException(status_code=404, detail="Document not found")
    
    return DocumentResponse(**document.to_dict())

@router.post("/search", response_model=DocumentSearchResponse)
async def search_documents(
    search_request: DocumentSearchRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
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
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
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
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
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
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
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
