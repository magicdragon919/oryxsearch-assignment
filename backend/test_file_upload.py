#!/usr/bin/env python3
"""
Test script to verify file upload functionality and PDF validation
"""
import requests
import os
from pathlib import Path

BASE_URL = "http://localhost:8000"

def create_test_pdf():
    """Create a simple test PDF file"""
    try:
        from reportlab.pdfgen import canvas
        from reportlab.lib.pagesizes import letter
        
        test_file = "test_document.pdf"
        c = canvas.Canvas(test_file, pagesize=letter)
        c.drawString(100, 750, "This is a test PDF document")
        c.drawString(100, 730, "Agreement Type: Test Agreement")
        c.drawString(100, 710, "Governing Law: Test Jurisdiction")
        c.drawString(100, 690, "Industry: Technology")
        c.save()
        
        return test_file
    except ImportError:
        print("reportlab not installed. Creating a minimal PDF manually...")
        
        # Create a minimal PDF file manually
        test_file = "test_document.pdf"
        pdf_content = b"""%PDF-1.4
1 0 obj
<<
/Type /Catalog
/Pages 2 0 R
>>
endobj

2 0 obj
<<
/Type /Pages
/Kids [3 0 R]
/Count 1
>>
endobj

3 0 obj
<<
/Type /Page
/Parent 2 0 R
/MediaBox [0 0 612 792]
/Contents 4 0 R
>>
endobj

4 0 obj
<<
/Length 44
>>
stream
BT
/F1 12 Tf
100 700 Td
(Test PDF Document) Tj
ET
endstream
endobj

xref
0 5
0000000000 65535 f 
0000000009 00000 n 
0000000058 00000 n 
0000000115 00000 n 
0000000206 00000 n 
trailer
<<
/Size 5
/Root 1 0 R
>>
startxref
299
%%EOF"""
        
        with open(test_file, 'wb') as f:
            f.write(pdf_content)
        
        return test_file

def create_invalid_pdf():
    """Create an invalid PDF file for testing"""
    test_file = "invalid_document.pdf"
    with open(test_file, 'w') as f:
        f.write("This is not a PDF file, just text content")
    return test_file

def test_file_upload(file_path, expected_success=True):
    """Test uploading a file"""
    print(f"\nTesting upload of: {file_path}")
    
    if not os.path.exists(file_path):
        print(f"File {file_path} does not exist")
        return False
    
    try:
        with open(file_path, 'rb') as f:
            files = {'files': (os.path.basename(file_path), f, 'application/octet-stream')}
            response = requests.post(f"{BASE_URL}/documents/upload", files=files)
        
        print(f"Status Code: {response.status_code}")
        result = response.json()
        print(f"Response: {result}")
        
        if expected_success:
            if response.status_code == 200 and result.get('documents'):
                print("✅ Upload successful!")
                return True
            else:
                print("❌ Upload failed unexpectedly")
                return False
        else:
            if response.status_code != 200 or result.get('failed_files'):
                print("✅ Upload correctly failed as expected")
                return True
            else:
                print("❌ Upload should have failed but didn't")
                return False
                
    except Exception as e:
        print(f"❌ Error during upload: {str(e)}")
        return False

def test_health():
    """Test health endpoint"""
    print("Testing health endpoint...")
    try:
        response = requests.get(f"{BASE_URL}/health")
        print(f"Health Status: {response.status_code}")
        if response.status_code == 200:
            print("✅ Backend is healthy")
            return True
        else:
            print("❌ Backend health check failed")
            return False
    except Exception as e:
        print(f"❌ Cannot connect to backend: {str(e)}")
        return False

def main():
    """Run all tests"""
    print("=== File Upload Testing ===")
    
    # Test backend health
    if not test_health():
        print("Backend is not running. Please start the backend first.")
        return
    
    # Create test files
    print("\nCreating test files...")
    valid_pdf = create_test_pdf()
    invalid_pdf = create_invalid_pdf()
    
    try:
        # Test valid PDF upload
        test_file_upload(valid_pdf, expected_success=True)
        
        # Test invalid PDF upload
        test_file_upload(invalid_pdf, expected_success=False)
        
        print("\n=== Test Summary ===")
        print("If both tests passed, the file upload system is working correctly!")
        
    finally:
        # Clean up test files
        for file_path in [valid_pdf, invalid_pdf]:
            if os.path.exists(file_path):
                os.remove(file_path)
                print(f"Cleaned up: {file_path}")

if __name__ == "__main__":
    main()
