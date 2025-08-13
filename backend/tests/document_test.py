#!/usr/bin/env python3
"""
Test script for the document processing service
"""
import requests
import json
from pathlib import Path

BASE_URL = "http://localhost:8000"

def test_health_check():
    """Test the health check endpoint"""
    print("Testing health check...")
    response = requests.get(f"{BASE_URL}/health")
    print(f"Status: {response.status_code}")
    print(f"Response: {response.json()}")
    print()

def test_upload_document(file_path: str):
    """Test document upload"""
    print(f"Testing document upload: {file_path}")
    
    if not Path(file_path).exists():
        print(f"File not found: {file_path}")
        return None
    
    with open(file_path, 'rb') as f:
        files = {'files': (Path(file_path).name, f, 'application/octet-stream')}
        response = requests.post(f"{BASE_URL}/documents/upload", files=files)
    
    print(f"Status: {response.status_code}")
    result = response.json()
    print(f"Response: {json.dumps(result, indent=2)}")
    print()
    
    if result.get('documents'):
        return result['documents'][0]['id']
    return None

def test_get_documents():
    """Test getting all documents"""
    print("Testing get all documents...")
    response = requests.get(f"{BASE_URL}/documents/")
    print(f"Status: {response.status_code}")
    result = response.json()
    print(f"Found {len(result)} documents")
    for doc in result:
        print(f"  - {doc['original_filename']} ({doc['processing_status']})")
    print()

def test_search_documents(query: str):
    """Test document search"""
    print(f"Testing document search: '{query}'")
    payload = {"query": query, "top_n": 3}
    response = requests.post(f"{BASE_URL}/documents/search", json=payload)
    print(f"Status: {response.status_code}")
    result = response.json()
    print(f"Found {result['total_results']} results")
    for i, doc in enumerate(result['results']):
        print(f"  {i+1}. {doc['original_filename']} (score: {doc.get('similarity_score', 'N/A'):.3f})")
        print(f"     Agreement Type: {doc.get('agreement_type', 'N/A')}")
        print(f"     Industry: {doc.get('industry_sector', 'N/A')}")
    print()

def main():
    """Run all tests"""
    print("=== Document Processing Service Test ===\n")
    
    # Test health check
    test_health_check()
    
    # Test document upload (you'll need to provide actual file paths)
    # document_id = test_upload_document("path/to/your/document.pdf")
    
    # Test getting all documents
    test_get_documents()
    
    # Test search
    test_search_documents("agreement type")
    test_search_documents("governing law")
    test_search_documents("technology sector")

if __name__ == "__main__":
    main()
