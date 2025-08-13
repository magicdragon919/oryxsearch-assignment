from pydantic import BaseModel
from typing import Dict

class DashboardData(BaseModel):
    agreement_types: Dict[str, int] = {}
    jurisdictions: Dict[str, int] = {}
    industries: Dict[str, int] = {}
    total_documents: int = 0
    processing_status: Dict[str, int] = {}
    geography_summary: Dict[str, int] = {}
