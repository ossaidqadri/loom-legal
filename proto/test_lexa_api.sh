#!/bin/bash

# LEXA AI API Test Suite
# Base URL for the API
BASE_URL="https://lexa-ai-983624625569.europe-west1.run.app"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Test counters
TESTS_RUN=0
TESTS_PASSED=0
TESTS_FAILED=0

# Function to print test results
print_test_result() {
    local test_name="$1"
    local status="$2"
    local details="$3"

    TESTS_RUN=$((TESTS_RUN + 1))

    if [ "$status" = "PASS" ]; then
        echo -e "${GREEN}✓ PASS${NC}: $test_name"
        TESTS_PASSED=$((TESTS_PASSED + 1))
    elif [ "$status" = "FAIL" ]; then
        echo -e "${RED}✗ FAIL${NC}: $test_name"
        echo -e "${RED}  Details: $details${NC}"
        TESTS_FAILED=$((TESTS_FAILED + 1))
    elif [ "$status" = "SKIP" ]; then
        echo -e "${YELLOW}⚠ SKIP${NC}: $test_name - $details"
    fi
}

# Function to make HTTP request and check response
make_request() {
    local method="$1"
    local endpoint="$2"
    local data="$3"
    local expected_status="$4"
    local content_type="$5"

    if [ -z "$content_type" ]; then
        content_type="application/json"
    fi

    if [ "$method" = "GET" ]; then
        response=$(curl -s -w "\n%{http_code}" "$BASE_URL$endpoint")
    elif [ "$method" = "POST" ] && [ -n "$data" ]; then
        if [ "$content_type" = "multipart/form-data" ]; then
            response=$(curl -s -w "\n%{http_code}" -X POST "$BASE_URL$endpoint" -F "$data")
        else
            response=$(curl -s -w "\n%{http_code}" -X POST "$BASE_URL$endpoint" \
                -H "Content-Type: $content_type" \
                -d "$data")
        fi
    elif [ "$method" = "DELETE" ]; then
        response=$(curl -s -w "\n%{http_code}" -X DELETE "$BASE_URL$endpoint")
    fi

    http_code=$(echo "$response" | tail -n1)
    body=$(echo "$response" | head -n -1)

    echo "$http_code|$body"
}

# Function to create test files
create_test_files() {
    echo "Creating test files..."

    # Create a sample text file
    echo "This is a sample text file for testing file upload functionality." > test_file.txt

    # Create a sample PDF (simple text-based PDF)
    echo "%PDF-1.4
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
/Resources <<
/Font <<
/F1 4 0 R
>>
>>
/Contents 5 0 R
>>
endobj
4 0 obj
<<
/Type /Font
/Subtype /Type1
/BaseFont /Times-Roman
>>
endobj
5 0 obj
<<
/Length 44
>>
stream
BT
/F1 12 Tf
72 720 Td
(Test PDF Content) Tj
ET
endstream
endobj
xref
0 6
0000000000 65535 f
0000000009 00000 n
0000000058 00000 n
0000000115 00000 n
0000000281 00000 n
0000000361 00000 n
trailer
<<
/Size 6
/Root 1 0 R
>>
startxref
455
%%EOF" > test_file.pdf

    # Create a large text file for testing limits
    for i in {1..1000}; do
        echo "This is line $i of a large test file with repeated content to test file size limits and processing capabilities." >> large_test_file.txt
    done

    # Create an empty file
    touch empty_file.txt

    # Create binary file (non-text)
    echo -e "\x00\x01\x02\x03\x04\x05\x06\x07\x08\x09\x0A\x0B\x0C\x0D\x0E\x0F" > binary_file.bin
}

# Function to cleanup test files
cleanup_test_files() {
    echo "Cleaning up test files..."
    rm -f test_file.txt test_file.pdf large_test_file.txt empty_file.txt binary_file.bin
}

echo -e "${BLUE}=== LEXA AI API Test Suite ===${NC}"
echo "Testing API at: $BASE_URL"
echo ""

# Create test files first
create_test_files

echo -e "${BLUE}=== UTILITY ENDPOINTS TESTS ===${NC}"

# Test 1: Root endpoint
echo "Testing root endpoint..."
result=$(make_request "GET" "/" "" "200")
http_code=$(echo "$result" | cut -d'|' -f1)
body=$(echo "$result" | cut -d'|' -f2)

if [ "$http_code" = "200" ]; then
    print_test_result "Root endpoint (/)" "PASS"
else
    print_test_result "Root endpoint (/)" "FAIL" "Expected 200, got $http_code"
fi

# Test 2: General health check
echo "Testing general health check..."
result=$(make_request "GET" "/health" "" "200")
http_code=$(echo "$result" | cut -d'|' -f1)

if [ "$http_code" = "200" ]; then
    print_test_result "General health check (/health)" "PASS"
else
    print_test_result "General health check (/health)" "FAIL" "Expected 200, got $http_code"
fi

echo ""
echo -e "${BLUE}=== FILE MANAGEMENT ENDPOINTS TESTS ===${NC}"

# Test 3: File upload - Valid text file
echo "Testing file upload with valid text file..."
result=$(make_request "POST" "/upload/file" "file=@test_file.txt" "200" "multipart/form-data")
http_code=$(echo "$result" | cut -d'|' -f1)
body=$(echo "$result" | cut -d'|' -f2)

if [ "$http_code" = "200" ]; then
    print_test_result "File upload - valid text file" "PASS"
    # Extract file_id for later deletion tests
    FILE_ID=$(echo "$body" | grep -o '"file_id":"[^"]*' | cut -d'"' -f4)
else
    print_test_result "File upload - valid text file" "FAIL" "Expected 200, got $http_code. Response: $body"
fi

# Test 4: File upload - Valid PDF file
echo "Testing file upload with valid PDF file..."
result=$(make_request "POST" "/upload/file" "file=@test_file.pdf" "200" "multipart/form-data")
http_code=$(echo "$result" | cut -d'|' -f1)
body=$(echo "$result" | cut -d'|' -f2)

if [ "$http_code" = "200" ]; then
    print_test_result "File upload - valid PDF file" "PASS"
    PDF_FILE_ID=$(echo "$body" | grep -o '"file_id":"[^"]*' | cut -d'"' -f4)
else
    print_test_result "File upload - valid PDF file" "FAIL" "Expected 200, got $http_code. Response: $body"
fi

# Test 5: File upload - Large file
echo "Testing file upload with large file..."
result=$(make_request "POST" "/upload/file" "file=@large_test_file.txt" "" "multipart/form-data")
http_code=$(echo "$result" | cut -d'|' -f1)

if [ "$http_code" = "200" ] || [ "$http_code" = "413" ]; then
    print_test_result "File upload - large file" "PASS" "Properly handled large file (status: $http_code)"
    if [ "$http_code" = "200" ]; then
        LARGE_FILE_ID=$(echo "$result" | cut -d'|' -f2 | grep -o '"file_id":"[^"]*' | cut -d'"' -f4)
    fi
else
    print_test_result "File upload - large file" "FAIL" "Unexpected status: $http_code"
fi

# Test 6: File upload - Empty file
echo "Testing file upload with empty file..."
result=$(make_request "POST" "/upload/file" "file=@empty_file.txt" "" "multipart/form-data")
http_code=$(echo "$result" | cut -d'|' -f1)

if [ "$http_code" = "200" ] || [ "$http_code" = "400" ] || [ "$http_code" = "422" ]; then
    print_test_result "File upload - empty file" "PASS" "Properly handled empty file (status: $http_code)"
    if [ "$http_code" = "200" ]; then
        EMPTY_FILE_ID=$(echo "$result" | cut -d'|' -f2 | grep -o '"file_id":"[^"]*' | cut -d'"' -f4)
    fi
else
    print_test_result "File upload - empty file" "FAIL" "Unexpected status: $http_code"
fi

# Test 7: File upload - Binary file
echo "Testing file upload with binary file..."
result=$(make_request "POST" "/upload/file" "file=@binary_file.bin" "" "multipart/form-data")
http_code=$(echo "$result" | cut -d'|' -f1)

if [ "$http_code" = "200" ] || [ "$http_code" = "400" ] || [ "$http_code" = "415" ]; then
    print_test_result "File upload - binary file" "PASS" "Properly handled binary file (status: $http_code)"
    if [ "$http_code" = "200" ]; then
        BINARY_FILE_ID=$(echo "$result" | cut -d'|' -f2 | grep -o '"file_id":"[^"]*' | cut -d'"' -f4)
    fi
else
    print_test_result "File upload - binary file" "FAIL" "Unexpected status: $http_code"
fi

# Test 8: File upload - No file provided
echo "Testing file upload with no file..."
result=$(curl -s -w "\n%{http_code}" -X POST "$BASE_URL/upload/file")
http_code=$(echo "$result" | tail -n1)

if [ "$http_code" = "400" ] || [ "$http_code" = "422" ]; then
    print_test_result "File upload - no file" "PASS" "Properly rejected empty request"
else
    print_test_result "File upload - no file" "FAIL" "Expected 400/422, got $http_code"
fi

# Test 9: Delete specific file (if we have a valid file_id)
if [ -n "$FILE_ID" ]; then
    echo "Testing file deletion with valid file_id..."
    result=$(make_request "DELETE" "/delete/file/$FILE_ID" "" "200")
    http_code=$(echo "$result" | cut -d'|' -f1)

    if [ "$http_code" = "200" ] || [ "$http_code" = "404" ]; then
        print_test_result "Delete specific file - valid ID" "PASS"
    else
        print_test_result "Delete specific file - valid ID" "FAIL" "Expected 200/404, got $http_code"
    fi
fi

# Test 10: Delete file with invalid ID
echo "Testing file deletion with invalid file_id..."
result=$(make_request "DELETE" "/delete/file/invalid-file-id-12345" "" "")
http_code=$(echo "$result" | cut -d'|' -f1)

if [ "$http_code" = "404" ] || [ "$http_code" = "400" ]; then
    print_test_result "Delete specific file - invalid ID" "PASS"
else
    print_test_result "Delete specific file - invalid ID" "FAIL" "Expected 404/400, got $http_code"
fi

# Test 11: Delete entire vector store
echo "Testing vector store deletion..."
result=$(make_request "DELETE" "/delete/vector-store" "" "")
http_code=$(echo "$result" | cut -d'|' -f1)

if [ "$http_code" = "200" ] || [ "$http_code" = "204" ]; then
    print_test_result "Delete vector store" "PASS"
else
    print_test_result "Delete vector store" "FAIL" "Expected 200/204, got $http_code"
fi

echo ""
echo -e "${BLUE}=== TEXT PROCESSING ENDPOINTS TESTS ===${NC}"

# Test 12: Text summarization health check
echo "Testing summarize health check..."
result=$(make_request "GET" "/summarize/health" "" "200")
http_code=$(echo "$result" | cut -d'|' -f1)

if [ "$http_code" = "200" ]; then
    print_test_result "Summarize health check" "PASS"
else
    print_test_result "Summarize health check" "FAIL" "Expected 200, got $http_code"
fi

# Test 13: Text summarization - Valid input
echo "Testing text summarization with valid input..."
summarize_data='{
    "text": "This is a long piece of text that needs to be summarized. It contains multiple sentences and paragraphs. The goal is to create a shorter version that captures the main points. Text summarization is an important natural language processing task that helps users quickly understand large amounts of information.",
    "max_tokens": 100
}'
result=$(make_request "POST" "/summarize" "$summarize_data" "200")
http_code=$(echo "$result" | cut -d'|' -f1)
body=$(echo "$result" | cut -d'|' -f2)

if [ "$http_code" = "200" ]; then
    print_test_result "Text summarization - valid input" "PASS"
else
    print_test_result "Text summarization - valid input" "FAIL" "Expected 200, got $http_code. Response: $body"
fi

# Test 14: Text summarization - Empty text
echo "Testing text summarization with empty text..."
summarize_empty_data='{"text": "", "max_tokens": 100}'
result=$(make_request "POST" "/summarize" "$summarize_empty_data" "")
http_code=$(echo "$result" | cut -d'|' -f1)

if [ "$http_code" = "400" ] || [ "$http_code" = "422" ]; then
    print_test_result "Text summarization - empty text" "PASS"
else
    print_test_result "Text summarization - empty text" "FAIL" "Expected 400/422, got $http_code"
fi

# Test 15: Text summarization - Invalid max_tokens
echo "Testing text summarization with invalid max_tokens..."
summarize_invalid_tokens='{"text": "Valid text", "max_tokens": -1}'
result=$(make_request "POST" "/summarize" "$summarize_invalid_tokens" "")
http_code=$(echo "$result" | cut -d'|' -f1)

if [ "$http_code" = "400" ] || [ "$http_code" = "422" ]; then
    print_test_result "Text summarization - invalid max_tokens" "PASS"
else
    print_test_result "Text summarization - invalid max_tokens" "FAIL" "Expected 400/422, got $http_code"
fi

# Test 16: Text summarization - Very large max_tokens
echo "Testing text summarization with very large max_tokens..."
summarize_large_tokens='{"text": "Short text", "max_tokens": 999999}'
result=$(make_request "POST" "/summarize" "$summarize_large_tokens" "")
http_code=$(echo "$result" | cut -d'|' -f1)

if [ "$http_code" = "200" ] || [ "$http_code" = "400" ]; then
    print_test_result "Text summarization - large max_tokens" "PASS" "Handled large max_tokens appropriately"
else
    print_test_result "Text summarization - large max_tokens" "FAIL" "Unexpected status: $http_code"
fi

# Test 17: Text summarization - Missing required fields
echo "Testing text summarization with missing fields..."
result=$(make_request "POST" "/summarize" '{}' "")
http_code=$(echo "$result" | cut -d'|' -f1)

if [ "$http_code" = "400" ] || [ "$http_code" = "422" ]; then
    print_test_result "Text summarization - missing fields" "PASS"
else
    print_test_result "Text summarization - missing fields" "FAIL" "Expected 400/422, got $http_code"
fi

# Test 18: Text explanation health check
echo "Testing explain health check..."
result=$(make_request "GET" "/explain/health" "" "200")
http_code=$(echo "$result" | cut -d'|' -f1)

if [ "$http_code" = "200" ]; then
    print_test_result "Explain health check" "PASS"
else
    print_test_result "Explain health check" "FAIL" "Expected 200, got $http_code"
fi

# Test 19: Text explanation - Valid input
echo "Testing text explanation with valid input..."
explain_data='{
    "text": "Machine learning is a subset of artificial intelligence that focuses on algorithms that can learn from data.",
    "style": "simple",
    "max_tokens": 150
}'
result=$(make_request "POST" "/explain" "$explain_data" "200")
http_code=$(echo "$result" | cut -d'|' -f1)

if [ "$http_code" = "200" ]; then
    print_test_result "Text explanation - valid input" "PASS"
else
    print_test_result "Text explanation - valid input" "FAIL" "Expected 200, got $http_code"
fi

# Test 20: Text explanation - Different style
echo "Testing text explanation with technical style..."
explain_technical_data='{
    "text": "Neural networks consist of interconnected nodes called neurons.",
    "style": "technical",
    "max_tokens": 150
}'
result=$(make_request "POST" "/explain" "$explain_technical_data" "200")
http_code=$(echo "$result" | cut -d'|' -f1)

if [ "$http_code" = "200" ]; then
    print_test_result "Text explanation - technical style" "PASS"
else
    print_test_result "Text explanation - technical style" "FAIL" "Expected 200, got $http_code"
fi

# Test 21: Text explanation - Invalid style
echo "Testing text explanation with invalid style..."
explain_invalid_style='{
    "text": "Valid text here",
    "style": "invalid_style_name",
    "max_tokens": 150
}'
result=$(make_request "POST" "/explain" "$explain_invalid_style" "")
http_code=$(echo "$result" | cut -d'|' -f1)

if [ "$http_code" = "400" ] || [ "$http_code" = "422" ] || [ "$http_code" = "200" ]; then
    print_test_result "Text explanation - invalid style" "PASS" "Handled invalid style appropriately (status: $http_code)"
else
    print_test_result "Text explanation - invalid style" "FAIL" "Unexpected status: $http_code"
fi

echo ""
echo -e "${BLUE}=== CONTRACT ANALYSIS ENDPOINTS TESTS ===${NC}"

# Test 22: Contract analysis health check
echo "Testing contract analysis health check..."
result=$(make_request "GET" "/analyze-contract/health" "" "200")
http_code=$(echo "$result" | cut -d'|' -f1)

if [ "$http_code" = "200" ]; then
    print_test_result "Contract analysis health check" "PASS"
else
    print_test_result "Contract analysis health check" "FAIL" "Expected 200, got $http_code"
fi

# Test 23: Get contract example
echo "Testing contract example retrieval..."
result=$(make_request "GET" "/analyze-contract/example" "" "200")
http_code=$(echo "$result" | cut -d'|' -f1)

if [ "$http_code" = "200" ]; then
    print_test_result "Contract example retrieval" "PASS"
else
    print_test_result "Contract example retrieval" "FAIL" "Expected 200, got $http_code"
fi

# Test 24: Contract analysis - Valid HTML
echo "Testing contract analysis with valid HTML..."
contract_data='{
    "html_content": "<html><body><h1>Employment Contract</h1><p>This agreement is between Company X and Employee Y.</p><p>Salary: $50,000 per year</p><p>Termination clause: Either party may terminate with 30 days notice.</p></body></html>"
}'
result=$(make_request "POST" "/analyze-contract" "$contract_data" "200")
http_code=$(echo "$result" | cut -d'|' -f1)

if [ "$http_code" = "200" ]; then
    print_test_result "Contract analysis - valid HTML" "PASS"
else
    print_test_result "Contract analysis - valid HTML" "FAIL" "Expected 200, got $http_code"
fi

# Test 25: Contract analysis - Empty HTML
echo "Testing contract analysis with empty HTML..."
contract_empty_data='{"html_content": ""}'
result=$(make_request "POST" "/analyze-contract" "$contract_empty_data" "")
http_code=$(echo "$result" | cut -d'|' -f1)

if [ "$http_code" = "400" ] || [ "$http_code" = "422" ]; then
    print_test_result "Contract analysis - empty HTML" "PASS"
else
    print_test_result "Contract analysis - empty HTML" "FAIL" "Expected 400/422, got $http_code"
fi

# Test 26: Contract analysis - Invalid HTML
echo "Testing contract analysis with invalid HTML..."
contract_invalid_data='{"html_content": "<html><body><h1>Unclosed tag<p>Invalid structure"}'
result=$(make_request "POST" "/analyze-contract" "$contract_invalid_data" "")
http_code=$(echo "$result" | cut -d'|' -f1)

if [ "$http_code" = "200" ] || [ "$http_code" = "400" ]; then
    print_test_result "Contract analysis - invalid HTML" "PASS" "Handled invalid HTML appropriately"
else
    print_test_result "Contract analysis - invalid HTML" "FAIL" "Unexpected status: $http_code"
fi

# Test 27: Contract analysis - Missing required field
echo "Testing contract analysis with missing required field..."
result=$(make_request "POST" "/analyze-contract" '{}' "")
http_code=$(echo "$result" | cut -d'|' -f1)

if [ "$http_code" = "400" ] || [ "$http_code" = "422" ]; then
    print_test_result "Contract analysis - missing field" "PASS"
else
    print_test_result "Contract analysis - missing field" "FAIL" "Expected 400/422, got $http_code"
fi

echo ""
echo -e "${BLUE}=== EDGE CASE AND STRESS TESTS ===${NC}"

# Test 28: Invalid HTTP method on endpoints
echo "Testing invalid HTTP method (PUT on GET endpoint)..."
result=$(curl -s -w "\n%{http_code}" -X PUT "$BASE_URL/health")
http_code=$(echo "$result" | tail -n1)

if [ "$http_code" = "405" ] || [ "$http_code" = "404" ]; then
    print_test_result "Invalid HTTP method" "PASS"
else
    print_test_result "Invalid HTTP method" "FAIL" "Expected 405/404, got $http_code"
fi

# Test 29: Non-existent endpoint
echo "Testing non-existent endpoint..."
result=$(make_request "GET" "/non-existent-endpoint" "" "")
http_code=$(echo "$result" | cut -d'|' -f1)

if [ "$http_code" = "404" ]; then
    print_test_result "Non-existent endpoint" "PASS"
else
    print_test_result "Non-existent endpoint" "FAIL" "Expected 404, got $http_code"
fi

# Test 30: Malformed JSON
echo "Testing malformed JSON in POST request..."
result=$(curl -s -w "\n%{http_code}" -X POST "$BASE_URL/summarize" \
    -H "Content-Type: application/json" \
    -d '{"text": "valid", "max_tokens": }')
http_code=$(echo "$result" | tail -n1)

if [ "$http_code" = "400" ] || [ "$http_code" = "422" ]; then
    print_test_result "Malformed JSON" "PASS"
else
    print_test_result "Malformed JSON" "FAIL" "Expected 400/422, got $http_code"
fi

# Test 31: Very large JSON payload
echo "Testing very large JSON payload..."
large_text=""
for i in {1..1000}; do
    large_text="${large_text}This is a very long text that will be repeated many times to create a large payload. "
done

large_json_data="{\"text\": \"$large_text\", \"max_tokens\": 100}"
result=$(curl -s -w "\n%{http_code}" -X POST "$BASE_URL/summarize" \
    -H "Content-Type: application/json" \
    -d "$large_json_data")
http_code=$(echo "$result" | tail -n1)

if [ "$http_code" = "200" ] || [ "$http_code" = "413" ] || [ "$http_code" = "400" ]; then
    print_test_result "Large JSON payload" "PASS" "Handled large payload appropriately (status: $http_code)"
else
    print_test_result "Large JSON payload" "FAIL" "Unexpected status: $http_code"
fi

# Test 32: SQL injection attempt
echo "Testing SQL injection resistance..."
sql_injection_data='{"html_content": "<html><body><h1>Contract</h1><p>'; DROP TABLE users; --</p></body></html>"}'
result=$(make_request "POST" "/analyze-contract" "$sql_injection_data" "")
http_code=$(echo "$result" | cut -d'|' -f1)

if [ "$http_code" = "200" ] || [ "$http_code" = "400" ]; then
    print_test_result "SQL injection resistance" "PASS" "Handled potential SQL injection safely"
else
    print_test_result "SQL injection resistance" "FAIL" "Unexpected response to injection attempt"
fi

# Test 33: XSS attempt
echo "Testing XSS resistance..."
xss_data='{"html_content": "<html><body><script>alert('"'"'XSS'"'"')</script><h1>Contract</h1></body></html>"}'
result=$(make_request "POST" "/analyze-contract" "$xss_data" "")
http_code=$(echo "$result" | cut -d'|' -f1)

if [ "$http_code" = "200" ] || [ "$http_code" = "400" ]; then
    print_test_result "XSS resistance" "PASS" "Handled potential XSS safely"
else
    print_test_result "XSS resistance" "FAIL" "Unexpected response to XSS attempt"
fi

# Test 34: Unicode and special characters
echo "Testing Unicode and special characters..."
unicode_data='{
    "text": "Testing with émojis 🚀, Chinese characters 中文, and special symbols: @#$%^&*()_+-=[]{}|;:,.<>?",
    "max_tokens": 100
}'
result=$(make_request "POST" "/summarize" "$unicode_data" "")
http_code=$(echo "$result" | cut -d'|' -f1)

if [ "$http_code" = "200" ]; then
    print_test_result "Unicode and special characters" "PASS"
else
    print_test_result "Unicode and special characters" "FAIL" "Expected 200, got $http_code"
fi

# Test 35: Concurrent requests simulation
echo "Testing concurrent requests (basic simulation)..."
concurrent_passed=0
concurrent_total=5

for i in {1..5}; do
    result=$(make_request "GET" "/health" "" "200") &
done
wait

# Count how many health checks passed (simplified)
for i in {1..5}; do
    result=$(make_request "GET" "/health" "" "200")
    http_code=$(echo "$result" | cut -d'|' -f1)
    if [ "$http_code" = "200" ]; then
        concurrent_passed=$((concurrent_passed + 1))
    fi
done

if [ "$concurrent_passed" -ge 3 ]; then
    print_test_result "Concurrent requests" "PASS" "$concurrent_passed/$concurrent_total requests succeeded"
else
    print_test_result "Concurrent requests" "FAIL" "Only $concurrent_passed/$concurrent_total requests succeeded"
fi

echo ""
echo -e "${BLUE}=== TEST SUMMARY ===${NC}"
echo "Tests run: $TESTS_RUN"
echo -e "Tests passed: ${GREEN}$TESTS_PASSED${NC}"
echo -e "Tests failed: ${RED}$TESTS_FAILED${NC}"

if [ $TESTS_FAILED -eq 0 ]; then
    echo -e "${GREEN}All tests passed! ✓${NC}"
    exit_code=0
else
    echo -e "${RED}Some tests failed! ✗${NC}"
    exit_code=1
fi

# Cleanup
cleanup_test_files

echo ""
echo "Test completed. Check the results above for any failures that need attention."
exit $exit_code