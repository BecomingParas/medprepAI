#!/bin/bash

echo "🚀 Testing Subscription & Payment APIs"
echo "======================================"
echo ""

BACKEND="http://localhost:3333"
USER_ID="test-user-123"

echo "Step 1: Create Subscription"
echo "----------------------------"
echo "Creating subscription for user: $USER_ID"
echo ""

SUB_RESPONSE=$(curl -s -X POST "$BACKEND/api/subscriptions" \
  -H "Content-Type: application/json" \
  -d "{
    \"userId\": \"$USER_ID\",
    \"email\": \"test@medprep.com\",
    \"name\": \"Test User\",
    \"plan\": \"BASIC\"
  }")

echo "Response:"
echo "$SUB_RESPONSE" | jq . 2>/dev/null || echo "$SUB_RESPONSE"
echo ""

# Extract subscription ID
SUB_ID=$(echo "$SUB_RESPONSE" | grep -o '"id":"[^"]*"' | head -1 | cut -d'"' -f4)

if [ -z "$SUB_ID" ]; then
  echo "❌ Failed to create subscription"
  exit 1
fi

echo "✅ Subscription created with ID: $SUB_ID"
echo ""

echo "Step 2: Initiate Payment"
echo "------------------------"
echo "Creating payment for subscription: $SUB_ID"
echo ""

PAYMENT_RESPONSE=$(curl -s -X POST "$BACKEND/api/payments/initiate?userId=$USER_ID" \
  -H "Content-Type: application/json" \
  -d "{
    \"subscriptionId\": \"$SUB_ID\",
    \"amount\": 499,
    \"method\": \"ESEWA\"
  }")

echo "Response:"
echo "$PAYMENT_RESPONSE" | jq . 2>/dev/null || echo "$PAYMENT_RESPONSE"
echo ""

# Extract payment info
PAYMENT_ID=$(echo "$PAYMENT_RESPONSE" | grep -o '"paymentId":"[^"]*"' | cut -d'"' -f4)
PAYMENT_URL=$(echo "$PAYMENT_RESPONSE" | grep -o '"paymentUrl":"[^"]*"' | cut -d'"' -f4)

if [ -z "$PAYMENT_ID" ]; then
  echo "❌ Failed to initiate payment"
  exit 1
fi

echo "✅ Payment initiated!"
echo "   Payment ID: $PAYMENT_ID"
echo "   eSewa URL: $PAYMENT_URL"
echo ""

echo "Step 3: View Subscription"
echo "-------------------------"
SUBS=$(curl -s "$BACKEND/api/subscriptions/$USER_ID")
echo "$SUBS" | jq . 2>/dev/null || echo "$SUBS"
echo ""

echo "✨ Success!"
echo ""
echo "📌 Next Steps:"
echo "   1. Frontend: Visit http://localhost:3000/payment"
echo "   2. Use subscription ID: $SUB_ID"
echo "   3. Complete payment on eSewa test gateway"
echo "   4. Payment will be verified automatically"
echo ""
echo "🔗 Or open in browser:"
echo "   http://localhost:3000/payment?subscription=$SUB_ID&amount=499&plan=BASIC&userId=$USER_ID"
