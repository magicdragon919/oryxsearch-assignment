#!/usr/bin/env python3
"""
Test script for expanded search functionality (abbreviations and full names)
"""
import requests
import json

BASE_URL = "http://localhost:8000"

def test_expanded_search():
    """Test expanded search with abbreviations and full names"""
    
    # Test cases for agreement types
    agreement_test_cases = [
        "Show me all NDAs",
        "Find Non-Disclosure Agreements",
        "List confidentiality agreements",
        "Show me all MSAs", 
        "Find Master Service Agreements",
        "List all SLAs",
        "Show Service Level Agreements",
        "Find employment contracts",
        "Show franchise agreements"
    ]
    
    # Test cases for jurisdictions
    jurisdiction_test_cases = [
        "Which agreements are governed by UAE law?",
        "Find documents governed by United Arab Emirates law",
        "Show agreements under US law",
        "Find contracts governed by United States law",
        "List documents under USA jurisdiction",
        "Show UK governed agreements",
        "Find United Kingdom contracts"
    ]
    
    # Test cases for industries
    industry_test_cases = [
        "Find tech agreements",
        "Show technology sector contracts",
        "List IT agreements",
        "Find Information Technology contracts",
        "Show oil & gas agreements",
        "Find petroleum industry contracts",
        "List healthcare agreements",
        "Show medical sector contracts"
    ]
    
    all_test_cases = agreement_test_cases + jurisdiction_test_cases + industry_test_cases
    
    print("=== Testing Expanded Search (Abbreviations & Full Names) ===\n")
    
    for i, question in enumerate(all_test_cases, 1):
        print(f"{i}. Testing: '{question}'")
        
        payload = {"question": question}
        response = requests.post(f"{BASE_URL}/documents/query", json=payload)
        
        if response.status_code == 200:
            result = response.json()
            print(f"   Found {len(result)} results:")
            for doc in result:
                print(f"   - {doc}")
        else:
            print(f"   Error: {response.status_code} - {response.text}")
        
        print()

def test_term_expansion():
    """Test the term expansion logic"""
    from services.query_service import QueryParser
    
    parser = QueryParser()
    
    test_terms = [
        "NDA",
        "Non-Disclosure Agreement", 
        "MSA",
        "UAE",
        "United States",
        "tech",
        "oil & gas"
    ]
    
    print("=== Testing Term Expansion Logic ===\n")
    
    for term in test_terms:
        expanded = parser.expand_search_terms(term)
        print(f"'{term}' expands to: {expanded}")
    
    print()

def main():
    """Run all tests"""
    print("=== Enhanced Search Testing with Abbreviations & Full Names ===\n")
    
    # Test term expansion logic
    try:
        test_term_expansion()
    except Exception as e:
        print(f"Term expansion test failed: {e}\n")
    
    # Test actual API calls
    test_expanded_search()

if __name__ == "__main__":
    main()
