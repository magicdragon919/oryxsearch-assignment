import re
import json
import pdfplumber
import docx
from openai import OpenAI
from typing import List, Dict, Optional
import numpy as np
from pathlib import Path
import tiktoken
from sqlalchemy.orm import Session
import logging

from config import settings
from models.document import Document, DocumentChunk
from utils.file_storage import file_storage

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class DocumentProcessor:
    def __init__(self):
        if not settings.OPENAI_API_KEY:
            raise ValueError("OPENAI_API_KEY is required")

        self.client = OpenAI(api_key=settings.OPENAI_API_KEY)
        self.encoding = tiktoken.get_encoding("cl100k_base")

    def extract_text_from_pdf(self, pdf_path: str) -> str:
        """Extract text from PDF file"""
        text = ""
        try:
            # First, validate that the file is a proper PDF
            self._validate_pdf_file(pdf_path)

            with pdfplumber.open(pdf_path) as pdf:
                if not pdf.pages:
                    raise ValueError("PDF file contains no pages")

                for page in pdf.pages:
                    page_text = page.extract_text() or ""
                    text += page_text + "\n"
        except Exception as e:
            logger.error(f"Error extracting text from PDF {pdf_path}: {str(e)}")
            raise ValueError(f"Failed to process PDF file: {str(e)}")
        return text.strip()

    def _validate_pdf_file(self, pdf_path: str) -> None:
        """Validate that the file is a proper PDF"""
        try:
            # Check file size
            file_size = Path(pdf_path).stat().st_size
            if file_size == 0:
                raise ValueError("PDF file is empty")

            # Check PDF header
            with open(pdf_path, 'rb') as f:
                header = f.read(5)
                if not header.startswith(b'%PDF'):
                    raise ValueError("File does not have a valid PDF header")

            # Try to open with pdfplumber to check structure
            with pdfplumber.open(pdf_path) as pdf:
                # This will raise an exception if the PDF is corrupted
                _ = len(pdf.pages)

        except Exception as e:
            logger.error(f"PDF validation failed for {pdf_path}: {str(e)}")
            raise ValueError(f"Invalid PDF file: {str(e)}")

    def extract_text_from_docx(self, docx_path: str) -> str:
        """Extract text from DOCX file"""
        text = ""
        try:
            doc = docx.Document(docx_path)
            for paragraph in doc.paragraphs:
                text += paragraph.text + "\n"
        except Exception as e:
            logger.error(f"Error extracting text from DOCX {docx_path}: {str(e)}")
            raise
        return text.strip()

    def extract_text_from_document(self, file_path: str) -> str:
        """Extract text from document based on file extension"""
        file_ext = Path(file_path).suffix.lower()

        if file_ext == '.pdf':
            return self.extract_text_from_pdf(file_path)
        elif file_ext == '.docx':
            return self.extract_text_from_docx(file_path)
        else:
            raise ValueError(f"Unsupported file format: {file_ext}")

    def chunk_text_by_tokens(self, text: str, chunk_size: int = None, overlap: int = None) -> List[str]:
        """Chunk text by tokens for more accurate processing"""
        chunk_size = chunk_size or settings.CHUNK_SIZE
        overlap = overlap or settings.CHUNK_OVERLAP

        tokens = self.encoding.encode(text)
        chunks = []
        start = 0

        while start < len(tokens):
            end = start + chunk_size
            chunk_tokens = tokens[start:end]
            chunk_text = self.encoding.decode(chunk_tokens)
            chunks.append(chunk_text)
            start += chunk_size - overlap

        return chunks

    def get_embedding(self, text: str) -> List[float]:
        """Get embedding for text using OpenAI"""
        try:
            response = self.client.embeddings.create(
                model="text-embedding-3-small",
                input=text
            )
            return response.data[0].embedding
        except Exception as e:
            logger.error(f"Error getting embedding: {str(e)}")
            raise

    def search_chunks(self, chunks: List[str], query: str, top_n: int = 3) -> List[str]:
        """Search chunks using semantic similarity"""
        if not chunks:
            return []

        try:
            query_emb = self.get_embedding(query)
            chunk_embs = [self.get_embedding(chunk) for chunk in chunks]

            # Calculate cosine similarity
            scores = []
            for emb in chunk_embs:
                score = np.dot(query_emb, emb) / (np.linalg.norm(query_emb) * np.linalg.norm(emb))
                scores.append(score)

            # Get top N chunks
            top_idx = np.argsort(scores)[::-1][:top_n]
            return [chunks[i] for i in top_idx]
        except Exception as e:
            logger.error(f"Error searching chunks: {str(e)}")
            return []

    def extract_metadata_with_llm(self, text: str) -> Dict:
        """Extract metadata using LLM"""
        prompt = f"""
You are a legal contract analysis assistant.
From the provided text, extract the following metadata:

- agreement_type (e.g., NDA, MSA, Franchise Agreement)
- governing_law (jurisdiction or country/state whose laws apply)
- geography (list of regions, countries, or cities mentioned)
- industry_sector (e.g., oil & gas, healthcare, technology)

Return ONLY valid JSON in this format:
{{
  "agreement_type": "",
  "governing_law": "",
  "geography": [],
  "industry_sector": ""
}}

Text:
\"\"\"{text}\"\"\"
"""
        try:
            response = self.client.chat.completions.create(
                model="gpt-4o-mini",
                messages=[{"role": "user", "content": prompt}],
                temperature=0
            )
            raw_output = response.choices[0].message.content
            print("JSON Output: ", raw_output)

            # Clean the output to extract JSON
            cleaned_output = self._extract_json_from_response(raw_output)
            return json.loads(cleaned_output)
        except json.JSONDecodeError as e:
            logger.error(f"Invalid JSON from LLM: {cleaned_output}")
            return {"error": "Invalid JSON", "raw": raw_output}
        except Exception as e:
            logger.error(f"Error extracting metadata: {str(e)}")
            return {"error": str(e)}

    def _extract_json_from_response(self, response: str) -> str:
        """Extract JSON from LLM response, handling markdown code blocks and extra formatting"""
        import re

        # Remove markdown code blocks
        response = re.sub(r'```json\s*', '', response)
        response = re.sub(r'```\s*', '', response)

        # Remove extra quotes at the beginning and end
        response = response.strip()
        if response.startswith('""""') and response.endswith('""""'):
            response = response[4:-4]
        elif response.startswith('"""') and response.endswith('"""'):
            response = response[3:-3]
        elif response.startswith('"') and response.endswith('"'):
            response = response[1:-1]

        # Find JSON object in the response
        json_match = re.search(r'\{.*\}', response, re.DOTALL)
        if json_match:
            return json_match.group(0)

        return response.strip()

    def process_document_metadata(self, chunks: List[str]) -> Dict:
        """Process chunks to extract metadata"""
        # Define queries for different metadata types
        queries = {
            "agreement_type": "type of legal agreement (e.g., NDA, Master Service Agreement, Franchise Agreement)",
            "governing_law": "clause that specifies governing law or jurisdiction",
            "geography": "any mention of regions, countries, or locations",
            "industry_sector": "type of industry, sector or field of work mentioned"
        }

        # Search for relevant chunks for each metadata type
        relevant_chunks = {}
        for key, query in queries.items():
            relevant_chunks[key] = self.search_chunks(chunks, query, top_n=3)

        # Merge relevant chunks into one text for LLM processing
        merged_text = ""
        for key, chunk_list in relevant_chunks.items():
            if chunk_list:
                merged_text += f"\n--- Relevant to {key} ---\n" + "\n".join(chunk_list)

        # Extract metadata using LLM
        if merged_text.strip():
            return self.extract_metadata_with_llm(merged_text)
        else:
            return {
                "agreement_type": "",
                "governing_law": "",
                "geography": [],
                "industry_sector": ""
            }

class DocumentService:
    def __init__(self):
        self.processor = DocumentProcessor()

    def create_document_record(self, db: Session, filename: str, original_filename: str,
                             file_path: str, file_size: int, file_type: str) -> Document:
        """Create a new document record in database"""
        document = Document(
            filename=filename,
            original_filename=original_filename,
            file_path=file_path,
            file_size=file_size,
            file_type=file_type,
            processing_status="pending"
        )
        db.add(document)
        db.commit()
        db.refresh(document)
        return document

    def update_document_status(self, db: Session, document_id: str, status: str,
                             error_message: str = None) -> None:
        """Update document processing status"""
        document = db.query(Document).filter(Document.id == document_id).first()
        if document:
            document.processing_status = status
            if error_message:
                document.error_message = error_message
            db.commit()

    def save_document_chunks(self, db: Session, document_id: str, chunks: List[str]) -> None:
        """Save document chunks with embeddings to database"""
        for i, chunk in enumerate(chunks):
            try:
                embedding = self.processor.get_embedding(chunk)
                chunk_record = DocumentChunk(
                    document_id=document_id,
                    chunk_index=i,
                    content=chunk
                )
                chunk_record.set_embedding(embedding)
                db.add(chunk_record)
            except Exception as e:
                logger.error(f"Error saving chunk {i} for document {document_id}: {str(e)}")

        db.commit()

    def process_single_document(self, db: Session, document: Document) -> Dict:
        """Process a single document and extract metadata"""
        try:
            # Update status to processing
            self.update_document_status(db, document.id, "processing")

            # Extract text from document
            text = self.processor.extract_text_from_document(document.file_path)

            if not text.strip():
                raise ValueError("No text could be extracted from the document")

            # Chunk the text
            chunks = self.processor.chunk_text_by_tokens(text)

            # Save chunks to database
            self.save_document_chunks(db, document.id, chunks)

            # Extract metadata
            metadata = self.processor.process_document_metadata(chunks)

            # Update document with metadata
            document.agreement_type = metadata.get("agreement_type", "")
            document.governing_law = metadata.get("governing_law", "")
            document.set_geography(metadata.get("geography", []))
            document.industry_sector = metadata.get("industry_sector", "")
            document.total_chunks = len(chunks)
            document.processing_status = "completed"

            db.commit()

            return {
                "status": "success",
                "document_id": document.id,
                "metadata": metadata,
                "total_chunks": len(chunks)
            }

        except Exception as e:
            error_msg = str(e)
            logger.error(f"Error processing document {document.id}: {error_msg}")
            self.update_document_status(db, document.id, "failed", error_msg)
            return {
                "status": "error",
                "document_id": document.id,
                "error": error_msg
            }

    def get_document_by_id(self, db: Session, document_id: str) -> Optional[Document]:
        """Get document by ID"""
        return db.query(Document).filter(Document.id == document_id).first()

    def get_all_documents(self, db: Session, skip: int = 0, limit: int = 100) -> List[Document]:
        """Get all documents with pagination"""
        return db.query(Document).offset(skip).limit(limit).all()

    def search_documents(self, db: Session, query: str, top_n: int = 5) -> List[Dict]:
        """Search documents by content similarity"""
        try:
            # Get query embedding
            query_embedding = self.processor.get_embedding(query)

            # Get all chunks with embeddings
            chunks = db.query(DocumentChunk).filter(DocumentChunk.embedding.isnot(None)).all()

            if not chunks:
                return []

            # Calculate similarities
            similarities = []
            for chunk in chunks:
                chunk_embedding = chunk.get_embedding()
                if chunk_embedding:
                    similarity = np.dot(query_embedding, chunk_embedding) / (
                        np.linalg.norm(query_embedding) * np.linalg.norm(chunk_embedding)
                    )
                    similarities.append((chunk, similarity))

            # Sort by similarity and get top results
            similarities.sort(key=lambda x: x[1], reverse=True)
            top_chunks = similarities[:top_n]

            # Get unique documents from top chunks
            document_ids = list(set([chunk.document_id for chunk, _ in top_chunks]))
            documents = db.query(Document).filter(Document.id.in_(document_ids)).all()

            # Create result with similarity scores
            results = []
            for doc in documents:
                doc_chunks = [chunk for chunk, score in top_chunks if chunk.document_id == doc.id]
                max_score = max([score for chunk, score in top_chunks if chunk.document_id == doc.id])

                result = doc.to_dict()
                result['similarity_score'] = max_score
                result['matching_chunks'] = [chunk.content for chunk in doc_chunks]
                results.append(result)

            # Sort results by similarity score
            results.sort(key=lambda x: x['similarity_score'], reverse=True)
            return results

        except Exception as e:
            logger.error(f"Error searching documents: {str(e)}")
            return []

# Global service instance
document_service = DocumentService()