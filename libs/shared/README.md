# @sass-project/shared

Production-ready shared utilities library for MedPrep AI monorepo.

## Purpose

`@sass-project/shared` provides framework-independent, reusable infrastructure utilities for the entire workspace. It contains:

- **Logger**: Structured logging with Pino
- **Error Handling**: Consistent error classes and normalization
- **Rate Limiting**: Configurable rate limiting (in-memory and extensible)
- **Validation Utilities**: Type-safe Zod parsing helpers
- **Contracts**: Role identifiers, auth schemas, and API types

This library depends only on `zod` and `pino`, and must not import Better Auth, Prisma, Next.js, Apollo Server, or application code.

## Architecture Principle

**What belongs here:**
- Generic infrastructure utilities
- Framework-agnostic helpers
- Cross-cutting concerns (logging, errors, validation)

**What belongs in feature modules:**
- Business logic and domain rules
- Feature-specific schemas and validation
- Database queries and mutations
- Authentication policies

## Folder Structure

```
libs/shared/src/lib/
├── logger/           # Structured logging with Pino
├── errors/           # AppError and error normalization
├── rate-limiter/     # In-memory rate limiting
├── validation/       # Zod utilities and helpers
├── auth/             # Auth roles, schemas, types
└── api/              # Common API response types
```

## Installation

This library is already part of the monorepo workspace. No installation needed.

**Dependencies:**
- `zod` - Schema validation
- `pino` - Fast structured logger
- `pino-pretty` - Development-friendly log formatting

## Usage Examples

### Logger

```typescript
import { logger, createChildLogger } from '@sass-project/shared';

// Simple logging
logger.info({ userId: '123' }, 'User authenticated');
logger.error({ error }, 'Failed to create course');

// Child logger with context
const requestLogger = createChildLogger({
  requestId: req.id,
  userId: user?.id,
});

requestLogger.info('Processing course creation');
requestLogger.warn({ attempt: 3 }, 'Retrying operation');
```

**Features:**
- Development: Pretty-printed colored output
- Production: JSON logs optimized for log aggregation
- Automatic redaction of sensitive fields (passwords, tokens, API keys, OTPs)
- Configurable log levels via `LOG_LEVEL` env var
- Request ID and correlation ID support

**Environment Variables:**
- `LOG_LEVEL`: `debug` | `info` | `warn` | `error` (default: `info`)
- `NODE_ENV`: Controls pretty printing (pretty in development, JSON in production)

### Error Handling

```typescript
import { AppError, normalizeError, toGraphQLError } from '@sass-project/shared';

// Create specific errors
throw AppError.badRequest('Invalid course ID');
throw AppError.unauthorized('Session expired');
throw AppError.forbidden('Insufficient permissions');
throw AppError.notFound('Course');
throw AppError.conflict('User already enrolled');
throw AppError.validation('Invalid input', { issues: [...] });

// Normalize any error
try {
  await someDatabaseOperation();
} catch (error) {
  const appError = normalizeError(error);
  logger.error({ error: appError }, 'Operation failed');
  throw appError;
}

// Convert to GraphQL error
const graphqlError = toGraphQLError(AppError.unauthorized());
// Returns: { message: '...', extensions: { code, statusCode, metadata } }
```

**Error Properties:**
- `message`: Human-readable error message
- `statusCode`: HTTP status code (400, 401, 403, 404, 409, 500)
- `code`: Stable error code for programmatic handling
- `isOperational`: Whether error is expected (true) or a bug (false)
- `metadata`: Safe additional data for clients
- `cause`: Original error (for logging, not exposed to clients)

**Automatic Error Conversion:**
- `ZodError` → `VALIDATION_ERROR` with structured issues
- Prisma `P2002` → `CONFLICT` (unique constraint)
- Prisma `P2025` → `NOT_FOUND` (record not found)
- Unknown errors → `INTERNAL_ERROR`

### Rate Limiting

```typescript
import { createRateLimiter, AppError } from '@sass-project/shared';

// Create policy-specific limiters
const authLimiter = createRateLimiter({
  maxRequests: 5,
  windowMs: 60_000, // 1 minute
  policyName: 'auth',
});

const apiLimiter = createRateLimiter({
  maxRequests: 100,
  windowMs: 60_000,
  policyName: 'api',
});

// Usage in resolver or middleware
const clientKey = req.ip || user?.id || 'anonymous';
const result = await authLimiter.consume(clientKey);

if (!result.allowed) {
  throw AppError.forbidden('Rate limit exceeded', {
    resetInMs: result.resetInMs,
    limit: result.limit,
  });
}

// Check without consuming
const status = await authLimiter.check(clientKey);
logger.info({ remaining: status.remaining }, 'Rate limit check');
```

**Important Limitations:**
- ⚠️ **In-memory only**: Not suitable for multi-instance production deployments
- Each server instance maintains independent counters
- Data lost on server restart
- Use Redis-backed implementation for distributed environments

**Extending with Redis:**

```typescript
// Future Redis implementation (interface-compatible)
import { createRedisRateLimiter } from './redis-rate-limiter';

const redisLimiter = createRedisRateLimiter({
  maxRequests: 100,
  windowMs: 60_000,
  redis: redisClient,
});
```

### Validation Utilities

```typescript
import { parseOrThrow, safeParse, parseEnv, patterns } from '@sass-project/shared';
import { z } from 'zod';

// Parse and throw on failure
const createCourseSchema = z.object({
  title: z.string().min(1),
  description: z.string(),
  tags: z.array(z.string()).optional(),
});

const input = parseOrThrow(createCourseSchema, requestBody);
// Fully typed: { title: string; description: string; tags?: string[] }

// Safe parsing with result object
const result = safeParse(loginSchema, requestBody);
if (!result.success) {
  logger.warn({ errors: result.error.issues }, 'Validation failed');
  throw AppError.validation('Invalid input');
}
const data = result.data;

// Parse environment variables
const port = parseEnv('PORT', z.coerce.number().int().positive(), 3000);
const dbUrl = parseEnv('DATABASE_URL', z.string().url());

// Use common patterns
const userSchema = z.object({
  email: patterns.email,
  id: patterns.uuid,
  role: patterns.nonEmptyString,
});
```

**Common Patterns Included:**
- `patterns.email` - Email validation
- `patterns.uuid` - UUID validation
- `patterns.nonEmptyString` - String with min length 1
- `patterns.positiveInt` - Positive integer
- `patterns.isoDate` - ISO 8601 datetime string
- `patterns.pagination` - Standard offset/limit pagination
- `patterns.optionalId` - Nullable optional string ID

## Commands

```bash
# Build the library
npm run build:shared

# Type check
nx typecheck shared

# Run tests (once implemented)
nx test shared

# Lint
nx lint shared
```

## Testing

Tests use Jest with @swc/jest. Run tests with:

```bash
nx test shared
```

## Integration with Backend

```typescript
// apps/backend/src/main.ts
import { logger, AppError, normalizeError, createRateLimiter } from '@sass-project/shared';

// Replace console.log with structured logging
logger.info({ port }, 'GraphQL API ready');

// In resolver error handling
catch (error) {
  const appError = normalizeError(error);
  logger.error({ error: appError, userId: context.user?.id }, 'Mutation failed');
  throw toGraphQLError(appError);
}

// Add rate limiting middleware
const rateLimiter = createRateLimiter({ maxRequests: 100, windowMs: 60_000 });
app.use(async (req, res, next) => {
  const result = await rateLimiter.consume(req.ip);
  if (!result.allowed) {
    return res.status(429).json({
      errors: [{ message: 'Rate limit exceeded', extensions: { code: 'RATE_LIMIT' } }],
    });
  }
  next();
});
```

## Design Decisions

1. **Framework-agnostic**: No Express, Apollo, Prisma, or Next.js dependencies
2. **Pino over Winston**: Faster, lower overhead, better structured logging
3. **In-memory rate limiting first**: Simpler for single-instance dev/staging; extensible to Redis
4. **AppError over Error subclasses**: Single class with factory methods for consistency
5. **Zod utilities over class-validator**: Aligns with existing workspace patterns
6. **No circular dependencies**: Shared depends on nothing internal

## Future Enhancements

- [ ] Redis-backed rate limiter implementation
- [ ] OpenTelemetry tracing integration
- [ ] Metrics collection utilities
- [ ] Request/response logging middleware
- [ ] Health check helpers

## Contributing

When adding utilities to this library:

1. Ensure they are truly cross-cutting and framework-agnostic
2. Add comprehensive TypeScript types
3. Write unit tests
4. Update this README with usage examples
5. Avoid introducing new dependencies without discussion

---

**Maintained by**: MedPrep AI Team  
**License**: MIT
