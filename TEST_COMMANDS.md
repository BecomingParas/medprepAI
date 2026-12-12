# Test Subscription & Payment via API

## ✅ Backend is Running

Your backend now has subscription creation endpoints!

## Step 1: Create Subscription

```bash
curl -X POST http://localhost:3333/api/subscriptions \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "test-user-123",
    "email": "test@medprep.com",
    "name": "Test User",
    "plan": "BASIC"
  }'
```

**Expected Response:**
```json
{
  "success": true,
  "subscription": {
    "id": "some-uuid-here",
    "userId": "test-user-123",
    "plan": "BASIC",
    "status": "PENDING",
    "startDate": "2024-12-10...",
    "endDate": "2025-01-10...",
    "createdAt": "2024-12-10...",
    "updatedAt": "2024-12-10..."
  },
  "message": "Subscription created. Proceed to payment."
}
```

**Copy the `subscription.id` from the response!**

## Step 2: Initiate Payment

Replace `SUBSCRIPTION_ID` with the ID from step 1:

```bash
curl -X POST "http://localhost:3333/api/payments/initiate?userId=test-user-123" \
  -H "Content-Type: application/json" \
  -d '{
    "subscriptionId": "SUBSCRIPTION_ID",
    "amount": 499,
    "method": "ESEWA"
  }'
```

**Expected Response:**
```json
{
  "paymentId": "payment-uuid",
  "paymentUrl": "https://rc-epay.esewa.com.np/api/epay/main/v2/form",
  "formData": {
    "amount": "499.00",
    "tax_amount": "0.00",
    "total_amount": "499.00",
    "transaction_uuid": "payment-uuid",
    "product_code": "EPAYTEST",
    "product_service_charge": "0.00",
    "product_delivery_charge": "0.00",
    "success_url": "http://localhost:3000/payment/success",
    "failure_url": "http://localhost:3000/payment/failure",
    "signed_field_names": "total_amount,transaction_uuid,product_code",
    "signature": "base64-signature-here"
  },
  "method": "ESEWA"
}
```

## Step 3: View User's Subscriptions

```bash
curl http://localhost:3333/api/subscriptions/test-user-123
```

**Expected Response:**
```json
[
  {
    "id": "subscription-uuid",
    "userId": "test-user-123",
    "plan": "BASIC",
    "status": "PENDING",
    "startDate": "2024-12-10...",
    "endDate": "2025-01-10...",
    "payments": [
      {
        "id": "payment-uuid",
        "amount": 499,
        "status": "PENDING",
        "method": "ESEWA",
        ...
      }
    ]
  }
]
```

## Windows PowerShell Alternative

If bash doesn't work, use these PowerShell commands:

### Create Subscription
```powershell
$body = @{
    userId = "test-user-123"
    email = "test@medprep.com"
    name = "Test User"
    plan = "BASIC"
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://localhost:3333/api/subscriptions" `
  -Method Post `
  -ContentType "application/json" `
  -Body $body
```

### Initiate Payment
```powershell
$body = @{
    subscriptionId = "YOUR_SUBSCRIPTION_ID"
    amount = 499
    method = "ESEWA"
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://localhost:3333/api/payments/initiate?userId=test-user-123" `
  -Method Post `
  -ContentType "application/json" `
  -Body $body
```

### View Subscriptions
```powershell
Invoke-RestMethod -Uri "http://localhost:3333/api/subscriptions/test-user-123"
```

## Complete Flow (Copy-Paste All)

```bash
# 1. Create subscription
RESPONSE=$(curl -s -X POST http://localhost:3333/api/subscriptions \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "test-user-123",
    "email": "test@medprep.com",
    "name": "Test User",
    "plan": "BASIC"
  }')

echo "Subscription Response:"
echo $RESPONSE

# Extract subscription ID (requires jq)
SUB_ID=$(echo $RESPONSE | jq -r '.subscription.id')
echo ""
echo "Subscription ID: $SUB_ID"

# 2. Initiate payment
echo ""
echo "Creating payment..."
curl -X POST "http://localhost:3333/api/payments/initiate?userId=test-user-123" \
  -H "Content-Type: application/json" \
  -d "{
    \"subscriptionId\": \"$SUB_ID\",
    \"amount\": 499,
    \"method\": \"ESEWA\"
  }"

# 3. View subscriptions
echo ""
echo ""
echo "User's subscriptions:"
curl http://localhost:3333/api/subscriptions/test-user-123
```

## API Endpoints Reference

### Subscription Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/subscriptions` | Create new subscription |
| GET | `/api/subscriptions/:userId` | Get user's subscriptions |

### Payment Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/payments/initiate` | Start payment process |
| GET | `/api/payments/verify` | Verify payment after eSewa |
| GET | `/api/payments/:id` | Get payment details |

## What Happens

1. **Create Subscription**
   - Creates User if doesn't exist
   - Creates Subscription (PENDING status)
   - Valid for 1 month

2. **Initiate Payment**
   - Validates subscription exists
   - Creates Payment record (PENDING)
   - Generates eSewa signature
   - Returns form data for eSewa

3. **User Pays on eSewa**
   - Frontend submits form to eSewa
   - User completes payment
   - eSewa redirects back

4. **Verify Payment**
   - Backend verifies signature
   - Backend checks with eSewa API
   - Payment marked COMPLETED
   - Subscription marked ACTIVE

## Troubleshooting

### "Cannot find module"
Backend might not be running. Start it:
```bash
node apps/backend/dist/main.js
```

### "Connection refused"
Backend not started. Check if port 3333 is listening:
```bash
netstat -an | grep 3333
```

### "Database error"
PostgreSQL not running:
```bash
docker compose up -d postgres
```

### "Invalid UUID"
Make sure to copy the full subscription ID from step 1 response.

---

**🎉 Now you can create subscriptions through code!**
