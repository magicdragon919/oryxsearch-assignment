from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from database import get_db
from services.dashboard_service import dashboard_service
from schema.dashboard import DashboardData
from utils.auth import get_current_active_user
from models.user import User

router = APIRouter(prefix="/dashboard", tags=["dashboard"])

@router.get("/", response_model=DashboardData)
async def get_dashboard_data(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """
    Dashboard Data API - Get counts and aggregations of metadata fields
    
    Returns aggregated data for dashboard visualizations including:
    - Agreement types count (NDA, MSA, etc.)
    - Jurisdictions count (UAE, US, etc.)
    - Industries count (Technology, Oil & Gas, etc.)
    - Total documents count
    - Processing status breakdown
    - Geography summary
    
    Example response:
    {
        "agreement_types": {"NDA": 4, "MSA": 3},
        "jurisdictions": {"UAE": 5, "UK": 2},
        "industries": {"Technology": 3, "Oil & Gas": 4},
        "total_documents": 10,
        "processing_status": {"completed": 8, "processing": 1, "failed": 1},
        "geography_summary": {"UAE": 5, "Brazil": 3}
    }
    """
    return dashboard_service.get_dashboard_data(db)
