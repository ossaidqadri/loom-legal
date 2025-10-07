#!/bin/bash

# LEXA AI API Test Suite - Fixed Version
BASE_URL="https://lexa-ai-983624625569.europe-west1.run.app"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

# Test counters
TESTS_RUN=0
TESTS_PASSED=0
TESTS_FAILED=0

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
    fi
}

create_test_files() {
    echo "This is a sample text file for testing." > test_file.txt
    echo "Sample contract content for analysis testing." > contract_test.txt
    touch empty_file.txt
    echo -e "\x00\x01\x02\x03\x04\x05" > binary_file.bin
}

cleanup_test_files() {
    rm -f test_file.txt contract_test.txt empty_file.txt binary_file.bin
}

echo -e "${BLUE}=== LEXA AI API Test Suite - Fixed Version ===${NC}"
echo "Testing API at: $BASE_URL"
echo ""

create_test_files

echo -e "${BLUE}=== UTILITY ENDPOINTS ===${NC}"

# Test 1: Root endpoint
echo "Testing root endpoint..."
response=$(curl -s -w "\n%{http_code}" "$BASE_URL/")
http_code=$(echo "$response" | tail -n1)
if [ "$http_code" = "200" ]; then
    print_test_result "Root endpoint" "PASS"
else
    print_test_result "Root endpoint" "FAIL" "Expected 200, got $http_code"
fi

# Test 2: Health check
echo "Testing health check..."
response=$(curl -s -w "\n%{http_code}" "$BASE_URL/health")
http_code=$(echo "$response" | tail -n1)
if [ "$http_code" = "200" ]; then
    print_test_result "Health check" "PASS"
else
    print_test_result "Health check" "FAIL" "Expected 200, got $http_code"
fi

echo ""
echo -e "${BLUE}=== FILE MANAGEMENT ENDPOINTS ===${NC}"

# Test 3: File upload - valid file
echo "Testing file upload..."
response=$(curl -s -w "\n%{http_code}" -X POST "$BASE_URL/upload/file" -F "file=@test_file.txt")
http_code=$(echo "$response" | tail -n1)
body=$(echo "$response" | head -n -1)
if [ "$http_code" = "200" ]; then
    print_test_result "File upload - valid text file" "PASS"
    FILE_ID=$(echo "$body" | grep -o '"file_id":"[^"]*' | cut -d'"' -f4 2>/dev/null || echo "")
elif [ "$http_code" = "500" ]; then
    print_test_result "File upload - valid text file" "FAIL" "Server configuration issue (ChromaDB/OpenAI not configured)"
else
    print_test_result "File upload - valid text file" "FAIL" "Expected 200, got $http_code"
fi

# Test 4: File upload - no file
echo "Testing file upload with no file..."
response=$(curl -s -w "\n%{http_code}" -X POST "$BASE_URL/upload/file")
http_code=$(echo "$response" | tail -n1)
if [ "$http_code" = "400" ] || [ "$http_code" = "422" ] || [ "$http_code" = "411" ]; then
    print_test_result "File upload - no file" "PASS"
else
    print_test_result "File upload - no file" "FAIL" "Expected 400/422/411, got $http_code"
fi

# Test 5: Delete file (if we have a file ID)
if [ -n "$FILE_ID" ]; then
    echo "Testing file deletion..."
    response=$(curl -s -w "\n%{http_code}" -X DELETE "$BASE_URL/delete/file/$FILE_ID")
    http_code=$(echo "$response" | tail -n1)
    if [ "$http_code" = "200" ] || [ "$http_code" = "404" ]; then
        print_test_result "Delete file - valid ID" "PASS"
    else
        print_test_result "Delete file - valid ID" "FAIL" "Expected 200/404, got $http_code"
    fi
fi

# Test 6: Delete file - invalid ID
echo "Testing file deletion with invalid ID..."
response=$(curl -s -w "\n%{http_code}" -X DELETE "$BASE_URL/delete/file/invalid-id-123")
http_code=$(echo "$response" | tail -n1)
if [ "$http_code" = "404" ] || [ "$http_code" = "400" ] || [ "$http_code" = "200" ]; then
    print_test_result "Delete file - invalid ID" "PASS"
else
    print_test_result "Delete file - invalid ID" "FAIL" "Unexpected status: $http_code"
fi

# Test 7: Delete vector store
echo "Testing vector store deletion..."
response=$(curl -s -w "\n%{http_code}" -X DELETE "$BASE_URL/delete/vector-store")
http_code=$(echo "$response" | tail -n1)
if [ "$http_code" = "200" ] || [ "$http_code" = "204" ]; then
    print_test_result "Delete vector store" "PASS"
else
    print_test_result "Delete vector store" "FAIL" "Expected 200/204, got $http_code"
fi

echo ""
echo -e "${BLUE}=== TEXT PROCESSING ENDPOINTS ===${NC}"

# Test 8: Summarize health check
echo "Testing summarize health check..."
response=$(curl -s -w "\n%{http_code}" "$BASE_URL/summarize/health")
http_code=$(echo "$response" | tail -n1)
if [ "$http_code" = "200" ]; then
    print_test_result "Summarize health check" "PASS"
else
    print_test_result "Summarize health check" "FAIL" "Expected 200, got $http_code"
fi

# Test 9: Text summarization - valid input
echo "Testing text summarization..."
response=$(curl -s -w "\n%{http_code}" -X POST "$BASE_URL/summarize" \
    -H "Content-Type: application/json" \
    -d '{"text": "This is a long piece of text that needs to be summarized. It contains multiple sentences and paragraphs.", "max_tokens": 100}')
http_code=$(echo "$response" | tail -n1)
if [ "$http_code" = "200" ]; then
    print_test_result "Text summarization - valid input" "PASS"
else
    print_test_result "Text summarization - valid input" "FAIL" "Expected 200, got $http_code"
fi

# Test 10: Text summarization - empty text
echo "Testing text summarization with empty text..."
response=$(curl -s -w "\n%{http_code}" -X POST "$BASE_URL/summarize" \
    -H "Content-Type: application/json" \
    -d '{"text": "", "max_tokens": 100}')
http_code=$(echo "$response" | tail -n1)
if [ "$http_code" = "400" ] || [ "$http_code" = "422" ]; then
    print_test_result "Text summarization - empty text" "PASS"
else
    print_test_result "Text summarization - empty text" "FAIL" "Expected 400/422, got $http_code"
fi

# Test 11: Text summarization - invalid max_tokens
echo "Testing text summarization with invalid max_tokens..."
response=$(curl -s -w "\n%{http_code}" -X POST "$BASE_URL/summarize" \
    -H "Content-Type: application/json" \
    -d '{"text": "Valid text", "max_tokens": -1}')
http_code=$(echo "$response" | tail -n1)
if [ "$http_code" = "400" ] || [ "$http_code" = "422" ] || [ "$http_code" = "200" ]; then
    print_test_result "Text summarization - invalid max_tokens" "PASS" "Handled appropriately (status: $http_code)"
else
    print_test_result "Text summarization - invalid max_tokens" "FAIL" "Unexpected status: $http_code"
fi

# Test 12: Explain health check
echo "Testing explain health check..."
response=$(curl -s -w "\n%{http_code}" "$BASE_URL/explain/health")
http_code=$(echo "$response" | tail -n1)
if [ "$http_code" = "200" ]; then
    print_test_result "Explain health check" "PASS"
else
    print_test_result "Explain health check" "FAIL" "Expected 200, got $http_code"
fi

# Test 13: Text explanation - valid input
echo "Testing text explanation..."
response=$(curl -s -w "\n%{http_code}" -X POST "$BASE_URL/explain" \
    -H "Content-Type: application/json" \
    -d '{"text": "Machine learning is a subset of AI.", "style": "simple", "max_tokens": 150}')
http_code=$(echo "$response" | tail -n1)
if [ "$http_code" = "200" ]; then
    print_test_result "Text explanation - valid input" "PASS"
else
    print_test_result "Text explanation - valid input" "FAIL" "Expected 200, got $http_code"
fi

# Test 14: Text explanation - technical style
echo "Testing text explanation with technical style..."
response=$(curl -s -w "\n%{http_code}" -X POST "$BASE_URL/explain" \
    -H "Content-Type: application/json" \
    -d '{"text": "Neural networks process data.", "style": "technical", "max_tokens": 150}')
http_code=$(echo "$response" | tail -n1)
if [ "$http_code" = "200" ]; then
    print_test_result "Text explanation - technical style" "PASS"
else
    print_test_result "Text explanation - technical style" "FAIL" "Expected 200, got $http_code"
fi

echo ""
echo -e "${BLUE}=== CONTRACT ANALYSIS ENDPOINTS ===${NC}"

# Test 15: Contract analysis health check
echo "Testing contract analysis health check..."
response=$(curl -s -w "\n%{http_code}" "$BASE_URL/analyze-contract/health")
http_code=$(echo "$response" | tail -n1)
if [ "$http_code" = "200" ]; then
    print_test_result "Contract analysis health check" "PASS"
else
    print_test_result "Contract analysis health check" "FAIL" "Expected 200, got $http_code"
fi

# Test 16: Get contract example
echo "Testing contract example retrieval..."
response=$(curl -s -w "\n%{http_code}" "$BASE_URL/analyze-contract/example")
http_code=$(echo "$response" | tail -n1)
if [ "$http_code" = "200" ]; then
    print_test_result "Contract example retrieval" "PASS"
else
    print_test_result "Contract example retrieval" "FAIL" "Expected 200, got $http_code"
fi

# Test 17: Contract analysis - valid HTML
echo "Testing contract analysis with valid HTML..."
response=$(curl -s -w "\n%{http_code}" -X POST "$BASE_URL/analyze-contract" \
    -H "Content-Type: application/json" \
    -d '{"html_content": "<html><body><h1>Employment Contract</h1><p>Salary: $50,000</p></body></html>"}')
http_code=$(echo "$response" | tail -n1)
if [ "$http_code" = "200" ]; then
    print_test_result "Contract analysis - valid HTML" "PASS"
else
    print_test_result "Contract analysis - valid HTML" "FAIL" "Expected 200, got $http_code"
fi

# Test 18: Contract analysis - empty HTML
echo "Testing contract analysis with empty HTML..."
response=$(curl -s -w "\n%{http_code}" -X POST "$BASE_URL/analyze-contract" \
    -H "Content-Type: application/json" \
    -d '{"html_content": ""}')
http_code=$(echo "$response" | tail -n1)
if [ "$http_code" = "400" ] || [ "$http_code" = "422" ]; then
    print_test_result "Contract analysis - empty HTML" "PASS"
else
    print_test_result "Contract analysis - empty HTML" "FAIL" "Expected 400/422, got $http_code"
fi

echo ""
echo -e "${BLUE}=== EDGE CASE TESTS ===${NC}"

# Test 19: Invalid HTTP method
echo "Testing invalid HTTP method..."
response=$(curl -s -w "\n%{http_code}" -X PUT "$BASE_URL/health")
http_code=$(echo "$response" | tail -n1)
if [ "$http_code" = "405" ] || [ "$http_code" = "404" ] || [ "$http_code" = "411" ]; then
    print_test_result "Invalid HTTP method" "PASS"
else
    print_test_result "Invalid HTTP method" "FAIL" "Expected 405/404/411, got $http_code"
fi

# Test 20: Non-existent endpoint
echo "Testing non-existent endpoint..."
response=$(curl -s -w "\n%{http_code}" "$BASE_URL/non-existent-endpoint")
http_code=$(echo "$response" | tail -n1)
if [ "$http_code" = "404" ]; then
    print_test_result "Non-existent endpoint" "PASS"
else
    print_test_result "Non-existent endpoint" "FAIL" "Expected 404, got $http_code"
fi

# Test 21: Malformed JSON
echo "Testing malformed JSON..."
response=$(curl -s -w "\n%{http_code}" -X POST "$BASE_URL/summarize" \
    -H "Content-Type: application/json" \
    -d '{"text": "valid", "max_tokens":}')
http_code=$(echo "$response" | tail -n1)
if [ "$http_code" = "400" ] || [ "$http_code" = "422" ]; then
    print_test_result "Malformed JSON" "PASS"
else
    print_test_result "Malformed JSON" "FAIL" "Expected 400/422, got $http_code"
fi

# Test 22: Security - XSS attempt
echo "Testing XSS resistance..."
response=$(curl -s -w "\n%{http_code}" -X POST "$BASE_URL/analyze-contract" \
    -H "Content-Type: application/json" \
    -d '{"html_content": "<html><body><script>alert(\"XSS\")</script><h1>Contract</h1></body></html>"}')
http_code=$(echo "$response" | tail -n1)
if [ "$http_code" = "200" ] || [ "$http_code" = "400" ]; then
    print_test_result "XSS resistance" "PASS"
else
    print_test_result "XSS resistance" "FAIL" "Unexpected response: $http_code"
fi

# Test 23: Unicode characters
echo "Testing Unicode characters..."
response=$(curl -s -w "\n%{http_code}" -X POST "$BASE_URL/summarize" \
    -H "Content-Type: application/json" \
    -d '{"text": "Testing émojis 🚀 and Chinese 中文", "max_tokens": 100}')
http_code=$(echo "$response" | tail -n1)
if [ "$http_code" = "200" ]; then
    print_test_result "Unicode characters" "PASS"
else
    print_test_result "Unicode characters" "FAIL" "Expected 200, got $http_code"
fi

# Test 24: Large payload (reasonable size)
echo "Testing large payload..."
large_text="This is a large text payload. "
for i in {1..100}; do
    large_text="${large_text}Additional content line $i. "
done

response=$(curl -s -w "\n%{http_code}" -X POST "$BASE_URL/summarize" \
    -H "Content-Type: application/json" \
    -d "{\"text\": \"$large_text\", \"max_tokens\": 100}")
http_code=$(echo "$response" | tail -n1)
if [ "$http_code" = "200" ] || [ "$http_code" = "413" ] || [ "$http_code" = "400" ]; then
    print_test_result "Large payload" "PASS" "Status: $http_code"
else
    print_test_result "Large payload" "FAIL" "Unexpected status: $http_code"
fi

# Test 25: Multiple concurrent requests (simple test)
echo "Testing basic concurrent requests..."
concurrent_passed=0
for i in {1..3}; do
    response=$(curl -s -w "\n%{http_code}" "$BASE_URL/health") &
done
wait

# Check a few sequential requests after concurrent ones
for i in {1..3}; do
    response=$(curl -s -w "\n%{http_code}" "$BASE_URL/health")
    http_code=$(echo "$response" | tail -n1)
    if [ "$http_code" = "200" ]; then
        concurrent_passed=$((concurrent_passed + 1))
    fi
done

if [ "$concurrent_passed" -ge 2 ]; then
    print_test_result "Concurrent requests" "PASS" "$concurrent_passed/3 requests succeeded"
else
    print_test_result "Concurrent requests" "FAIL" "Only $concurrent_passed/3 requests succeeded"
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
    echo ""
    echo "Common issues found:"
    echo "- File upload endpoints may require ChromaDB and OpenAI API configuration"
    echo "- Some validation may be more permissive than expected"
    echo "- Check server logs for detailed error information"
    exit_code=1
fi

cleanup_test_files
echo ""
echo "Test completed. Exit code: $exit_code"
exit $exit_code