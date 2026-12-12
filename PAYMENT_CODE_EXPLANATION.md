# Payment Integration Code - Simple Explanation

## 📂 Where is the Code?

```
apps/backend/src/
├── main.ts                              ← REST API endpoints (START HERE)
└── payments/
    ├── payments.service.ts              ← Main payment logic
    ├── dto/
    │   ├── initiate-payment.dto.ts      ← Data structures
    │   └── verify-payment.dto.ts
    └── providers/esewa/
        ├── esewa.service.ts             ← eSewa API calls
        ├── esewa.signature.ts           ← Crypto (HMAC-SHA256)
        └── esewa.types.ts               ← TypeScript types
```

---

## 🔄 Simple Workflow (5 Steps)

### Step 1: Student Clicks "Subscribe" (Frontend)
```javascript
// Frontend calls your API
POST http://localhost:3333/api/subscriptions
{
  "userId": "student-123",
  "plan": "BASIC",
  "email": "student@example.com"
}
```

**What happens in `main.ts`:**
```typescript
// Creates user if doesn't exist
// Creates subscription with NPR 499 price
// Status: TRIAL (waiting for payment)
```

---

### Step 2: Initiate Payment (Frontend)
```javascript
// Frontend calls payment API
POST http://localhost:3333/api/payments/initiate?userId=student-123
{
  "subscriptionId": "uuid-from-step-1",
  "amount": 499,
  "method": "ESEWA"
}
```

**What happens in `payments.service.ts`:**
```typescript
1. Check subscription exists ✅
2. Check user owns subscription ✅
3. Create Payment record in database (status: PENDING)
4. Call esewa.service.ts to generate form data
```

---

### Step 3: Generate eSewa Form (Backend)
**What happens in `esewa.service.ts`:**
```typescript
1. Calculate total = 499 + 0 + 0 + 0 = 499
2. Create message: "total_amount=499,transaction_uuid=payment-id,product_code=EPAYTEST"
3. Generate HMAC-SHA256 signature using secret key
4. Return form data to frontend
```

**Returns to frontend:**
```json
{
  "paymentUrl": "https://rc-epay.esewa.com.np/api/epay/main/v2/form",
  "formData": {
    "amount": "499.00",
    "signature": "3S3Jx3aAFEQyXH1z722u9g9QU+aNUnTgbc31+76x0Mk=",
    "success_url": "http://localhost:3000/payment/success",
    ...
  }
}
```

---

### Step 4: Student Pays on eSewa
```
Frontend auto-submits form → eSewa Gateway
Student enters eSewa ID + Password
Student completes payment
eSewa redirects back to your site with signature
```

---

### Step 5: Verify Payment (Backend)
```javascript
// eSewa redirects to: /payment/success?data=...&signature=...
// Frontend calls:
GET http://localhost:3333/api/payments/verify?transactionUuid=...&signature=...
```

**What happens in `payments.service.ts`:**
```typescript
1. Find payment in database ✅
2. Verify eSewa signature (crypto check) ✅
3. Call eSewa API to double-check payment ✅
4. Update Payment: status = COMPLETED ✅
5. Update Subscription: status = ACTIVE ✅
6. Student now has access! 🎉
```

---

## 🔐 Security: How Signatures Work

### When Sending Payment to eSewa:
```typescript
// esewa.signature.ts
const message = "total_amount=499,transaction_uuid=payment-id,product_code=EPAYTEST"
const signature = HMAC_SHA256(message, secretKey)
// Output: "3S3Jx3aAFEQyXH1z722u9g9QU+aNUnTgbc31+76x0Mk="
```

### When eSewa Sends Response Back:
```typescript
// esewa.signature.ts
const message = "transaction_code=0007RMN,status=COMPLETE,total_amount=499,..."
const expectedSignature = HMAC_SHA256(message, secretKey)
const isValid = (receivedSignature === expectedSignature)
```

**Why?** So nobody can fake a payment!

---

## 💾 Database Changes

### When Payment Starts:
```sql
-- Payment table
INSERT INTO Payment (id, subscriptionId, amount, status, method)
VALUES ('payment-uuid', 'sub-uuid', 499, 'PENDING', 'ESEWA');
```

### When Payment Completes:
```sql
-- Update Payment
UPDATE Payment 
SET status = 'COMPLETED', paidAt = NOW()
WHERE id = 'payment-uuid';

-- Update Subscription
UPDATE Subscription 
SET status = 'ACTIVE'
WHERE id = 'sub-uuid';
```

---

## 📝 Code Files Explained in Simple Terms

### 1. **main.ts** (Entry Point)
```
Think of this as the "front desk" of your backend.
When frontend calls /api/subscriptions or /api/payments/initiate,
this file receives the request and calls the right service.
```

### 2. **payments.service.ts** (Brain)
```
This is the "brain" of the payment system.
It decides:
- Is this user allowed to make this payment?
- Should I create a payment record?
- Should I call eSewa or Khalti?
- Is the payment verified?
- Should I activate the subscription?
```

### 3. **esewa.service.ts** (eSewa Communication)
```
This knows how to "talk" to eSewa:
- How to format payment data
- How to generate signatures
- How to call eSewa API to verify
```

### 4. **esewa.signature.ts** (Security Guard)
```
This is the "security guard":
- Generates crypto signatures
- Verifies signatures from eSewa
- Uses HMAC-SHA256 algorithm
- Prevents fake payments
```

---

## 🎯 Key Concepts

### Payment Status
```
PENDING    → Waiting for user to pay
COMPLETED  → Payment successful
FAILED     → Payment failed
```

### Subscription Status
```
TRIAL      → Waiting for payment
ACTIVE     → User paid, has access
EXPIRED    → Subscription ended
CANCELLED  → User cancelled
```

### Why Two Verifications?
```
1. Verify signature from eSewa callback (fast, local)
2. Call eSewa API to confirm (slow, but authoritative)

Both must pass for payment to be marked COMPLETED
```

---

## 🧪 Test Your Understanding

### Q: Where does the payment journey start?
**A:** `main.ts` - POST `/api/subscriptions` endpoint

### Q: Which file generates the eSewa signature?
**A:** `esewa.signature.ts` - `generatePaymentSignature()` function

### Q: Where is the payment record created?
**A:** `payments.service.ts` - `initiatePayment()` function

### Q: What makes the payment secure?
**A:** HMAC-SHA256 signatures in `esewa.signature.ts`

### Q: When does subscription become ACTIVE?
**A:** After `verifyPayment()` confirms payment is COMPLETED

---

## 🚀 Summary in One Picture

```
┌─────────┐
│Frontend │ POST /api/subscriptions
└────┬────┘
     │
     ▼
┌─────────────┐
│  main.ts    │ Creates Subscription (TRIAL)
└────┬────────┘
     │
     ▼
┌─────────┐
│Frontend │ POST /api/payments/initiate
└────┬────┘
     │
     ▼
┌──────────────────┐
│payments.service  │ Creates Payment (PENDING)
└────┬─────────────┘
     │
     ▼
┌──────────────────┐
│esewa.service     │ Generates form data
└────┬─────────────┘
     │
     ▼
┌──────────────────┐
│esewa.signature   │ Creates HMAC-SHA256 signature
└────┬─────────────┘
     │
     ▼
┌─────────┐
│Frontend │ Auto-submits to eSewa
└────┬────┘
     │
     ▼
┌──────────────┐
│eSewa Gateway │ Student pays
└────┬─────────┘
     │
     ▼
┌─────────┐
│Frontend │ GET /api/payments/verify
└────┬────┘
     │
     ▼
┌──────────────────┐
│payments.service  │ Verifies signature + API
└────┬─────────────┘
     │
     ▼
┌──────────────────┐
│   Database       │ Payment: COMPLETED
│                  │ Subscription: ACTIVE
└──────────────────┘
     │
     ▼
   Student has access! 🎉
```

---

**That's it! Your payment system in simple terms.** 🚀

The code is split into logical parts:
- **main.ts** = REST API (what frontend calls)
- **payments.service.ts** = Business logic (payment rules)
- **esewa.service.ts** = eSewa integration (API calls)
- **esewa.signature.ts** = Security (crypto)

All working together to create a secure payment system! 💰
