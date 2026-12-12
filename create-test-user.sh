#!/bin/bash

# Create a test user and test authenticated payment flow

BASE_URL="http://localhost:3333"
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

echo "================================================"
echo "Creating Test User & Testing Payment Flow"
echo "================================================"
echo ""

# Step 1: Sign up
echo -e "${YELLOW}Step 1: Creating test user...${NC}"
SIGNUP_RESPONSE=$(curl -s -X POST "$BASE_URL/api/auth/sign-up/email" \
  -H "Content-Type: application/json" \
  -c cookies.txt \
  -d '{
    "email": "test@medprep.com",
    "password": "TestPassword123!",
    "name": "Test User"
  }')

echo "Sign-up response: $SIGNUP_RESPONSE"
echo ""

# Step 2: Sign in
echo -e "${YELLOW}Step 2: Signing in...${NC}"
SIGNIN_RESPONSE=$(curl -s -X POST "$BASE_URL/api/auth/sign-in/email" \
  -H "Content-Type: application/json" \
  -b cookies.txt \
  -c cookies.txt \
  -d '{
    "email": "test@medprep.com",
    "password": "TestPassword123!"
  }')

echo "Sign-in response: $SIGNIN_RESPONSE"
echo ""

# Step 3: Get session
echo -e "${YELLOW}Step 3: Getting session...${NC}"
SESSION_RESPONSE=$(curl -s -X GET "$BASE_URL/api/auth/session" \
  -H "Content-Type: application/json" \
  -b cookies.txt)

echo "Session response: $SESSION_RESPONSE"
echo ""

# Step 4: Create subscription
echo -e "${YELLOW}Step 4: Creating MONTHLY subscription...${NC}"
SUBSCRIPTION_RESPONSE=$(curl -s -X POST "$BASE_URL/api/subscriptions" \
  -H "Content-Type: application/json" \
  -b cookies.txt \
  -d '{"plan":"MONTHLY"}')

echo "$SUBSCRIPTION_RESPONSE" | jq '.' 2>/dev/null || echo "$SUBSCRIPTION_RESPONSE"

# Extract subscription ID
SUBSCRIPTION_ID=$(echo "$SUBSCRIPTION_RESPONSE" | jq -r '.subscription.id' 2>/dev/null)
echo ""
echo -e "${GREEN}Subscription ID: $SUBSCRIPTION_ID${NC}"
echo ""

if [ "$SUBSCRIPTION_ID" != "null" ] && [ -n "$SUBSCRIPTION_ID" ]; then
  # Step 5: Initiate payment
  echo -e "${YELLOW}Step 5: Initiating payment...${NC}"
  PAYMENT_RESPONSE=$(curl -s -X POST "$BASE_URL/api/payments/initiate" \
    -H "Content-Type: application/json" \
    -b cookies.txt \
    -d "{
      \"subscriptionId\": \"$SUBSCRIPTION_ID\",
      \"method\": \"ESEWA\",
      \"amount\": 500
    }")

  echo "$PAYMENT_RESPONSE" | jq '.' 2>/dev/null || echo "$PAYMENT_RESPONSE"
  
  PAYMENT_ID=$(echo "$PAYMENT_RESPONSE" | jq -r '.paymentId' 2>/dev/null)
  echo ""
  echo -e "${GREEN}Payment ID: $PAYMENT_ID${NC}"
  echo ""

  if [ "$PAYMENT_ID" != "null" ] && [ -n "$PAYMENT_ID" ]; then
    # Step 6: Get payment details
    echo -e "${YELLOW}Step 6: Getting payment details...${NC}"
    PAYMENT_DETAILS=$(curl -s -X GET "$BASE_URL/api/payments/$PAYMENT_ID" \
      -H "Content-Type: application/json" \
      -b cookies.txt)

    echo "$PAYMENT_DETAILS" | jq '.' 2>/dev/null || echo "$PAYMENT_DETAILS"
    echo ""

    # Step 7: Get user subscriptions
    echo -e "${YELLOW}Step 7: Getting user subscriptions...${NC}"
    SUBSCRIPTIONS=$(curl -s -X GET "$BASE_URL/api/subscriptions" \
      -H "Content-Type: application/json" \
      -b cookies.txt)

    echo "$SUBSCRIPTIONS" | jq '.' 2>/dev/null || echo "$SUBSCRIPTIONS"
    echo ""

    # Step 8: Test amount validation (wrong amount)
    echo -e "${YELLOW}Step 8: Testing amount validation (wrong amount)...${NC}"
    WRONG_AMOUNT_RESPONSE=$(curl -s -w "\nHTTP_STATUS:%{http_code}" -X POST "$BASE_URL/api/payments/initiate" \
      -H "Content-Type: application/json" \
      -b cookies.txt \
      -d "{
        \"subscriptionId\": \"$SUBSCRIPTION_ID\",
        \"method\": \"ESEWA\",
        \"amount\": 100
      }")

    echo "$WRONG_AMOUNT_RESPONSE" | sed 's/HTTP_STATUS:/\nHTTP Status: /'
    echo ""
  fi
fi

echo "================================================"
echo "✅ Authenticated Payment Flow Test Complete"
echo "================================================"
echo ""
echo "Check backend.log for audit logs:"
echo "  grep \"\\[AUDIT\\]\" backend.log"
echo ""
echo "Cookies saved in cookies.txt for future requests"

# Cleanup
rm -f cookies.txt
