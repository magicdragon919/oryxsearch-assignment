import json
import logging
from typing import Dict, List
from sqlalchemy.orm import Session
from sqlalchemy import func
from collections import defaultdict, Counter

from models.document import Document
from schema.dashboard import DashboardData

logger = logging.getLogger(__name__)

class DashboardService:
    def __init__(self):
        pass
    
    def get_dashboard_data(self, db: Session) -> DashboardData:
        """Get aggregated dashboard data"""
        try:
            # Get all completed documents
            documents = db.query(Document).filter(
                Document.processing_status == "completed"
            ).all()
            
            # Initialize counters
            agreement_types = Counter()
            jurisdictions = Counter()
            industries = Counter()
            geography_summary = Counter()
            processing_status = Counter()
            
            # Count all documents by processing status
            all_documents = db.query(Document).all()
            for doc in all_documents:
                processing_status[doc.processing_status] += 1
            
            # Process completed documents for metadata aggregation
            for doc in documents:
                # Count agreement types
                if doc.agreement_type:
                    # Clean and normalize agreement type
                    agreement_type = self._normalize_agreement_type(doc.agreement_type)
                    agreement_types[agreement_type] += 1
                
                # Count governing law/jurisdictions
                if doc.governing_law:
                    # Clean and normalize jurisdiction
                    jurisdiction = self._normalize_jurisdiction(doc.governing_law)
                    jurisdictions[jurisdiction] += 1
                
                # Count industry sectors
                if doc.industry_sector:
                    # Clean and normalize industry
                    industry = self._normalize_industry(doc.industry_sector)
                    industries[industry] += 1
                
                # Count geography mentions
                geography_list = doc.get_geography()
                for location in geography_list:
                    if location:
                        # Clean and normalize location
                        location = self._normalize_location(location)
                        geography_summary[location] += 1
            
            return DashboardData(
                agreement_types=dict(agreement_types),
                jurisdictions=dict(jurisdictions),
                industries=dict(industries),
                total_documents=len(all_documents),
                processing_status=dict(processing_status),
                geography_summary=dict(geography_summary)
            )
            
        except Exception as e:
            logger.error(f"Error getting dashboard data: {str(e)}")
            return DashboardData()
    
    def _normalize_agreement_type(self, agreement_type: str) -> str:
        """Normalize agreement type for consistent counting"""
        if not agreement_type:
            return "Unknown"
        
        agreement_type = agreement_type.strip().upper()
        
        # Normalize common variations
        if any(term in agreement_type for term in ["NON-DISCLOSURE", "NON DISCLOSURE", "CONFIDENTIALITY"]):
            return "NDA"
        elif any(term in agreement_type for term in ["MASTER SERVICE", "MASTER SERVICES"]):
            return "MSA"
        elif any(term in agreement_type for term in ["SERVICE LEVEL", "SERVICE-LEVEL"]):
            return "SLA"
        elif any(term in agreement_type for term in ["STATEMENT OF WORK", "STATEMENT-OF-WORK"]):
            return "SOW"
        elif any(term in agreement_type for term in ["PROFESSIONAL SERVICE", "PROFESSIONAL SERVICES"]):
            return "PSA"
        elif any(term in agreement_type for term in ["EMPLOYMENT", "WORK CONTRACT", "JOB CONTRACT"]):
            return "Employment Contract"
        elif any(term in agreement_type for term in ["FRANCHISE", "FRANCHISING"]):
            return "Franchise Agreement"
        elif any(term in agreement_type for term in ["SUPPLY", "SUPPLIER"]):
            return "Supply Agreement"
        elif any(term in agreement_type for term in ["SERVICE AGREEMENT", "SERVICES AGREEMENT"]):
            return "Service Agreement"
        else:
            # Return title case for other types
            return agreement_type.title()
    
    def _normalize_jurisdiction(self, jurisdiction: str) -> str:
        """Normalize jurisdiction for consistent counting"""
        if not jurisdiction:
            return "Unknown"
        
        jurisdiction = jurisdiction.strip().upper()
        
        # Normalize common variations
        if any(term in jurisdiction for term in ["UAE", "UNITED ARAB EMIRATES", "EMIRATES"]):
            return "UAE"
        elif any(term in jurisdiction for term in ["UNITED STATES", "USA", "US", "AMERICA"]):
            return "United States"
        elif any(term in jurisdiction for term in ["UNITED KINGDOM", "UK", "BRITAIN", "GREAT BRITAIN"]):
            return "United Kingdom"
        elif any(term in jurisdiction for term in ["BRAZIL", "BRAZILIAN"]):
            return "Brazil"
        elif any(term in jurisdiction for term in ["CANADA", "CANADIAN"]):
            return "Canada"
        elif any(term in jurisdiction for term in ["AUSTRALIA", "AUSTRALIAN"]):
            return "Australia"
        elif any(term in jurisdiction for term in ["GERMANY", "GERMAN"]):
            return "Germany"
        elif any(term in jurisdiction for term in ["FRANCE", "FRENCH"]):
            return "France"
        elif any(term in jurisdiction for term in ["SINGAPORE", "SINGAPOREAN"]):
            return "Singapore"
        else:
            # Return title case for other jurisdictions
            return jurisdiction.title()
    
    def _normalize_industry(self, industry: str) -> str:
        """Normalize industry for consistent counting"""
        if not industry:
            return "Unknown"
        
        industry = industry.strip().upper()
        
        # Normalize common variations
        if any(term in industry for term in ["TECH", "TECHNOLOGY", "IT", "INFORMATION TECHNOLOGY", "SOFTWARE"]):
            return "Technology"
        elif any(term in industry for term in ["OIL", "GAS", "PETROLEUM", "ENERGY", "O&G"]):
            return "Oil & Gas"
        elif any(term in industry for term in ["HEALTHCARE", "HEALTH CARE", "MEDICAL", "PHARMA", "PHARMACEUTICAL"]):
            return "Healthcare"
        elif any(term in industry for term in ["FINANCE", "FINANCIAL", "BANKING", "BANK"]):
            return "Finance"
        elif any(term in industry for term in ["MANUFACTURING", "INDUSTRIAL", "FACTORY"]):
            return "Manufacturing"
        elif any(term in industry for term in ["RETAIL", "COMMERCE", "SALES"]):
            return "Retail"
        elif any(term in industry for term in ["CONSTRUCTION", "BUILDING", "REAL ESTATE"]):
            return "Construction"
        elif any(term in industry for term in ["EDUCATION", "EDUCATIONAL", "UNIVERSITY", "SCHOOL"]):
            return "Education"
        elif any(term in industry for term in ["TRANSPORTATION", "LOGISTICS", "SHIPPING"]):
            return "Transportation"
        elif any(term in industry for term in ["TELECOMMUNICATIONS", "TELECOM", "COMMUNICATIONS"]):
            return "Telecommunications"
        else:
            # Return title case for other industries
            return industry.title()
    
    def _normalize_location(self, location: str) -> str:
        """Normalize location for consistent counting"""
        if not location:
            return "Unknown"
        
        location = location.strip().upper()
        
        # Normalize common variations
        if any(term in location for term in ["UAE", "UNITED ARAB EMIRATES", "EMIRATES"]):
            return "UAE"
        elif any(term in location for term in ["DUBAI"]):
            return "Dubai"
        elif any(term in location for term in ["ABU DHABI", "ABUDHABI"]):
            return "Abu Dhabi"
        elif any(term in location for term in ["UNITED STATES", "USA", "US", "AMERICA"]):
            return "United States"
        elif any(term in location for term in ["UNITED KINGDOM", "UK", "BRITAIN"]):
            return "United Kingdom"
        elif any(term in location for term in ["BRAZIL", "BRAZILIAN"]):
            return "Brazil"
        elif any(term in location for term in ["RIO DE JANEIRO", "RIO"]):
            return "Rio de Janeiro"
        elif any(term in location for term in ["SAO PAULO", "SÃO PAULO"]):
            return "São Paulo"
        else:
            # Return title case for other locations
            return location.title()

# Global service instance
dashboard_service = DashboardService()
