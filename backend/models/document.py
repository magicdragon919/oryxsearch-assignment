from sqlalchemy import Column, String, Text, DateTime, Integer, Float
from datetime import datetime
import uuid
import json
from database import Base

class Document(Base):
    __tablename__ = "documents"
    
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    filename = Column(String, nullable=False)
    original_filename = Column(String, nullable=False)
    file_path = Column(String, nullable=False)
    file_size = Column(Integer, nullable=False)
    file_type = Column(String, nullable=False)  # pdf or docx
    
    # Extracted metadata
    agreement_type = Column(String, nullable=True)
    governing_law = Column(String, nullable=True)
    geography = Column(Text, nullable=True)  # JSON array as text
    industry_sector = Column(String, nullable=True)
    
    # Processing metadata
    total_chunks = Column(Integer, nullable=True)
    processing_status = Column(String, default="pending")  # pending, processing, completed, failed
    error_message = Column(Text, nullable=True)
    
    # Timestamps
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    def set_geography(self, geography_list):
        """Set geography as JSON string"""
        if geography_list:
            self.geography = json.dumps(geography_list)
        else:
            self.geography = None
    
    def get_geography(self):
        """Get geography as Python list"""
        if self.geography:
            try:
                return json.loads(self.geography)
            except json.JSONDecodeError:
                return []
        return []
    
    def to_dict(self):
        """Convert model to dictionary"""
        return {
            "id": self.id,
            "filename": self.filename,
            "original_filename": self.original_filename,
            "file_path": self.file_path,
            "file_size": self.file_size,
            "file_type": self.file_type,
            "agreement_type": self.agreement_type,
            "governing_law": self.governing_law,
            "geography": self.get_geography(),
            "industry_sector": self.industry_sector,
            "total_chunks": self.total_chunks,
            "processing_status": self.processing_status,
            "error_message": self.error_message,
            "created_at": self.created_at.isoformat() if self.created_at else None,
            "updated_at": self.updated_at.isoformat() if self.updated_at else None,
        }

class DocumentChunk(Base):
    __tablename__ = "document_chunks"
    
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    document_id = Column(String, nullable=False)  # Foreign key to Document
    chunk_index = Column(Integer, nullable=False)
    content = Column(Text, nullable=False)
    embedding = Column(Text, nullable=True)  # JSON array as text
    
    created_at = Column(DateTime, default=datetime.utcnow)
    
    def set_embedding(self, embedding_vector):
        """Set embedding as JSON string"""
        if embedding_vector:
            self.embedding = json.dumps(embedding_vector)
        else:
            self.embedding = None
    
    def get_embedding(self):
        """Get embedding as Python list"""
        if self.embedding:
            try:
                return json.loads(self.embedding)
            except json.JSONDecodeError:
                return []
        return []
    
    def to_dict(self):
        """Convert model to dictionary"""
        return {
            "id": self.id,
            "document_id": self.document_id,
            "chunk_index": self.chunk_index,
            "content": self.content,
            "embedding": self.get_embedding(),
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }
