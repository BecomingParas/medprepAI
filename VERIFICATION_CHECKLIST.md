# GraphQL Codegen Setup - Verification Checklist

## Status: ⚠️ NOT PRODUCTION-READY YET

Before building features on this foundation, verify these five critical areas.

---

## ✅ 1. Schema Discovery

**Issue**: GraphQL Codegen must correctly extract schema from TypeScript template strings.

**Current Config**:
```typescript
schema: './src/lib/**/*.graphql.ts'
```

**Test**:
```bash
cd libs/contracts
yarn codegen --verbose
```

**Expected**: Should find type definitions in:
- `src/lib/learning.graphql.ts`
- `src/lib/todo.graphql.ts`

**Critical Check**: Does codegen extract the `#graphql` template strings?

GraphQL Codegen needs a **loader plugin** to read from TypeScript files. The default config might not work.

### Fix if it fails:

Install the code-file loader:
```bash
cd libs/contracts
yarn add -D @graphql-codegen/graphql-modules-preset
```

Or **better approach** (recommended): Use `.graphql` files directly:

```
libs/contracts/src/
├── schema/
│   ├── learning.graphql    # Pure GraphQL SDL
│   ├── todo.graphql
│   └── index.ts            # Import and merge schemas
└── operations/
    ├── learning.graphql    # Client operations
    └── todo.graphql
```

Then update `codegen.ts`:
```typescript
schema: './src/schema/**/*.graphql',
documents: './src/operations/**/*.graphql',
```

**Action Required**: Run codegen and verify it finds the schemas.

---

## ✅ 2. Operation Discovery

**Issue**: Codegen must find query/mutation definitions in your files.

**Current Operations**:
```typescript
export const TODOS_QUERY = `query Todos { ... }`;
export const LEARNING_DATA_QUERY = `query LearningData { ... }`;
```

**Test**: After codegen, check generated file:
```bash
cat libs/contracts/src/generated/react-query-hooks.ts | grep "useTodosQuery"
```

**Expected**: Should generate hooks:
- `useTodosQuery`
- `useCreateTodoMutation`
- `useLearningDataQuery`
- `useSaveAttemptMutation`

**If operations are missing**: Codegen isn't parsing your TypeScript template strings.

**Recommended Fix**: Move to `.graphql` files:

```graphql
# libs/contracts/src/operations/todos.graphql
query Todos {
  todos {
    id
    title
    completed
    createdAt
    updatedAt
  }
}

mutation CreateTodo($title: String!) {
  createTodo(title: $title) {
    id
    title
    completed
  }
}
```

**Action Required**: Verify hooks are generated with correct names.

---

## ✅ 3. Generated Hooks Compatibility

**Issue**: The fetcher path in `codegen.ts` is WRONG:

```typescript
fetcher: {
  func: '../../apps/frontend/src/lib/graphql-client#graphqlFetcher',
}
```

This path doesn't work because:
1. Generated code is in `libs/contracts/src/generated/`
2. Frontend is in `apps/frontend/src/lib/`
3. Import path must be absolute or use proper module resolution

**Fix Required**:

Option A: Move graphql-client to libs/shared or libs/contracts:
```typescript
// libs/shared/src/lib/graphql/client.ts
export async function graphqlFetcher<TData>(...)
```

Then update codegen:
```typescript
fetcher: {
  func: '@sass-project/shared/graphql#graphqlFetcher',
}
```

Option B: Use a fetcher adapter in contracts:
```typescript
// libs/contracts/src/fetcher.ts
export { graphqlFetcher } from '@sass-project/frontend/lib/graphql-client';
```

Then:
```typescript
fetcher: {
  func: './fetcher#graphqlFetcher',
}
```

**Action Required**: Fix fetcher import path before running codegen.

---

## ✅ 4. Authentication with Better Auth

**Issue**: Frontend must send cookies with GraphQL requests.

**Current Implementation**: ✅ CORRECT
```typescript
credentials: 'include', // ✓ This is correct
```

**Backend Requirements**:

### 1. CORS Configuration
Your backend must allow credentialed requests:

```typescript
// apps/backend/src/main.ts
const allowedOrigins = new Set([
  'http://localhost:3000',
  'http://localhost:4200',
]);

app.use((req, res, next) => {
  const origin = req.get('origin');
  
  if (origin && allowedOrigins.has(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Access-Control-Allow-Credentials', 'true');
  }
  
  // NEVER use '*' with credentials
  // res.setHeader('Access-Control-Allow-Origin', '*'); // ❌ WRONG
});
```

### 2. GraphQL Context
Apollo Server must read Better Auth session:

```typescript
// apps/backend/src/main.ts
expressMiddleware(graphqlServer, {
  context: async ({ req }) => {
    const session = await auth.api.getSession({
      headers: toWebHeaders(req.headers),
    });
    return { 
      prisma, 
      user: session?.user ?? null 
    };
  },
});
```

**Current Status**: ✅ Already implemented correctly

**Action Required**: Test that authenticated queries work.

### Test Authentication:
```typescript
// In frontend component
const { data } = useLearningDataQuery();
console.log('Is admin?', data?.learningData.isAdmin);
```

If `isAdmin` is always false when you're logged in as admin, auth is broken.

---

## ✅ 5. Type Safety Verification

**Issue**: Generated types must match actual backend schema.

**Test**:
1. Run codegen
2. Import generated types
3. Verify TypeScript catches errors

```typescript
import { useTodosQuery } from '@sass-project/contracts/generated/react-query-hooks';

// This should work
const { data } = useTodosQuery();
data?.todos[0].title; // ✓

// This should error
data?.todos[0].invalidField; // ❌ TypeScript error
```

**Action Required**: After codegen, test type checking:
```bash
cd apps/frontend
npx tsc --noEmit
```

---

## 🚨 Critical Fixes Needed

### 1. Fix Fetcher Path (BLOCKING)

**Current**:
```typescript
fetcher: {
  func: '../../apps/frontend/src/lib/graphql-client#graphqlFetcher',
}
```

**Problem**: This relative path doesn't work from generated code location.

**Recommended Solution**: Move fetcher to `libs/shared`:

```typescript
// libs/shared/src/lib/graphql-client/fetcher.ts
export async function graphqlFetcher<TData, TVariables>(
  query: string,
  variables?: TVariables
): Promise<TData> {
  const response = await fetch(
    process.env.NEXT_PUBLIC_GRAPHQL_URL || 'http://localhost:3333/graphql',
    {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query, variables }),
    }
  );

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}: ${response.statusText}`);
  }

  const json = await response.json();

  if (json.errors?.length) {
    throw new Error(json.errors[0].message);
  }

  return json.data;
}
```

Then update codegen:
```typescript
fetcher: {
  func: '@sass-project/shared#graphqlFetcher',
  isReactHook: false,
}
```

### 2. Add Missing Dependency

The React Query provider uses devtools but it's not installed:

```bash
# Add to root package.json or frontend
npm install --save-dev @tanstack/react-query-devtools
```

Or remove devtools from provider:
```typescript
// Remove this block if devtools not needed
{process.env.NODE_ENV === 'development' && (
  <ReactQueryDevtools initialIsOpen={false} position="bottom" />
)}
```

### 3. Consider Separate Schema Files

**Current**: Schema in TypeScript template strings  
**Recommended**: Pure `.graphql` files

Benefits:
- Explicit schema discovery (no magic template parsing)
- Better IDE support (GraphQL syntax highlighting)
- Easier to validate with GraphQL tooling
- Clearer separation of concerns

**Migration**:
```bash
# Create schema directory
mkdir -p libs/contracts/src/schema
mkdir -p libs/contracts/src/operations

# Move schemas
# Extract learning.graphql.ts typeDefs → schema/learning.graphql
# Extract todo.graphql.ts typeDefs → schema/todo.graphql
# Extract operations → operations/*.graphql
```

---

## 📋 Verification Commands

Run these in order:

```bash
# 1. Install dependencies
cd libs/contracts
yarn install

# 2. Run codegen with verbose output
yarn codegen --verbose

# 3. Check generated files exist
ls -la src/generated/

# 4. Verify hooks were generated
grep -n "useTodosQuery" src/generated/react-query-hooks.ts

# 5. Type check contracts library
npx tsc --noEmit -p tsconfig.json

# 6. Type check frontend
cd ../../apps/frontend
npx tsc --noEmit

# 7. Build contracts
cd ../../libs/contracts
npx nx build contracts

# 8. Build frontend
cd ../../
npx nx build frontend
```

---

## ❌ Do NOT Proceed Until:

1. ✅ Codegen runs without errors
2. ✅ Generated hooks file exists
3. ✅ Fetcher import path is correct
4. ✅ TypeScript compilation passes
5. ✅ Authentication test passes

---

## 📝 Recommended Order of Operations

1. **Fix fetcher path** (move to libs/shared)
2. **Run codegen** and verify it completes
3. **Inspect generated hooks** file
4. **Test imports** in a frontend component
5. **Run type checker** on frontend
6. **Start backend** and test authentication
7. **Test a query** in development
8. **Only then**: Build more features

---

## 🎯 Success Criteria

You'll know the setup is production-ready when:

✅ `yarn codegen` completes without errors  
✅ `libs/contracts/src/generated/react-query-hooks.ts` exists  
✅ Frontend can import hooks: `import { useTodosQuery } from '@sass-project/contracts/generated/react-query-hooks'`  
✅ TypeScript validates hook usage correctly  
✅ Queries return authenticated data  
✅ Mutations work and trigger refetches  
✅ `npx nx build frontend` succeeds  

---

**Next Steps After Verification**:
1. Document the verified workflow
2. Add codegen to CI/CD pipeline
3. Create feature-specific operations
4. Build Courses, Lessons, Enrollments features

---

**Status**: 🔴 BLOCKED - Fix fetcher path first, then verify.
