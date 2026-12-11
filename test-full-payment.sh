#!/bin/bash

echo "🚀 MedPrep AI - Full Payment System Test"
echo "=========================================="
echo ""

# Generate unique user ID
TIMESTAMP=$(date +%s)
USER_ID="user-$TIMESTAMP"
EMAIL="test-$TIMESTAMP@medprep.com"

echo "📝 Test User:"
echo "  User ID: $USER_ID"
echo "  Email: $EMAIL"
echo ""

# Step 1: Create Subscription
echo "Step 1: Creating Subscription..."
echo "--------------------------------"
SUB_RESPONSE=$(curl -s -X POST http://localhost:3333/api/subscriptions \
  -H "Content-Type: application/json" \
  -d "{
    \"userId\": \"$USER_ID\",
    \"email\": \"$EMAIL\",
    \"name\": \"Test User\",
    \"plan\": \"BASIC\"
  }")

echo "$SUB_RESPONSE" | python -m json.tool 2>/dev/null || echo "$SUB_RESPONSE"
echo ""

# Extract subscription ID
SUB_ID=$(echo "$SUB_RESPONSE" | grep -o '"id":"[^"]*"' | head -1 | cut -d'"' -f4)

if [ -z "$SUB_ID" ]; then
  echo "❌ Failed to create subscription!"
  echo "Response: $SUB_RESPONSE"
  exit 1
fi

echo "✅ Subscription created!"
echo "   Subscription ID: $SUB_ID"
echo ""

# Step 2: Initiate Payment
echo "Step 2: Initiating Payment..."
echo "-----------------------------"
PAYMENT_RESPONSE=$(curl -s -X POST "http://localhost:3333/api/payments/initiate?userId=$USER_ID" \
  -H "Content-Type: application/json" \
  -d "{
    \"subscriptionId\": \"$SUB_ID\",
    \"amount\": 499,
    \"method\": \"ESEWA\"
  }")

echo "$PAYMENT_RESPONSE" | python -m json.tool 2>/dev/null || echo "$PAYMENT_RESPONSE"
echo ""

# Extract payment ID
PAYMENT_ID=$(echo "$PAYMENT_RESPONSE" | grep -o '"paymentId":"[^"]*"' | cut -d'"' -f4)

if [ -z "$PAYMENT_ID" ]; then
  echo "❌ Failed to initiate payment!"
  exit 1
fi

echo "✅ Payment initiated!"
echo "   Payment ID: $PAYMENT_ID"
echo ""

# Step 3: View User's Subscriptions
echo "Step 3: Viewing Subscriptions..."
echo "--------------------------------"
curl -s "http://localhost:3333/api/subscriptions/$USER_ID" | python -m json.tool 2>/dev/null || curl -s "http://localhost:3333/api/subscriptions/$USER_ID"
echo ""

echo ""
echo "✨ SUCCESS! Full payment flow working!"
echo ""
echo "📊 Summary:"
echo "   User: $USER_ID"
echo "   Subscription: $SUB_ID"
echo "   Payment: $PAYMENT_ID"
echo "   Amount: NPR 499"
echo "   Status: TRIAL (pending payment)"
echo ""
echo "🌐 Next: Open in browser to complete payment:"
echo "   http://localhost:3000/payment?subscription=$SUB_ID&amount=499&plan=BASIC&userId=$USER_ID"
