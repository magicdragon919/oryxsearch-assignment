import json
import logging
from typing import List
from sqlalchemy.orm import Session
from openai import OpenAI

from config import settings
from models.document import Document, DocumentChunk
from schema.query import QueryFilters, QueryResponse
from services.document_service import DocumentProcessor

logger = logging.getLogger(__name__)

class QueryParser:
    def __init__(self):
        if not settings.OPENAI_API_KEY:
            raise ValueError("OPENAI_API_KEY is required")

        self.client = OpenAI(api_key=settings.OPENAI_API_KEY)
        self.processor = DocumentProcessor()

        # Legal term mappings for abbreviations and full names
        self.legal_term_mappings = {
            # Agreement types
            "nda": ["nda", "non-disclosure agreement", "confidentiality agreement", "non disclosure agreement"],
            "non-disclosure agreement": ["nda", "non-disclosure agreement", "confidentiality agreement", "non disclosure agreement"],
            "confidentiality agreement": ["nda", "non-disclosure agreement", "confidentiality agreement", "non disclosure agreement"],

            "msa": ["msa", "master service agreement", "master services agreement"],
            "master service agreement": ["msa", "master service agreement", "master services agreement"],
            "master services agreement": ["msa", "master service agreement", "master services agreement"],

            "sla": ["sla", "service level agreement", "service-level agreement"],
            "service level agreement": ["sla", "service level agreement", "service-level agreement"],
            "service-level agreement": ["sla", "service level agreement", "service-level agreement"],

            "sow": ["sow", "statement of work", "statement-of-work"],
            "statement of work": ["sow", "statement of work", "statement-of-work"],
            "statement-of-work": ["sow", "statement of work", "statement-of-work"],

            "psa": ["psa", "professional services agreement", "professional service agreement"],
            "professional services agreement": ["psa", "professional services agreement", "professional service agreement"],
            "professional service agreement": ["psa", "professional services agreement", "professional service agreement"],

            "employment contract": ["employment contract", "employment agreement", "work contract", "job contract"],
            "employment agreement": ["employment contract", "employment agreement", "work contract", "job contract"],

            "franchise agreement": ["franchise agreement", "franchising agreement", "franchise contract"],
            "franchising agreement": ["franchise agreement", "franchising agreement", "franchise contract"],
            "franchise contract": ["franchise agreement", "franchising agreement", "franchise contract"],

            "supply agreement": ["supply agreement", "supplier agreement", "supply contract", "supplier contract"],
            "supplier agreement": ["supply agreement", "supplier agreement", "supply contract", "supplier contract"],
            "supply contract": ["supply agreement", "supplier agreement", "supply contract", "supplier contract"],
            "supplier contract": ["supply agreement", "supplier agreement", "supply contract", "supplier contract"],

            # Jurisdictions
            "uae": ["uae", "united arab emirates", "emirates", "dubai", "abu dhabi"],
            "united arab emirates": ["uae", "united arab emirates", "emirates", "dubai", "abu dhabi"],
            "emirates": ["uae", "united arab emirates", "emirates", "dubai", "abu dhabi"],

            "usa": ["usa", "united states", "united states of america", "us", "america"],
            "us": ["usa", "united states", "united states of america", "us", "america"],
            "united states": ["usa", "united states", "united states of america", "us", "america"],
            "united states of america": ["usa", "united states", "united states of america", "us", "america"],
            "america": ["usa", "united states", "united states of america", "us", "america"],

            "uk": ["uk", "united kingdom", "britain", "great britain", "england"],
            "united kingdom": ["uk", "united kingdom", "britain", "great britain", "england"],
            "britain": ["uk", "united kingdom", "britain", "great britain", "england"],
            "great britain": ["uk", "united kingdom", "britain", "great britain", "england"],

            # Industries
            "tech": ["tech", "technology", "it", "information technology", "software"],
            "technology": ["tech", "technology", "it", "information technology", "software"],
            "it": ["tech", "technology", "it", "information technology", "software"],
            "information technology": ["tech", "technology", "it", "information technology", "software"],
            "software": ["tech", "technology", "it", "information technology", "software"],

            "oil and gas": ["oil and gas", "oil & gas", "petroleum", "energy", "o&g"],
            "oil & gas": ["oil and gas", "oil & gas", "petroleum", "energy", "o&g"],
            "petroleum": ["oil and gas", "oil & gas", "petroleum", "energy", "o&g"],
            "o&g": ["oil and gas", "oil & gas", "petroleum", "energy", "o&g"],

            "healthcare": ["healthcare", "health care", "medical", "pharma", "pharmaceutical"],
            "health care": ["healthcare", "health care", "medical", "pharma", "pharmaceutical"],
            "medical": ["healthcare", "health care", "medical", "pharma", "pharmaceutical"],
            "pharma": ["healthcare", "health care", "medical", "pharma", "pharmaceutical"],
            "pharmaceutical": ["healthcare", "health care", "medical", "pharma", "pharmaceutical"],
        }

    def expand_search_terms(self, term: str) -> List[str]:
        """Expand a search term to include abbreviations and full names"""
        if not term:
            return []

        term_lower = term.lower().strip()

        # Check if the term has mappings
        if term_lower in self.legal_term_mappings:
            return self.legal_term_mappings[term_lower]

        # If no direct mapping, check if it's part of any mapping
        expanded_terms = [term_lower]
        for key, values in self.legal_term_mappings.items():
            if term_lower in values and term_lower != key:
                expanded_terms.extend(values)
                break

        return list(set(expanded_terms))  # Remove duplicates
    
    def parse_natural_language_query(self, question: str) -> QueryFilters:
        """Parse natural language question into structured filters"""
        prompt = f"""
You are a legal document query parser. Parse the following natural language question into structured filters for searching legal documents.

Available filter fields:
- agreement_type: Type of legal agreement (e.g., "NDA", "Non-Disclosure Agreement", "MSA", "Master Service Agreement", "Franchise Agreement", "Service Agreement", "Employment Contract")
- governing_law: Jurisdiction or country/state (e.g., "UAE", "United Arab Emirates", "Brazil", "United States", "US", "California")
- geography: List of locations mentioned (e.g., ["UAE", "Dubai"], ["Brazil", "Rio de Janeiro"])
- industry_sector: Business sector (e.g., "technology", "tech", "IT", "healthcare", "oil & gas", "finance")
- search_type: "filter" for exact matches, "semantic" for content similarity, "hybrid" for both

Important: Recognize both abbreviations and full names:
- NDA = Non-Disclosure Agreement = Confidentiality Agreement
- MSA = Master Service Agreement
- SLA = Service Level Agreement
- UAE = United Arab Emirates
- US = USA = United States = America
- UK = United Kingdom = Britain
- Tech = Technology = IT = Information Technology

Determine the most appropriate search strategy:
- Use "filter" when the question asks for specific metadata values
- Use "semantic" when the question asks about content or concepts
- Use "hybrid" when both are needed

Return ONLY valid JSON in this format:
{{
  "agreement_type": null,
  "governing_law": null,
  "geography": null,
  "industry_sector": null,
  "search_type": "filter"
}}

Question: "{question}"
"""
        
        try:
            response = self.client.chat.completions.create(
                model="gpt-4o-mini",
                messages=[{"role": "user", "content": prompt}],
                temperature=0
            )
            raw_output = response.choices[0].message.content
            logger.info(f"Query parsing output: {raw_output}")
            
            # Clean the output to extract JSON
            cleaned_output = self._extract_json_from_response(raw_output)
            parsed_filters = json.loads(cleaned_output)
            
            return QueryFilters(**parsed_filters)
            
        except Exception as e:
            logger.error(f"Error parsing query: {str(e)}")
            # Fallback to semantic search
            return QueryFilters(search_type="semantic")
    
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

class QueryService:
    def __init__(self):
        self.parser = QueryParser()
        self.processor = DocumentProcessor()
    
    def execute_query(self, db: Session, question: str) -> QueryResponse:
        """Execute natural language query and return structured results"""
        try:
            # Parse the question into filters
            filters = self.parser.parse_natural_language_query(question)
            logger.info(f"Parsed filters: {filters}")
            
            # Execute the appropriate search strategy
            if filters.search_type == "filter":
                documents = self._filter_documents(db, filters)
            elif filters.search_type == "semantic":
                documents = self._semantic_search_documents(db, question)
            else:  # hybrid
                filter_docs = self._filter_documents(db, filters)
                semantic_docs = self._semantic_search_documents(db, question)
                # Combine and deduplicate
                doc_ids = set()
                documents = []
                for doc in filter_docs + semantic_docs:
                    if doc.id not in doc_ids:
                        documents.append(doc)
                        doc_ids.add(doc.id)
            
            # Convert to simplified response format with only relevant fields
            results = []
            for doc in documents:
                result = self._create_simplified_result(doc, filters)
                results.append(result)

            # Return simple list format instead of complex response object
            return results
            
        except Exception as e:
            logger.error(f"Error executing query: {str(e)}")
            return []

    def _create_simplified_result(self, doc: Document, filters: QueryFilters) -> dict:
        """Create simplified result with only relevant fields based on the query"""
        # Always include document name, ID, and download info for frontend functionality
        result = {
            "document": doc.original_filename,
            "document_id": str(doc.id),
            "original_filename": doc.original_filename,
            "download_url": f"/documents/{doc.id}/download"
        }

        # Add fields based on what was queried
        if filters.agreement_type:
            result["agreement_type"] = doc.agreement_type

        if filters.governing_law:
            result["governing_law"] = doc.governing_law

        if filters.geography:
            result["geography"] = doc.get_geography()

        if filters.industry_sector:
            result["industry_sector"] = doc.industry_sector

        # For semantic search, include all available metadata
        if filters.search_type == "semantic":
            if doc.agreement_type:
                result["agreement_type"] = doc.agreement_type
            if doc.governing_law:
                result["governing_law"] = doc.governing_law
            if doc.get_geography():
                result["geography"] = doc.get_geography()
            if doc.industry_sector:
                result["industry_sector"] = doc.industry_sector

        return result
    
    def _filter_documents(self, db: Session, filters: QueryFilters) -> List[Document]:
        """Filter documents based on metadata criteria with expanded search terms"""
        from sqlalchemy import or_

        query = db.query(Document).filter(Document.processing_status == "completed")

        if filters.agreement_type:
            # Expand search terms for agreement type
            expanded_terms = self.parser.expand_search_terms(filters.agreement_type)
            agreement_conditions = []
            for term in expanded_terms:
                agreement_conditions.append(Document.agreement_type.ilike(f"%{term}%"))
            if agreement_conditions:
                query = query.filter(or_(*agreement_conditions))

        if filters.governing_law:
            # Expand search terms for governing law
            expanded_terms = self.parser.expand_search_terms(filters.governing_law)
            law_conditions = []
            for term in expanded_terms:
                law_conditions.append(Document.governing_law.ilike(f"%{term}%"))
            if law_conditions:
                query = query.filter(or_(*law_conditions))

        if filters.industry_sector:
            # Expand search terms for industry sector
            expanded_terms = self.parser.expand_search_terms(filters.industry_sector)
            industry_conditions = []
            for term in expanded_terms:
                industry_conditions.append(Document.industry_sector.ilike(f"%{term}%"))
            if industry_conditions:
                query = query.filter(or_(*industry_conditions))

        if filters.geography:
            # Expand search terms for geography
            geography_conditions = []
            for location in filters.geography:
                expanded_terms = self.parser.expand_search_terms(location)
                for term in expanded_terms:
                    geography_conditions.append(Document.geography.like(f"%{term}%"))
            if geography_conditions:
                query = query.filter(or_(*geography_conditions))

        return query.all()
    
    def _semantic_search_documents(self, db: Session, question: str, top_n: int = 10) -> List[Document]:
        """Search documents using semantic similarity"""
        try:
            # Get query embedding
            query_embedding = self.processor.get_embedding(question)
            
            # Get all chunks with embeddings
            chunks = db.query(DocumentChunk).filter(DocumentChunk.embedding.isnot(None)).all()
            
            if not chunks:
                return []
            
            # Calculate similarities
            import numpy as np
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
            
            return documents
            
        except Exception as e:
            logger.error(f"Error in semantic search: {str(e)}")
            return []

# Global service instance
query_service = QueryService()
