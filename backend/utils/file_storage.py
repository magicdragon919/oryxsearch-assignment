import os
import uuid
import shutil
from pathlib import Path
from typing import Optional, Tuple
from fastapi import UploadFile, HTTPException
from config import settings

class FileStorageManager:
    def __init__(self):
        self.upload_dir = Path(settings.UPLOAD_DIR)
        self.upload_dir.mkdir(parents=True, exist_ok=True)
    
    def validate_file(self, file: UploadFile) -> None:
        """Validate uploaded file"""
        # Check file extension
        file_ext = Path(file.filename).suffix.lower()
        if file_ext not in settings.SUPPORTED_EXTENSIONS:
            raise HTTPException(
                status_code=400,
                detail=f"Unsupported file type. Supported types: {', '.join(settings.SUPPORTED_EXTENSIONS)}"
            )
        
        # Check file size (this is approximate, actual size check happens during save)
        if hasattr(file, 'size') and file.size > settings.MAX_FILE_SIZE:
            raise HTTPException(
                status_code=400,
                detail=f"File too large. Maximum size: {settings.MAX_FILE_SIZE / 1024 / 1024:.1f}MB"
            )
    
    def generate_unique_filename(self, original_filename: str) -> str:
        """Generate unique filename while preserving extension"""
        file_ext = Path(original_filename).suffix.lower()
        unique_id = str(uuid.uuid4())
        return f"{unique_id}{file_ext}"
    
    async def save_file(self, file: UploadFile) -> Tuple[str, str, int]:
        """
        Save uploaded file to local storage
        Returns: (file_path, unique_filename, file_size)
        """
        self.validate_file(file)
        
        # Generate unique filename
        unique_filename = self.generate_unique_filename(file.filename)
        file_path = self.upload_dir / unique_filename
        
        # Save file
        file_size = 0
        try:
            with open(file_path, "wb") as buffer:
                content = await file.read()
                file_size = len(content)
                
                # Check actual file size
                if file_size > settings.MAX_FILE_SIZE:
                    raise HTTPException(
                        status_code=400,
                        detail=f"File too large. Maximum size: {settings.MAX_FILE_SIZE / 1024 / 1024:.1f}MB"
                    )
                
                buffer.write(content)
        except Exception as e:
            # Clean up if save failed
            if file_path.exists():
                file_path.unlink()
            raise HTTPException(status_code=500, detail=f"Failed to save file: {str(e)}")
        
        return str(file_path), unique_filename, file_size
    
    def delete_file(self, file_path: str) -> bool:
        """Delete file from storage"""
        try:
            path = Path(file_path)
            if path.exists() and path.is_file():
                path.unlink()
                return True
            return False
        except Exception:
            return False
    
    def get_file_path(self, filename: str) -> Optional[Path]:
        """Get full path to file"""
        file_path = self.upload_dir / filename
        return file_path if file_path.exists() else None
    
    def file_exists(self, filename: str) -> bool:
        """Check if file exists"""
        return (self.upload_dir / filename).exists()

# Global instance
file_storage = FileStorageManager()
