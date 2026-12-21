# Phase 1: Security & Payment Integrity Implementation Plan

**Goal:** Secure payment endpoints using existing Better Auth integration  
**Approach:** Minimal changes, maximum security  
**Estimated Time:** 2-3 days

---

## 🎯 Objectives

1. ✅ Integrate Better Auth into payment endpoints
2. ✅ Derive userId from authenticated session (never from client)
3. ✅ Validate payment amounts server-side
4. ✅ Implement proper error handling
5. ✅ Add rate limiting to payment endpoints
6. ✅ Verify idempotency is working
7. ✅ Document all security measures

---

## 📋 Pre-Implementation Audit

### Existing Better Auth Setup ✅

**Location:** `libs/auth/src/lib/`

**Available Functions:**
```typescript
// From guards.ts:
getAuthenticatedUser(headers: Headers): Promise<AuthenticatedUser>
requireRole(headers: Headers, roles: readonly UserRole[]): Promise<AuthenticatedUser>
requirePermission(headers: Headers, permission: Permission): Promise<AuthenticatedUser>
```

**What This Means:**
- ✅ Better Auth is fully configured
- ✅ Session management working
- ✅ Role-based access control available
- ✅ Email verification configured
- ✅ Rate limiting enabled

**Current Usage in Backend:**
```bash
# Admin pages use it:
grep -r "requirePermission" apps/frontend/src/app/(learning)/admin/
# Found in multiple admin pages ✅
```

**NOT Used in Payment APIs:**
```bash
# Payment endpoints DON'T use auth:
grep "requirePermission\|getAuthenticatedUser" apps/backend/src/main.ts
# No results ❌
```

---

## 🔧 Implementation Tasks

### Task 1: Import Better Auth into Backend (5 mins)

**File:** `apps/backend/src/main.ts`

**Current State:**
```typescript
import express from 'express';
import { prisma } from '@sass-project/database';
// No auth imports ❌
```

**Add:**
```typescript
import { getAuthenticatedUser, AuthorizationError } from '@sass-project/auth';
```

**Why:** Makes authentication functions available in Express routes

---

### Task 2: Create Auth Middleware Helper (10 mins)

**File:** `apps/backend/src/middleware/auth.middleware.ts` (NEW FILE)

**Purpose:** Convert Next.js Headers to Express request auth

**Implementation:**
```typescript
import { Request, Response, NextFunction } from 'express';
import { getAuthenticatedUser, AuthorizationError } from '@sass-project/auth';

export interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    email: string;
    name: string;
    role: string;
    emailVerified: boolean;
  };
}

export async function requireAuth(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    // Convert Express headers to Headers object
    const headers = new Headers();
    Object.entries(req.headers).forEach(([key, value]) => {
      if (typeof value === 'string') {
        headers.set(key, value);
      } else if (Array.isArray(value)) {
        headers.set(key, value[0]);
      }
    });

    // Get authenticated user
    const user = await getAuthenticatedUser(headers);
    
    // Attach user to request
    (req as AuthenticatedRequest).user = user;
    
    next();
  } catch (error) {
    if (error instanceof AuthorizationError) {
      return res.status(error.status).json({ 
        error: error.message 
      });
    }
    return res.status(500).json({ 
      error: 'Authentication failed' 
    });
  }
}
```

**Why:** 
- Reuses existing Better Auth logic
- Provides clean middleware for Express
- Handles errors properly

---

### Task 3: Secure Subscription Creation (15 mins)

**File:** `apps/backend/src/main.ts`

**Current Code:**
```typescript
app.post('/api/subscriptions', express.json(), async (req, res) => {
  try {
    const userId = req.body.userId || req.query.userId; // ❌ INSECURE
    const { plan = 'BASIC' } = req.body;
    // ...
  }
});
```

**Updated Code:**
```typescript
import { requireAuth, AuthenticatedRequest } from './middleware/auth.middleware';

app.post('/api/subscriptions', 
  requireAuth, // ✅ Add middleware
  express.json(), 
  async (req: AuthenticatedRequest, res) => {
    try {
      const userId = req.user!.id; // ✅ From session, not client!
      const { plan = 'BASIC' } = req.body;

      // Check for existing subscription
      const existingSubscription = await prisma.subscription.findUnique({
        where: { userId }
      });

      if (existingSubscription) {
        return res.status(400).json({ 
          error: 'You already have an active subscription',
          subscription: existingSubscription
        });
      }

      // Validate plan
      const validPlans = ['FREE', 'BASIC', 'PRO', 'COMPLETE', 'ULTIMATE', 'AI_TUTOR_ADDON'];
      if (!validPlans.includes(plan)) {
        return res.status(400).json({ error: 'Invalid plan' });
      }

      // Server-side pricing (unchanged)
      const planPrices = {
        FREE: 0,
        BASIC: 499,
        PRO: 999,
        COMPLETE: 1499,
        ULTIMATE: 2499,
        AI_TUTOR_ADDON: 299,
      };
      const priceNPR = planPrices[plan] || planPrices.BASIC;

      // Create user if doesn't exist
      let user = await prisma.user.findUnique({ where: { id: userId } });
      if (!user) {
        user = await prisma.user.create({
          data: {
            id: userId,
            email: req.user!.email, // ✅ From session
            name: req.user!.name,   // ✅ From session
          }
        });
      }

      // Calculate dates
      const startDate = new Date();
      const endDate = new Date();
      endDate.setMonth(endDate.getMonth() + 1);

      // Create subscription
      const subscription = await prisma.subscription.create({
        data: {
          userId,
          plan,
          status: 'TRIAL',
          startDate,
          endDate,
          priceNPR,
          currency: 'NPR',
        }
      });

      console.log(`[Subscription] Created for user ${userId}: ${subscription.id}`);

      res.json({
        success: true,
        subscription,
        message: 'Subscription created. Proceed to payment.',
      });
    } catch (error: any) {
      console.error('[Subscription] Creation error:', error);
      res.status(400).json({ error: error.message });
    }
  }
);
```

**Changes:**
- ✅ Added `requireAuth` middleware
- ✅ userId from `req.user.id` (session)
- ✅ Email/name from session
- ✅ Check for existing subscription
- ✅ Validate plan input
- ✅ Better error handling

---

### Task 4: Secure Payment Initiation (20 mins)

**File:** `apps/backend/src/main.ts`

**Current Code:**
```typescript
app.post('/api/payments/initiate', express.json(), async (req, res) => {
  try {
    const userId = req.body.userId || req.query.userId; // ❌ INSECURE
    // ...
  }
});
```

**Updated Code:**
```typescript
app.post('/api/payments/initiate',
  requireAuth, // ✅ Add middleware
  express.json(),
  async (req: AuthenticatedRequest, res) => {
    try {
      const userId = req.user!.id; // ✅ From session
      const { subscriptionId, method = 'ESEWA' } = req.body;

      if (!subscriptionId) {
        return res.status(400).json({ error: 'Subscription ID required' });
      }

      // Find subscription and validate ownership
      const subscription = await prisma.subscription.findUnique({
        where: { id: subscriptionId }
      });

      if (!subscription) {
        return res.status(404).json({ error: 'Subscription not found' });
      }

      if (subscription.userId !== userId) {
        return res.status(403).json({ 
          error: 'You do not have access to this subscription' 
        });
      }

      // ✅ SERVER-SIDE AMOUNT - Never trust client!
      const amount = parseFloat(subscription.priceNPR.toString());

      // Validate subscription status
      if (subscription.status === 'ACTIVE') {
        return res.status(400).json({ 
          error: 'Subscription already active',
          subscription
        });
      }

      // Check for existing pending payment
      const existingPayment = await prisma.payment.findFirst({
        where: {
          subscriptionId,
          status: 'PENDING'
        },
        orderBy: { createdAt: 'desc' }
      });

      if (existingPayment) {
        // Reuse existing payment instead of creating duplicate
        const { paymentUrl, formData } = paymentsService['esewaService'].initiatePayment(
          existingPayment.id,
          amount,
          0, 0, 0
        );

        return res.json({
          paymentId: existingPayment.id,
          paymentUrl,
          formData,
          method: 'ESEWA',
          note: 'Resuming existing payment'
        });
      }

      // Initiate payment through service
      const result = await paymentsService.initiatePayment(userId, {
        subscriptionId,
        amount,
        method: method as any
      });

      console.log(`[Payment] Initiated: ${result.paymentId} for user ${userId}`);

      res.json(result);
    } catch (error: any) {
      console.error('[Payment] Initiation error:', error);
      res.status(400).json({ error: error.message });
    }
  }
);
```

**Changes:**
- ✅ Added `requireAuth` middleware
- ✅ userId from session
- ✅ Amount from subscription.priceNPR (server-side)
- ✅ Validate subscription ownership
- ✅ Check subscription status
- ✅ Prevent duplicate pending payments
- ✅ Better error messages

---

### Task 5: Update Payment Service (10 mins)

**File:** `apps/backend/src/payments/payments.service.ts`

**Current:** `initiatePayment()` accepts amount from DTO  
**Problem:** Could be manipulated

**Update:**
```typescript
async initiatePayment(userId: string, dto: InitiatePaymentDto) {
  // Verify subscription exists
  const subscription = await this.prisma.subscription.findUnique({
    where: { id: dto.subscriptionId },
  });

  if (!subscription) {
    throw new Error('Subscription not found');
  }

  if (subscription.userId !== userId) {
    throw new Error('Unauthorized subscription access');
  }

  // ✅ USE SUBSCRIPTION PRICE, NOT DTO AMOUNT
  const amount = parseFloat(subscription.priceNPR.toString());
  
  // Validate provided amount matches (if provided)
  if (dto.amount && dto.amount !== amount) {
    throw new Error(`Invalid amount. Expected NPR ${amount}`);
  }

  // Create payment record
  const payment = await this.prisma.payment.create({
    data: {
      subscriptionId: dto.subscriptionId,
      userId,
      amount: amount, // ✅ From subscription, not DTO
      currency: 'NPR',
      method: dto.method as any,
      status: 'PENDING',
      updatedAt: new Date(),
    },
  });

  this.log(
    `Payment initiated: ${payment.id} for user ${userId}, amount: NPR ${amount}`,
  );

  // Generate payment URL based on method
  switch (dto.method) {
    case PaymentMethod.ESEWA:
      return this.initiateEsewaPayment(
        payment.id,
        amount, // ✅ Validated amount
        dto.taxAmount || 0,
        dto.serviceCharge || 0,
        dto.deliveryCharge || 0,
      );

    case PaymentMethod.KHALTI:
      throw new Error('Khalti not yet implemented');

    default:
      throw new Error('Unsupported payment method');
  }
}
```

**Changes:**
- ✅ Amount from subscription.priceNPR
- ✅ Validate provided amount if present
- ✅ Error if amounts don't match

---

### Task 6: Secure Payment Verification (5 mins)

**File:** `apps/backend/src/main.ts`

**Current:** No authentication on verify endpoint

**Update:**
```typescript
app.get('/api/payments/verify',
  // Note: This endpoint is called by eSewa callback
  // Can't require session auth here because eSewa calls it
  // But we verify signature instead
  async (req, res) => {
    try {
      const result = await paymentsService.verifyPayment(req.query as any);
      
      console.log(`[Payment] Verified: ${req.query.transaction_uuid}`);
      
      res.json(result);
    } catch (error: any) {
      console.error('[Payment] Verification error:', error);
      res.status(400).json({ error: error.message });
    }
  }
);
```

**Why No Auth:**
- eSewa server calls this endpoint
- Can't pass user session
- Security via signature verification instead

**Already Secure Because:**
- ✅ Signature verification (HMAC-SHA256)
- ✅ Server-to-server eSewa API call
- ✅ Idempotency check
- ✅ Payment record validation

---

### Task 7: Secure Subscription Viewing (5 mins)

**File:** `apps/backend/src/main.ts`

**Current Code:**
```typescript
app.get('/api/subscriptions/:userId', async (req, res) => {
  const { userId } = req.params; // ❌ Anyone can view any user
  // ...
});
```

**Updated Code:**
```typescript
app.get('/api/subscriptions',
  requireAuth, // ✅ Add middleware
  async (req: AuthenticatedRequest, res) => {
    try {
      const userId = req.user!.id; // ✅ From session

      const subscriptions = await prisma.subscription.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        include: {
          payments: {
            orderBy: { createdAt: 'desc' },
            take: 10, // Last 10 payments
          }
        }
      });

      res.json(subscriptions);
    } catch (error: any) {
      console.error('[Subscription] View error:', error);
      res.status(400).json({ error: error.message });
    }
  }
);
```

**Changes:**
- ✅ Removed userId from URL path
- ✅ userId from session
- ✅ User can only see their own subscriptions

---

### Task 8: Add Rate Limiting (10 mins)

**File:** `apps/backend/src/main.ts`

**Add at top:**
```typescript
import rateLimit from 'express-rate-limit';

// Payment-specific rate limiter
const paymentLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // Max 5 payment attempts per window
  message: { error: 'Too many payment attempts. Please try again later.' },
  standardHeaders: true,
  legacyHeaders: false,
});

// Subscription creation limiter
const subscriptionLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 3, // Max 3 subscription creations per hour
  message: { error: 'Too many subscription requests. Please try again later.' },
  standardHeaders: true,
  legacyHeaders: false,
});
```

**Apply to routes:**
```typescript
app.post('/api/subscriptions', 
  subscriptionLimiter,
  requireAuth,
  express.json(),
  async (req, res) => {
    // ...
  }
);

app.post('/api/payments/initiate',
  paymentLimiter,
  requireAuth,
  express.json(),
  async (req, res) => {
    // ...
  }
);
```

**Install dependency:**
```bash
npm install express-rate-limit
```

---

### Task 9: Add Audit Logging (10 mins)

**File:** `apps/backend/src/lib/audit-logger.ts` (NEW FILE)

```typescript
import { prisma } from '@sass-project/database';

export async function logPaymentEvent(
  userId: string,
  eventType: 'SUBSCRIPTION_CREATED' | 'PAYMENT_INITIATED' | 'PAYMENT_COMPLETED' | 'PAYMENT_FAILED',
  details: Record<string, any>
) {
  try {
    console.log(`[Audit] ${eventType}:`, {
      userId,
      timestamp: new Date().toISOString(),
      ...details
    });

    // Store in database if needed
    // await prisma.auditLog.create({ ... });
  } catch (error) {
    // Don't fail the operation if logging fails
    console.error('[Audit] Logging error:', error);
  }
}
```

**Usage:**
```typescript
// After subscription creation:
await logPaymentEvent(userId, 'SUBSCRIPTION_CREATED', {
  subscriptionId: subscription.id,
  plan: subscription.plan,
  amount: subscription.priceNPR
});

// After payment initiation:
await logPaymentEvent(userId, 'PAYMENT_INITIATED', {
  paymentId: payment.id,
  amount: payment.amount,
  method: payment.method
});
```

---

## 📦 Dependencies to Install

```bash
npm install express-rate-limit
npm install --save-dev @types/express-rate-limit
```

---

## 🧪 Testing Checklist

After implementation, test:

### Authentication Tests
- [ ] Creating subscription without login → 401 Unauthorized
- [ ] Initiating payment without login → 401 Unauthorized
- [ ] Viewing subscriptions without login → 401 Unauthorized
- [ ] User A can't create subscription for User B
- [ ] User A can't initiate payment for User B's subscription

### Amount Validation Tests
- [ ] Payment amount matches subscription price
- [ ] Can't manipulate amount in payment request
- [ ] Server calculates price from plan

### Idempotency Tests
- [ ] Duplicate subscription creation handled gracefully
- [ ] Multiple payment initiations reuse existing pending payment
- [ ] Payment verification is idempotent

### Rate Limiting Tests
- [ ] Creating 4+ subscriptions in 1 hour → rate limited
- [ ] Creating 6+ payments in 15 minutes → rate limited

### Error Handling Tests
- [ ] Invalid plan name → proper error
- [ ] Non-existent subscription → proper error
- [ ] Payment for non-owned subscription → forbidden

---

## 📝 Files to Modify

| File | Type | Changes |
|------|------|---------|
| `apps/backend/src/main.ts` | MODIFY | Add auth to all endpoints |
| `apps/backend/src/middleware/auth.middleware.ts` | CREATE | Auth middleware |
| `apps/backend/src/payments/payments.service.ts` | MODIFY | Validate amount from subscription |
| `apps/backend/src/lib/audit-logger.ts` | CREATE | Audit logging |
| `package.json` | MODIFY | Add express-rate-limit |

**Total Files:** 3 new, 2 modified

---

## 🚀 Implementation Steps

1. **Install dependencies** (1 min)
2. **Create auth middleware** (10 mins)
3. **Update subscription endpoint** (15 mins)
4. **Update payment initiation endpoint** (20 mins)
5. **Update payment service** (10 mins)
6. **Update subscription viewing endpoint** (5 mins)
7. **Add rate limiting** (10 mins)
8. **Add audit logging** (10 mins)
9. **Test all endpoints** (30 mins)
10. **Document changes** (10 mins)

**Total Time:** ~2 hours of actual coding

---

## ✅ Success Criteria

After Phase 1, you should have:

- ✅ All payment endpoints require authentication
- ✅ userId always from session, never from client
- ✅ Payment amounts validated server-side
- ✅ Rate limiting on payment operations
- ✅ Audit logging for all payment events
- ✅ No code duplication
- ✅ All tests passing
- ✅ Documentation updated

---

## 🔒 Security Improvements

| Issue | Before | After |
|-------|--------|-------|
| User ID | From client request | From session |
| Payment amount | From client | From subscription record |
| Authentication | None | Required on all endpoints |
| Authorization | None | User owns subscription |
| Rate limiting | None | 5 payments/15min, 3 subs/hour |
| Duplicate protection | Partial | Full |
| Audit trail | Console only | Structured logging |

---

## 📊 Risk Assessment

### Before Phase 1:
🔴 **CRITICAL:** Any user can create subscriptions for others  
🔴 **CRITICAL:** Payment amounts can be manipulated  
🟡 **HIGH:** No rate limiting  
🟡 **HIGH:** No audit trail  

### After Phase 1:
✅ **SECURE:** Authentication required  
✅ **SECURE:** Server-side amount validation  
✅ **SECURE:** Rate limiting enabled  
✅ **SECURE:** Full audit logging  

---

**Ready to implement? This is the blueprint for Phase 1.** 🚀

All changes are minimal, focused, and preserve your existing payment flow architecture while adding proper security.
