# Code to Add to main.ts

## Location: `apps/backend/src/main.ts`

### 1. Add Imports (at the top, after existing imports):

```typescript
import { PaymentsService } from './payments/payments.service.js';
import { EsewaService } from './payments/providers/esewa/esewa.service.js';
```

### 2. Initialize Services (after `const app = express();`):

```typescript
// Initialize payment services
const esewaService = new EsewaService({
  get: (key: string, defaultValue?: any) => process.env[key] || defaultValue
} as any);

const paymentsService = new PaymentsService(prisma, esewaService);
```

### 3. Add Payment Routes (before the GraphQL middleware):

```typescript
// Payment routes
app.post('/api/payments/initiate', express.json(), async (req, res) => {
  try {
    // TODO: Get real userId from JWT token when auth is integrated
    // For now, we'll accept it from the request body
    const userId = req.body.userId || req.query.userId;
    
    if (!userId) {
      return res.status(401).json({ error: 'User ID required' });
    }

    const result = await paymentsService.initiatePayment(userId, req.body);
    res.json(result);
  } catch (error: any) {
    console.error('Payment initiation error:', error);
    res.status(400).json({ error: error.message });
  }
});

app.get('/api/payments/verify', async (req, res) => {
  try {
    const result = await paymentsService.verifyPayment(req.query as any);
    res.json(result);
  } catch (error: any) {
    console.error('Payment verification error:', error);
    res.status(400).json({ error: error.message });
  }
});

app.get('/api/payments/:id', async (req, res) => {
  try {
    const userId = req.query.userId as string;
    
    if (!userId) {
      return res.status(401).json({ error: 'User ID required' });
    }

    const payment = await paymentsService.getPayment(req.params.id, userId);
    res.json(payment);
  } catch (error: any) {
    console.error('Get payment error:', error);
    res.status(400).json({ error: error.message });
  }
});

app.get('/api/payments', async (req, res) => {
  try {
    const userId = req.query.userId as string;
    
    if (!userId) {
      return res.status(401).json({ error: 'User ID required' });
    }

    const payments = await paymentsService.getPaymentHistory(userId);
    res.json(payments);
  } catch (error: any) {
    console.error('Get payment history error:', error);
    res.status(400).json({ error: error.message });
  }
});
```

### Complete Example (Insert Location):

Add the payment routes **AFTER** the assets middleware and **BEFORE** the GraphQL setup:

```typescript
// ... existing code ...

app.use('/assets', express.static(assetsPath));

// ============ ADD PAYMENT ROUTES HERE ============

// Initialize payment services
const esewaService = new EsewaService({
  get: (key: string, defaultValue?: any) => process.env[key] || defaultValue
} as any);

const paymentsService = new PaymentsService(prisma, esewaService);

// Payment routes
app.post('/api/payments/initiate', express.json(), async (req, res) => {
  // ... code from above ...
});

app.get('/api/payments/verify', async (req, res) => {
  // ... code from above ...
});

// ============ END PAYMENT ROUTES ============

const allowedOrigins = new Set(
  // ... rest of existing code ...
```
