# Phase 1 Security - Testing Guide

**Status**: Backend running on `http://localhost:3333`  
**Date**: Current session  

---

## ✅ Automated Security Tests - PASSED

All basic security tests have passed:

| Test | Expected | Result | Status |
|------|----------|--------|--------|
| POST /api/subscriptions (no auth) | 401 | 401 | ✅ PASS |
| POST /api/payments/initiate (no auth) | 401 | 401 | ✅ PASS |
| GET /api/subscriptions (no auth) | 401 | 401 | ✅ PASS |
| GET /api/payments/:id (no auth) | 401 | 401 | ✅ PASS |
| Rate limit: Subscriptions (3/hour) | 429 on 4th | 429 | ✅ PASS |
| Rate limit: Payments (5/15min) | 429 on 6th | 429 | ✅ PASS |

**Conclusion**: All endpoints properly require authentication and rate limiting is working.

---

## 🔐 Authentication Setup

To test authenticated endpoints, you need a valid Better Auth session token.

### Option 1: Use Existing Frontend (If Available)

1. Start the frontend: `yarn dev:web`
2. Navigate to login page
3. Sign in with a test user
4. Open browser DevTools → Application → Cookies
5. Copy the value of the session cookie (usually `better-auth.session_token`)

### Option 2: Create Test User via Better Auth API

Better Auth should have authentication endpoints. Check your auth setup:

```bash
# List all routes to find auth endpoints
curl http://localhost:3333/api/auth
```

Common Better Auth endpoints:
- `POST /api/auth/sign-up` - Create account
- `POST /api/auth/sign-in/email` - Email/password login
- `POST /api/auth/session` - Get current session

### Option 3: Direct Database User Creation

If you need to create a test user directly:

```bash
# Connect to your database and create a user
# Then use Better Auth's session creation
```

---

## 🧪 Manual Testing with Authentication

Once you have a session token, test the authenticated endpoints:

### 1. Create Subscription

```bash
# Replace YOUR_SESSION_TOKEN with actual token
curl -X POST http://localhost:3333/api/subscriptions \
  -H "Content-Type: application/json" \
  -H "Cookie: better-auth.session_token=YOUR_SESSION_TOKEN" \
  -d '{"plan":"MONTHLY"}' \
  | jq
```

**Expected Response:**
```json
{
  "id": "sub_xxx",
  "userId": "user_xxx",
  "plan": "MONTHLY",
  "priceNPR": 500,
  "status": "PENDING",
  "startDate": "2024-01-01T00:00:00.000Z",
  "endDate": "2024-02-01T00:00:00.000Z"
}
```

**Check Audit Log:**
```bash
grep "\[AUDIT\].*subscription_created" backend.log | tail -1
```

---

### 2. Initiate Payment (Correct Amount)

```bash
# Use the subscription ID from previous step
curl -X POST http://localhost:3333/api/payments/initiate \
  -H "Content-Type: application/json" \
  -H "Cookie: better-auth.session_token=YOUR_SESSION_TOKEN" \
  -d '{
    "subscriptionId": "sub_xxx",
    "method": "ESEWA",
    "amount": 500
  }' \
  | jq
```

**Expected Response:**
```json
{
  "paymentId": "pay_xxx",
  "paymentUrl": "https://rc-epay.esewa.com.np/api/epay/main/v2/form",
  "formData": {
    "amount": "500",
    "tax_amount": "0",
    "total_amount": "500",
    "transaction_uuid": "pay_xxx",
    "product_code": "EPAYTEST",
    "product_service_charge": "0",
    "product_delivery_charge": "0",
    "success_url": "http://localhost:3000/api/payments/verify",
    "failure_url": "http://localhost:4200/payment/failed",
    "signed_field_names": "total_amount,transaction_uuid,product_code",
    "signature": "xxx"
  },
  "method": "ESEWA"
}
```

**Check Audit Log:**
```bash
grep "\[AUDIT\].*payment_initiated" backend.log | tail -1
```

---

### 3. Test Amount Validation (Wrong Amount)

```bash
# Try to initiate payment with WRONG amount (should fail)
curl -X POST http://localhost:3333/api/payments/initiate \
  -H "Content-Type: application/json" \
  -H "Cookie: better-auth.session_token=YOUR_SESSION_TOKEN" \
  -d '{
    "subscriptionId": "sub_xxx",
    "method": "ESEWA",
    "amount": 100
  }' \
  | jq
```

**Expected Response:**
```json
{
  "error": "Invalid payment amount"
}
```

**Expected Status Code:** 400 Bad Request

**Check Logs:**
```bash
grep "Amount mismatch" backend.log | tail -1
# Should show: client sent 100, server expects 500
```

---

### 4. Get User Subscriptions

```bash
curl -X GET http://localhost:3333/api/subscriptions \
  -H "Cookie: better-auth.session_token=YOUR_SESSION_TOKEN" \
  | jq
```

**Expected Response:**
```json
[
  {
    "id": "sub_xxx",
    "userId": "user_xxx",
    "plan": "MONTHLY",
    "priceNPR": 500,
    "status": "PENDING",
    "startDate": "2024-01-01T00:00:00.000Z",
    "endDate": "2024-02-01T00:00:00.000Z"
  }
]
```

---

### 5. Get Payment Details

```bash
# Use payment ID from step 2
curl -X GET http://localhost:3333/api/payments/pay_xxx \
  -H "Cookie: better-auth.session_token=YOUR_SESSION_TOKEN" \
  | jq
```

**Expected Response:**
```json
{
  "id": "pay_xxx",
  "subscriptionId": "sub_xxx",
  "userId": "user_xxx",
  "amount": 500,
  "currency": "NPR",
  "method": "ESEWA",
  "status": "PENDING",
  "subscription": {
    "id": "sub_xxx",
    "plan": "MONTHLY",
    "status": "PENDING"
  }
}
```

---

### 6. Test Duplicate Prevention

```bash
# Try to create another subscription with same plan
curl -X POST http://localhost:3333/api/subscriptions \
  -H "Content-Type: application/json" \
  -H "Cookie: better-auth.session_token=YOUR_SESSION_TOKEN" \
  -d '{"plan":"MONTHLY"}' \
  | jq
```

**Expected Response:**
```json
{
  "error": "Active MONTHLY subscription already exists"
}
```

---

### 7. Test Rate Limiting (Authenticated)

```bash
# Send 4 subscription requests rapidly (limit: 3/hour)
for i in {1..4}; do
  echo "Request $i:"
  curl -X POST http://localhost:3333/api/subscriptions \
    -H "Content-Type: application/json" \
    -H "Cookie: better-auth.session_token=YOUR_SESSION_TOKEN" \
    -d "{\"plan\":\"YEARLY\"}" \
    -w "\nStatus: %{http_code}\n\n"
  sleep 0.5
done
```

**Expected:**
- Requests 1-3: Normal response or error (but not 429)
- Request 4: 429 Too Many Requests

---

## 🔒 Authorization Testing (Multi-User)

Test that users cannot access each other's data:

### Setup: Create Two Users

1. Create User A and get their session token
2. Create User B and get their session token
3. User A creates a subscription (get subscription ID)
4. User B creates a subscription (get subscription ID)

### Test 1: User B Cannot Access User A's Subscription

```bash
# User B's token, User A's subscription ID
curl -X POST http://localhost:3333/api/payments/initiate \
  -H "Content-Type: application/json" \
  -H "Cookie: better-auth.session_token=USER_B_TOKEN" \
  -d '{
    "subscriptionId": "USER_A_SUBSCRIPTION_ID",
    "method": "ESEWA",
    "amount": 500
  }'
```

**Expected Response:**
```json
{
  "error": "Unauthorized subscription access"
}
```

### Test 2: User B Cannot View User A's Payment

```bash
# User B's token, User A's payment ID
curl -X GET http://localhost:3333/api/payments/USER_A_PAYMENT_ID \
  -H "Cookie: better-auth.session_token=USER_B_TOKEN"
```

**Expected Response:**
```json
{
  "error": "Payment not found"
}
```

---

## 🧾 Audit Log Verification

After running authenticated tests, verify audit logs:

```bash
# View all audit logs
grep "\[AUDIT\]" backend.log

# View subscription creation events
grep "\[AUDIT\].*subscription_created" backend.log

# View payment initiation events
grep "\[AUDIT\].*payment_initiated" backend.log

# View payment verification events
grep "\[AUDIT\].*payment_verified" backend.log

# View payment failures
grep "\[AUDIT\].*payment_failed" backend.log
```

**Expected Format:**
```
[AUDIT] 2024-01-01T12:00:00.000Z | subscription_created | user_xxx | {"subscriptionId":"sub_xxx","plan":"MONTHLY","priceNPR":500} | {}
[AUDIT] 2024-01-01T12:00:30.000Z | payment_initiated | user_xxx | {"paymentId":"pay_xxx","subscriptionId":"sub_xxx","amount":500,"method":"ESEWA"} | {}
```

---

## 🚀 E2E Payment Flow Test

Complete payment flow from subscription to verification:

### Step 1: Create Subscription
```bash
SUBSCRIPTION=$(curl -s -X POST http://localhost:3333/api/subscriptions \
  -H "Content-Type: application/json" \
  -H "Cookie: better-auth.session_token=YOUR_TOKEN" \
  -d '{"plan":"MONTHLY"}')

SUBSCRIPTION_ID=$(echo $SUBSCRIPTION | jq -r '.id')
echo "Subscription ID: $SUBSCRIPTION_ID"
```

### Step 2: Initiate Payment
```bash
PAYMENT=$(curl -s -X POST http://localhost:3333/api/payments/initiate \
  -H "Content-Type: application/json" \
  -H "Cookie: better-auth.session_token=YOUR_TOKEN" \
  -d "{\"subscriptionId\":\"$SUBSCRIPTION_ID\",\"method\":\"ESEWA\",\"amount\":500}")

PAYMENT_ID=$(echo $PAYMENT | jq -r '.paymentId')
PAYMENT_URL=$(echo $PAYMENT | jq -r '.paymentUrl')
echo "Payment ID: $PAYMENT_ID"
echo "Payment URL: $PAYMENT_URL"
```

### Step 3: Simulate eSewa Payment (Manual)

1. Copy the `formData` from Step 2 response
2. Create an HTML form with those values
3. Submit to eSewa sandbox: `https://rc-epay.esewa.com.np/api/epay/main/v2/form`
4. eSewa will redirect to your success URL with verification parameters

### Step 4: Verify Payment Status
```bash
curl -X GET http://localhost:3333/api/payments/$PAYMENT_ID \
  -H "Cookie: better-auth.session_token=YOUR_TOKEN" \
  | jq
```

**Expected After Verification:**
```json
{
  "id": "pay_xxx",
  "status": "COMPLETED",
  "paidAt": "2024-01-01T12:05:00.000Z",
  "transactionId": "xxx"
}
```

### Step 5: Verify Subscription is Active
```bash
curl -X GET http://localhost:3333/api/subscriptions \
  -H "Cookie: better-auth.session_token=YOUR_TOKEN" \
  | jq
```

**Expected:**
```json
[
  {
    "id": "sub_xxx",
    "status": "ACTIVE"
  }
]
```

---

## 📊 Testing Checklist

### Authentication ✅
- [x] All endpoints require authentication (401 without token)
- [ ] Valid token allows access
- [ ] Invalid token returns 401
- [ ] Expired token returns 401

### Authorization
- [ ] User cannot access other user's subscriptions
- [ ] User cannot initiate payment for other user's subscription
- [ ] User cannot view other user's payment details

### Amount Validation
- [ ] Correct amount (from subscription) succeeds
- [ ] Wrong amount (different from subscription) fails with 400
- [ ] Amount mismatch is logged

### Rate Limiting ✅
- [x] Subscription endpoint: 429 after 3 requests/hour
- [x] Payment endpoint: 429 after 5 requests/15min
- [ ] Rate limit resets after time window

### Duplicate Prevention
- [ ] Cannot create duplicate active subscriptions
- [ ] Reuses pending payment instead of creating new one

### Audit Logging
- [ ] subscription_created logged on subscription creation
- [ ] payment_initiated logged on payment initiation
- [ ] payment_verified logged on successful verification
- [ ] payment_failed logged on failed verification
- [ ] All logs include userId and relevant details

### E2E Payment Flow
- [ ] Create subscription → PENDING status
- [ ] Initiate payment → eSewa form data returned
- [ ] Submit to eSewa → Redirect to success URL
- [ ] Verify payment → Payment COMPLETED, Subscription ACTIVE

---

## 🛠️ Troubleshooting

### "Sign in to continue" Error
- **Cause**: No session token or invalid token
- **Fix**: Ensure you're sending the correct session cookie

### "Invalid payment amount" Error
- **Cause**: Client amount doesn't match subscription.priceNPR
- **Fix**: Either omit amount or send correct amount (500 for MONTHLY, 1300 for QUARTERLY, 4500 for YEARLY)

### "Active subscription already exists" Error
- **Cause**: User already has an active subscription of that plan
- **Fix**: This is expected behavior (duplicate prevention working)

### "Unauthorized subscription access" Error
- **Cause**: Trying to pay for another user's subscription
- **Fix**: This is expected behavior (authorization working)

### Rate Limit Errors
- **Cause**: Exceeded request limits (3/hour subscriptions, 5/15min payments)
- **Fix**: Wait for the time window to reset, or restart server (in-memory rate limiter resets)

---

## 🎯 Next Steps

After completing manual testing:

1. **Document Results**: Update this file with actual test results
2. **Write Automated Tests**: Create Jest/Supertest integration tests
3. **Phase 2**: Build frontend UI for payment flow
4. **Phase 3**: Add Khalti payment gateway
5. **Phase 4**: Production deployment with database audit logging

---

**Generated by**: Kiro AI  
**Project**: MedPrep AI Nepal LMS  
**Security Implementation**: Phase 1 Complete ✅
