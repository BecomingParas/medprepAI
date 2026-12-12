#!/bin/bash

# Simple authenticated test using session tokens directly

BASE_URL="http://localhost:3333"
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

TIMESTAMP=$(date +%s)
EMAIL="user${TIMESTAMP}@medprep.com"

echo "================================================"
echo "Phase 1 Final Test - Authenticated Payment Flow"
echo "================================================"
echo ""

# Create and sign in
echo -e "${YELLOW}1. Creating user and signing in...${NC}"
SIGNIN=$(curl -s -X POST "$BASE_URL/api/auth/sign-in/email" \
  -H "Content-Type: application/json" \
  -H "Origin: http://localhost:4200" \
  -c cookies.txt -b cookies.txt \
  -d "{
    \"email\": \"$EMAIL\",
    \"password\": \"TestPassword123!\",
    \"name\": \"Test User\"
  }")

echo "$SIGNIN"
echo ""

# If sign-in failed (user doesn't exist), sign up first
if echo "$SIGNIN" | grep -q "INVALID_EMAIL_OR_PASSWORD\|not found"; then
  echo "User doesn't exist, creating..."
  SIGNUP=$(curl -s -X POST "$BASE_URL/api/auth/sign-up/email" \
    -H "Content-Type: application/json" \
    -H "Origin: http://localhost:4200" \
    -c cookies.txt -b cookies.txt \
    -d "{
      \"email\": \"$EMAIL\",
      \"password\": \"TestPassword123!\",
      \"name\": \"Test User\"
    }")
  
  echo "$SIGNUP"
  echo ""
  
  # Now sign in
  echo "Signing in..."
  SIGNIN=$(curl -s -X POST "$BASE_URL/api/auth/sign-in/email" \
    -H "Content-Type: application/json" \
    -H "Origin: http://localhost:4200" \
    -c cookies.txt -b cookies.txt \
    -d "{
      \"email\": \"$EMAIL\",
      \"password\": \"TestPassword123!\"
    }")
  
  echo "$SIGNIN"
  echo ""
fi

# Check session
echo -e "${YELLOW}2. Checking session...${NC}"
SESSION=$(curl -s -X GET "$BASE_URL/api/auth/session" -b cookies.txt)
echo "$SESSION"
echo ""

if echo "$SESSION" | grep -q '"id"'; then
  echo -e "${GREEN}✓ Authenticated!${NC}"
  echo ""
  
  # Create subscription
  echo -e "${YELLOW}3. Creating MONTHLY subscription (500 NPR)...${NC}"
  SUB=$(curl -s -X POST "$BASE_URL/api/subscriptions" \
    -H "Content-Type: application/json" \
    -b cookies.txt \
    -d '{"plan":"MONTHLY"}')
  
  echo "$SUB"
  SUB_ID=$(echo "$SUB" | grep -o '"id":"[^"]*"' | head -1 | cut -d'"' -f4)
  echo -e "${GREEN}Subscription ID: $SUB_ID${NC}"
  echo ""
  
  if [ -n "$SUB_ID" ] && [ "$SUB_ID" != "" ]; then
    # Initiate payment (correct amount)
    echo -e "${YELLOW}4. Initiating payment (correct amount: 500)...${NC}"
    PAY=$(curl -s -X POST "$BASE_URL/api/payments/initiate" \
      -H "Content-Type: application/json" \
      -b cookies.txt \
      -d "{
        \"subscriptionId\": \"$SUB_ID\",
        \"method\": \"ESEWA\",
        \"amount\": 500
      }")
    
    echo "$PAY"
    PAY_ID=$(echo "$PAY" | grep -o '"paymentId":"[^"]*"' | cut -d'"' -f4)
    echo -e "${GREEN}✓ Payment ID: $PAY_ID${NC}"
    echo ""
    
    # Test wrong amount
    echo -e "${YELLOW}5. Testing amount validation (wrong amount: 100)...${NC}"
    WRONG=$(curl -s -w "\nSTATUS:%{http_code}" -X POST "$BASE_URL/api/payments/initiate" \
      -H "Content-Type: application/json" \
      -b cookies.txt \
      -d "{
        \"subscriptionId\": \"$SUB_ID\",
        \"method\": \"ESEWA\",
        \"amount\": 100
      }")
    
    echo "$WRONG" | sed 's/STATUS:/\nHTTP Status: /'
    
    if echo "$WRONG" | grep -q "STATUS:400"; then
      echo -e "${GREEN}✓ PASS - Amount validation working${NC}"
    else
      echo -e "⚠ Expected 400 error"
    fi
    echo ""
    
    # Get subscriptions
    echo -e "${YELLOW}6. Getting user subscriptions...${NC}"
    SUBS=$(curl -s -X GET "$BASE_URL/api/subscriptions" -b cookies.txt)
    echo "$SUBS" | head -c 500
    echo "..."
    echo ""
    
    # Try duplicate
    echo -e "${YELLOW}7. Testing duplicate prevention...${NC}"
    DUP=$(curl -s -w "\nSTATUS:%{http_code}" -X POST "$BASE_URL/api/subscriptions" \
      -H "Content-Type: application/json" \
      -b cookies.txt \
      -d '{"plan":"MONTHLY"}')
    
    echo "$DUP" | sed 's/STATUS:/\nHTTP Status: /'
    echo ""
  fi
else
  echo -e "✗ Not authenticated - session check failed"
fi

echo "================================================"
echo "Audit Logs (last 10):"
echo "================================================"
grep "\[AUDIT\]" backend.log 2>/dev/null | tail -10 || echo "No audit logs"

rm -f cookies.txt
