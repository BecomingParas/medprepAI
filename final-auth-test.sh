#!/bin/bash

# Final authenticated payment flow test
# Uses a unique email each time

BASE_URL="http://localhost:3333"
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

# Generate unique email
TIMESTAMP=$(date +%s)
EMAIL="test${TIMESTAMP}@medprep.com"

echo "================================================"
echo "Final Authenticated Payment Flow Test"
echo "================================================"
echo "Using email: $EMAIL"
echo ""

# Step 1: Sign up
echo -e "${YELLOW}Step 1: Creating test user...${NC}"
SIGNUP=$(curl -s -X POST "$BASE_URL/api/auth/sign-up/email" \
  -H "Content-Type: application/json" \
  -H "Origin: http://localhost:4200" \
  -c cookies.txt \
  -d "{
    \"email\": \"$EMAIL\",
    \"password\": \"TestPassword123!\",
    \"name\": \"Test User $TIMESTAMP\"
  }")

echo "$SIGNUP"
USER_ID=$(echo "$SIGNUP" | grep -o '"id":"[^"]*"' | head -1 | cut -d'"' -f4)
echo -e "${GREEN}User ID: $USER_ID${NC}"
echo ""

# Step 2: Sign in
echo -e "${YELLOW}Step 2: Signing in...${NC}"
SIGNIN=$(curl -s -X POST "$BASE_URL/api/auth/sign-in/email" \
  -H "Content-Type: application/json" \
  -H "Origin: http://localhost:4200" \
  -b cookies.txt \
  -c cookies.txt \
  -d "{
    \"email\": \"$EMAIL\",
    \"password\": \"TestPassword123!\"
  }")

echo "$SIGNIN"
echo ""

# Step 3: Get session
echo -e "${YELLOW}Step 3: Verifying session...${NC}"
SESSION=$(curl -s -X GET "$BASE_URL/api/auth/session" \
  -H "Content-Type: application/json" \
  -b cookies.txt)

echo "$SESSION"
SESSION_USER=$(echo "$SESSION" | grep -o '"id":"[^"]*"' | head -1 | cut -d'"' -f4)

if [ "$SESSION_USER" != "null" ] && [ -n "$SESSION_USER" ]; then
  echo -e "${GREEN}✓ Authenticated as: $SESSION_USER${NC}"
  echo ""

  # Step 4: Create subscription
  echo -e "${YELLOW}Step 4: Creating MONTHLY subscription (500 NPR)...${NC}"
  SUBSCRIPTION=$(curl -s -X POST "$BASE_URL/api/subscriptions" \
    -H "Content-Type: application/json" \
    -b cookies.txt \
    -d '{"plan":"MONTHLY"}')

  echo "$SUBSCRIPTION"
  SUBSCRIPTION_ID=$(echo "$SUBSCRIPTION" | grep -o '"id":"[^"]*"' | head -1 | cut -d'"' -f4)
  echo -e "${GREEN}Subscription ID: $SUBSCRIPTION_ID${NC}"
  echo ""

  if [ "$SUBSCRIPTION_ID" != "null" ] && [ -n "$SUBSCRIPTION_ID" ]; then
    # Step 5: Initiate payment (correct amount)
    echo -e "${YELLOW}Step 5: Initiating payment with CORRECT amount (500)...${NC}"
    PAYMENT=$(curl -s -X POST "$BASE_URL/api/payments/initiate" \
      -H "Content-Type: application/json" \
      -b cookies.txt \
      -d "{
        \"subscriptionId\": \"$SUBSCRIPTION_ID\",
        \"method\": \"ESEWA\",
        \"amount\": 500
      }")

    echo "$PAYMENT"
    PAYMENT_ID=$(echo "$PAYMENT" | grep -o '"paymentId":"[^"]*"' | cut -d'"' -f4)
    echo -e "${GREEN}✓ Payment ID: $PAYMENT_ID${NC}"
    echo ""

    if [ "$PAYMENT_ID" != "null" ] && [ -n "$PAYMENT_ID" ]; then
      # Step 6: Test amount validation (WRONG amount)
      echo -e "${YELLOW}Step 6: Testing amount validation with WRONG amount (100 instead of 500)...${NC}"
      WRONG_PAYMENT=$(curl -s -w "\nHTTP_STATUS:%{http_code}" -X POST "$BASE_URL/api/payments/initiate" \
        -H "Content-Type: application/json" \
        -b cookies.txt \
        -d "{
          \"subscriptionId\": \"$SUBSCRIPTION_ID\",
          \"method\": \"ESEWA\",
          \"amount\": 100
        }")

      BODY=$(echo "$WRONG_PAYMENT" | sed 's/HTTP_STATUS:.*//')
      STATUS=$(echo "$WRONG_PAYMENT" | grep -o 'HTTP_STATUS:[0-9]*' | cut -d: -f2)
      
      echo "$BODY"
      echo "HTTP Status: $STATUS"
      
      if [ "$STATUS" == "400" ]; then
        echo -e "${GREEN}✓ PASS - Amount validation working (rejected wrong amount)${NC}"
      else
        echo -e "${RED}✗ FAIL - Expected 400, got $STATUS${NC}"
      fi
      echo ""

      # Step 7: Get payment details
      echo -e "${YELLOW}Step 7: Getting payment details...${NC}"
      PAYMENT_DETAILS=$(curl -s -X GET "$BASE_URL/api/payments/$PAYMENT_ID" \
        -H "Content-Type: application/json" \
        -b cookies.txt)

      echo "$PAYMENT_DETAILS"
      echo ""

      # Step 8: Get user subscriptions
      echo -e "${YELLOW}Step 8: Getting all user subscriptions...${NC}"
      SUBSCRIPTIONS=$(curl -s -X GET "$BASE_URL/api/subscriptions" \
        -H "Content-Type: application/json" \
        -b cookies.txt)

      echo "$SUBSCRIPTIONS"
      echo ""

      # Step 9: Try to create duplicate subscription
      echo -e "${YELLOW}Step 9: Testing duplicate prevention (try to create another MONTHLY)...${NC}"
      DUPLICATE=$(curl -s -w "\nHTTP_STATUS:%{http_code}" -X POST "$BASE_URL/api/subscriptions" \
        -H "Content-Type: application/json" \
        -b cookies.txt \
        -d '{"plan":"MONTHLY"}')

      DUP_BODY=$(echo "$DUPLICATE" | sed 's/HTTP_STATUS:.*//')
      DUP_STATUS=$(echo "$DUPLICATE" | grep -o 'HTTP_STATUS:[0-9]*' | cut -d: -f2)
      
      echo "$DUP_BODY"
      echo "HTTP Status: $DUP_STATUS"
      
      if [ "$DUP_STATUS" == "400" ]; then
        echo -e "${GREEN}✓ PASS - Duplicate prevention working${NC}"
      else
        echo -e "${YELLOW}⚠ NOTE - Expected 400, got $DUP_STATUS${NC}"
      fi
      echo ""
    fi
  fi
else
  echo -e "${RED}✗ FAIL - Not authenticated${NC}"
  echo ""
fi

echo "================================================"
echo "Audit Logs"
echo "================================================"
grep "\[AUDIT\]" backend.log 2>/dev/null | tail -10 || echo "No audit logs found"
echo ""

echo "================================================"
echo "✅ Test Complete"
echo "================================================"

# Cleanup
rm -f cookies.txt
