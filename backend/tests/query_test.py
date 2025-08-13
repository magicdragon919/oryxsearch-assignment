#!/usr/bin/env python3
"""
Test script for the document processing service with Mass Interrogation API
"""
import requests
import json
from pathlib import Path

BASE_URL = "http://localhost:8000"

def test_health_check():
    """Test the health check endpoint"""
    print("=== Testing Health Check ===")
    response = requests.get(f"{BASE_URL}/health")
    print(f"Status: {response.status_code}")
    print(f"Response: {response.json()}")
    print()

def test_get_documents():
    """Test getting all documents"""
    print("=== Testing Get All Documents ===")
    response = requests.get(f"{BASE_URL}/documents/")
    print(f"Status: {response.status_code}")
    result = response.json()
    print(f"Found {len(result)} documents")
    for doc in result:
        print(f"  - {doc['original_filename']} ({doc['processing_status']})")
        print(f"    Agreement Type: {doc.get('agreement_type', 'N/A')}")
        print(f"    Governing Law: {doc.get('governing_law', 'N/A')}")
        print(f"    Geography: {doc.get('geography', [])}")
        print(f"    Industry: {doc.get('industry_sector', 'N/A')}")
    print()
    return result

def test_query_documents(question: str):
    """Test natural language query (Mass Interrogation API)"""
    print(f"=== Testing Natural Language Query ===")
    print(f"Question: '{question}'")
    payload = {"question": question}
    response = requests.post(f"{BASE_URL}/documents/query", json=payload)
    print(f"Status: {response.status_code}")

    if response.status_code != 200:
        print(f"Error: {response.text}")
        return

    result = response.json()
    print(f"Found {len(result)} results:")
    print(f"Response: {json.dumps(result, indent=2)}")
    print()

def test_download_document(document_id: str):
    """Test document download"""
    print(f"=== Testing Document Download ===")
    print(f"Document ID: {document_id}")
    response = requests.get(f"{BASE_URL}/documents/{document_id}/download")
    print(f"Status: {response.status_code}")
    if response.status_code == 200:
        print(f"Content-Type: {response.headers.get('content-type', 'N/A')}")
        print(f"Content-Length: {response.headers.get('content-length', 'N/A')} bytes")
        print("Download successful!")
    else:
        print(f"Error: {response.text}")
    print()

def main():
    """Run all tests"""
    print("=== Document Processing Service with Mass Interrogation API Test ===\n")
    
    # Test health check
    test_health_check()
    
    # Get all documents to see what we have
    documents = test_get_documents()
    
    if not documents:
        print("No documents found. Please upload some documents first.")
        return
    
    # Test various natural language queries
    test_queries = [
        "Which agreements are governed by UAE law?",
        "Show me all NDAs",
        "Find technology sector agreements", 
        "What documents mention Brazil?",
        "List all franchise agreements",
        "Which contracts are governed by US law?",
        "Show me agreements in the healthcare industry",
        "Find documents that mention Dubai or Abu Dhabi",
        "What are the non-disclosure agreements?",
        "Show me all service agreements"
    ]
    
    for query in test_queries:
        test_query_documents(query)
    
    # Test download functionality with first document
    if documents:
        first_doc_id = documents[0]['id']
        test_download_document(first_doc_id)

if __name__ == "__main__":
    main()
