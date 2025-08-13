#!/usr/bin/env python3
"""
Database initialization script
Creates tables and adds default admin user
"""

from database import create_tables, SessionLocal
from models.user import User
from utils.auth import get_password_hash
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

def init_database():
    """Initialize database with tables and default data"""
    try:
        # Create all tables
        create_tables()
        logger.info("Database tables created successfully")
        
        # Create database session
        db = SessionLocal()
        
        try:
            # Check if admin user already exists
            admin_user = db.query(User).filter(User.username == "admin").first()
            
            if not admin_user:
                # Create default admin user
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
                db.refresh(admin_user)
                
                logger.info("Default admin user created successfully")
                logger.info("Username: admin")
                logger.info("Password: password")
            else:
                logger.info("Admin user already exists")
                
        finally:
            db.close()
            
    except Exception as e:
        logger.error(f"Error initializing database: {str(e)}")
        raise

if __name__ == "__main__":
    init_database()
