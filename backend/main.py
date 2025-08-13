from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
import uvicorn
import logging

from config import settings
from database import create_tables
from routes.documents import router as documents_router
from routes.query import router as query_router
from routes.dashboard import router as dashboard_router
from routes.auth import router as auth_router

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Create FastAPI app
app = FastAPI(
    title="Document Processing Service",
    description="A service for processing PDF and DOCX documents with AI-powered metadata extraction",
    version="1.0.0"
)

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],  # React frontend
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(auth_router)
app.include_router(documents_router)
app.include_router(query_router)
app.include_router(dashboard_router)

@app.on_event("startup")
async def startup_event():
    """Initialize database on startup"""
    try:
        # Import models to ensure they're registered
        from models import User, Document, DocumentChunk

        create_tables()
        logger.info("Database tables created successfully")

        # Initialize default admin user
        from database import SessionLocal
        from utils.auth import get_password_hash

        db = SessionLocal()
        try:
            # Check if admin user exists
            admin_user = db.query(User).filter(User.username == "admin").first()
            if not admin_user:
                admin_user = User(
                    username="admin",
                    email="admin@example.com",
                    full_name="System Administrator",
                    role="admin",
                    hashed_password=get_password_hash("password"),
                    is_active=True
                )
                db.add(admin_user)
                db.commit()
                logger.info("Default admin user created (username: admin, password: password)")
            else:
                logger.info("Admin user already exists")
        finally:
            db.close()

        # Validate OpenAI API key
        if not settings.OPENAI_API_KEY:
            logger.warning("OPENAI_API_KEY not set. Document processing will fail.")

        logger.info(f"Upload directory: {settings.UPLOAD_DIR}")
        logger.info("Application started successfully")
    except Exception as e:
        logger.error(f"Error during startup: {str(e)}")
        raise

@app.get("/")
async def root():
    """Root endpoint"""
    return {
        "message": "Document Processing Service",
        "version": "1.0.0",
        "status": "running"
    }

@app.get("/health")
async def health_check():
    """Health check endpoint"""
    return {
        "status": "healthy",
        "openai_configured": bool(settings.OPENAI_API_KEY),
        "upload_dir": settings.UPLOAD_DIR
    }

@app.exception_handler(Exception)
async def global_exception_handler(request, exc):
    """Global exception handler"""
    logger.error(f"Unhandled exception: {str(exc)}")
    return JSONResponse(
        status_code=500,
        content={"detail": "Internal server error"}
    )

if __name__ == "__main__":
    uvicorn.run(
        "main:app",
        host=settings.HOST,
        port=settings.PORT,
        reload=settings.DEBUG
    )