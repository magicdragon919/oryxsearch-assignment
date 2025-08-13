#!/usr/bin/env python3
"""
Test script for the Dashboard Data API
"""
import requests
import json

BASE_URL = "http://localhost:8000"

def test_dashboard_endpoint():
    """Test the dashboard data endpoint"""
    print("=== Testing Dashboard Data API ===")
    
    response = requests.get(f"{BASE_URL}/dashboard/")
    print(f"Status: {response.status_code}")
    
    if response.status_code == 200:
        data = response.json()
        print(f"Dashboard Data:")
        print(json.dumps(data, indent=2))
        
        # Print summary
        print(f"\n=== Dashboard Summary ===")
        print(f"Total Documents: {data.get('total_documents', 0)}")
        
        print(f"\nAgreement Types:")
        for agreement_type, count in data.get('agreement_types', {}).items():
            print(f"  - {agreement_type}: {count}")
        
        print(f"\nJurisdictions:")
        for jurisdiction, count in data.get('jurisdictions', {}).items():
            print(f"  - {jurisdiction}: {count}")
        
        print(f"\nIndustries:")
        for industry, count in data.get('industries', {}).items():
            print(f"  - {industry}: {count}")
        
        print(f"\nProcessing Status:")
        for status, count in data.get('processing_status', {}).items():
            print(f"  - {status}: {count}")
        
        print(f"\nGeography Summary:")
        for location, count in data.get('geography_summary', {}).items():
            print(f"  - {location}: {count}")
        
    else:
        print(f"Error: {response.text}")
    
    print()

def test_dashboard_with_documents():
    """Test dashboard after checking available documents"""
    print("=== Testing Dashboard with Document Context ===")
    
    # First, get all documents to see what we have
    print("Available Documents:")
    response = requests.get(f"{BASE_URL}/documents/")
    if response.status_code == 200:
        documents = response.json()
        print(f"Found {len(documents)} documents:")
        for doc in documents:
            print(f"  - {doc['original_filename']}")
            print(f"    Agreement Type: {doc.get('agreement_type', 'N/A')}")
            print(f"    Governing Law: {doc.get('governing_law', 'N/A')}")
            print(f"    Industry: {doc.get('industry_sector', 'N/A')}")
            print(f"    Status: {doc.get('processing_status', 'N/A')}")
    else:
        print(f"Error getting documents: {response.text}")
    
    print("\n" + "="*50)
    
    # Now test the dashboard
    test_dashboard_endpoint()

def test_dashboard_api_format():
    """Test that dashboard returns the expected format"""
    print("=== Testing Dashboard API Format ===")
    
    response = requests.get(f"{BASE_URL}/dashboard/")
    
    if response.status_code == 200:
        data = response.json()
        
        # Check required fields
        required_fields = [
            'agreement_types', 
            'jurisdictions', 
            'industries', 
            'total_documents', 
            'processing_status', 
            'geography_summary'
        ]
        
        print("Checking required fields:")
        for field in required_fields:
            if field in data:
                print(f"  ✓ {field}: {type(data[field])}")
            else:
                print(f"  ✗ {field}: MISSING")
        
        # Validate data types
        print("\nValidating data types:")
        if isinstance(data.get('agreement_types'), dict):
            print("  ✓ agreement_types is dict")
        else:
            print("  ✗ agreement_types should be dict")
        
        if isinstance(data.get('total_documents'), int):
            print("  ✓ total_documents is int")
        else:
            print("  ✗ total_documents should be int")
        
        # Check if counts are reasonable
        print("\nData validation:")
        total_docs = data.get('total_documents', 0)
        agreement_count = sum(data.get('agreement_types', {}).values())
        
        print(f"  Total documents: {total_docs}")
        print(f"  Sum of agreement types: {agreement_count}")
        
        if agreement_count <= total_docs:
            print("  ✓ Agreement type counts are reasonable")
        else:
            print("  ⚠ Agreement type counts exceed total documents")
    
    else:
        print(f"Error: {response.status_code} - {response.text}")
    
    print()

def main():
    """Run all dashboard tests"""
    print("=== Dashboard Data API Testing ===\n")
    
    # Test basic endpoint
    test_dashboard_endpoint()
    
    # Test with document context
    test_dashboard_with_documents()
    
    # Test API format
    test_dashboard_api_format()

if __name__ == "__main__":
    main()
