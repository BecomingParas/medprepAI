# GraphQL Codegen Setup - Current Status

## ✅ Critical Fixes Applied

### 1. **Fixed Fetcher Import Path** (WAS BLOCKING)

**Problem**: Codegen config pointed to wrong path:
```typescript
// ❌ BEFORE
fetcher: {
  func: '../../apps/frontend/src/lib/graphql-client#graphqlFetcher',
}
```

**Solution**: Moved fetcher to `libs/shared` where it belongs:
```typescript
// ✅ AFTER
fetcher: {
  func: '@sass-project/shared#graphqlFetcher',
}
```

**Files Changed**:
- ✅ Created `libs/shared/src/lib/graphql-client/fetcher.ts`
- ✅ Created `libs/shared/src/lib/graphql-client/index.ts`
- ✅ Updated `libs/shared/src/index.ts` to export GraphQL client
- ✅ Updated `libs/contracts/codegen.ts` with correct fetcher path
- ✅ Updated `apps/frontend/src/lib/graphql-client.ts` to re-export from shared

### 2. **Removed Missing Dependency**

**Problem**: React Query Provider imported devtools but it wasn't installed.

**Solution**: Removed devtools import (can be added later if needed).

**Files Changed**:
- ✅ Updated `apps/frontend/src/lib/react-query-provider.tsx`

---

## 📋 Verification Steps (Run These Now)

### Step 1: Install Codegen Dependencies

```bash
cd libs/contracts
yarn install
```

Expected: Installs GraphQL Codegen and plugins.

### Step 2: Run Codegen with Verbose Output

```bash
cd libs/contracts
yarn codegen --verbose
```

**What to check**:
- ✅ No errors about missing fetcher import
- ✅ Finds schema files (`learning.graphql.ts`, `todo.graphql.ts`)
- ✅ Finds operations (queries and mutations)
- ✅ Generates three files in `src/generated/`

**Expected output files**:
```
libs/contracts/src/generated/
├── graphql-types.ts
├── graphql-operations.ts
└── react-query-hooks.ts
```

### Step 3: Verify Generated Hooks

```bash
cd libs/contracts
cat src/generated/react-query-hooks.ts | grep "export function use"
```

**Expected hooks**:
```typescript
export function useTodosQuery(...)
export function useCreateTodoMutation(...)
export function useUpdateTodoMutation(...)
export function useDeleteTodoMutation(...)
export function useLearningDataQuery(...)
export function useSaveAttemptMutation(...)
export function useSetBookmarkMutation(...)
export function useSaveQuestionMutation(...)
export function useDeleteQuestionMutation(...)
export function useSaveChapterMutation(...)
export function useDeleteChapterMutation(...)
```

### Step 4: Type Check Contracts Library

```bash
cd libs/contracts
npx tsc --noEmit
```

Expected: No errors.

### Step 5: Type Check Frontend

```bash
cd apps/frontend
npx tsc --noEmit
```

Expected: No errors (besides any existing ones).

### Step 6: Build Test

```bash
# From workspace root
npx nx build shared
npx nx build contracts
npx nx build frontend
```

Expected: All build successfully.

---

## ⚠️ Known Issues to Verify

### Issue 1: Schema Discovery from TypeScript Template Strings

**Current Approach**: Schema defined in TypeScript files with template literals:
```typescript
export const learningTypeDefs = `#graphql
  type LearningQuestion { ... }
`;
```

**Potential Problem**: GraphQL Codegen might not extract schema from template strings without additional configuration.

**Test**: Does `yarn codegen` find your type definitions?

**If it fails with "No schema found"**:

You need to add a loader or switch to `.graphql` files.

**Option A**: Use `.graphql` files (recommended):
```bash
# Create directories
mkdir -p libs/contracts/src/schema
mkdir -p libs/contracts/src/operations

# Extract schema to .graphql files
# learning.graphql.ts → schema/learning.graphql
# Extract operations → operations/learning.graphql
```

Update `codegen.ts`:
```typescript
schema: './src/schema/**/*.graphql',
documents: './src/operations/**/*.graphql',
```

**Option B**: Add TypeScript loader:
```bash
cd libs/contracts
yarn add -D @graphql-tools/graphql-tag-pluck
```

Update `codegen.ts`:
```typescript
schema: {
  './src/lib/**/*.graphql.ts': {
    loader: '@graphql-tools/graphql-tag-pluck'
  }
}
```

### Issue 2: Operation Names

GraphQL operations MUST have names for hooks to generate:

```graphql
# ✅ CORRECT - Named operation
query Todos {
  todos { id title }
}

# ❌ WRONG - Anonymous operation
query {
  todos { id title }
}
```

**Verify**: Check your existing operations in:
- `libs/contracts/src/lib/learning.graphql.ts`
- `libs/contracts/src/lib/todo.graphql.ts`

All operations should be named.

### Issue 3: Environment Variables

The fetcher needs `NEXT_PUBLIC_GRAPHQL_URL`:

Create `.env.local` in `apps/frontend/`:
```bash
NEXT_PUBLIC_GRAPHQL_URL=http://localhost:3333/graphql
```

**Production**: Set in your deployment platform.

---

## 🧪 Testing Authentication Flow

### Test 1: Verify Cookies Are Sent

```typescript
// In a frontend component
import { graphqlFetcher } from '@sass-project/shared';

// Manual test
graphqlFetcher(`query { todos { id } }`)
  .then(data => console.log('Success:', data))
  .catch(err => console.error('Error:', err));
```

Open browser DevTools → Network tab:
- Check GraphQL request
- Look at Request Headers
- Verify `Cookie:` header is present

### Test 2: Verify Backend Receives Session

Add logging in backend resolver:
```typescript
// apps/backend/src/todo.resolvers.ts
Query: {
  todos: async (_parent, _args, context) => {
    console.log('User:', context.user); // Should log user object or null
    // ...
  }
}
```

### Test 3: Test Generated Hooks

```typescript
'use client';

import { useTodosQuery } from '@sass-project/contracts/generated/react-query-hooks';

export function TestComponent() {
  const { data, isLoading, error } = useTodosQuery();
  
  if (isLoading) return <div>Loading...</div>;
  if (error) return <div>Error: {error.message}</div>;
  
  return <div>Todos: {data?.todos.length}</div>;
}
```

---

## 📊 Architecture Verification

### ✅ What's Correct

1. **Apollo Server on Backend** - Good choice
2. **TanStack Query on Frontend** - Don't need Apollo Client
3. **Cookie-based auth with Better Auth** - `credentials: 'include'` is correct
4. **Shared fetcher in libs/shared** - Proper architecture
5. **Type generation with Codegen** - Industry standard

### ⚠️ What Needs Verification

1. **Schema discovery** - Test that codegen finds your schemas
2. **Operation discovery** - Test that codegen finds your operations
3. **Generated hooks work** - Test import and usage
4. **Auth flow** - Test that cookies are sent
5. **Type safety** - Test that TypeScript catches errors

---

## 🎯 Recommended Workflow After Verification

### 1. Separate Schema and Operations (Optional but Recommended)

Current structure:
```
libs/contracts/src/lib/
├── learning.graphql.ts  (schema + operations mixed)
└── todo.graphql.ts      (schema + operations mixed)
```

Recommended structure:
```
libs/contracts/src/
├── schema/
│   ├── learning.graphql
│   ├── todo.graphql
│   └── courses.graphql
├── operations/
│   ├── todos/
│   │   ├── todos.graphql
│   │   └── create-todo.graphql
│   └── learning/
│       ├── learning-data.graphql
│       └── save-attempt.graphql
└── generated/
```

Benefits:
- Explicit schema discovery
- Better IDE support
- Clearer separation
- Easier to maintain

### 2. Add Codegen to CI/CD

```yaml
# .github/workflows/ci.yml
- name: Generate GraphQL types
  run: |
    cd libs/contracts
    yarn codegen
    
- name: Check for uncommitted changes
  run: |
    git diff --exit-code libs/contracts/src/generated/
```

This ensures generated types are always up-to-date.

### 3. Document for Team

Create a team guide:
```markdown
## Adding a New GraphQL Feature

1. Define schema in `libs/contracts/src/schema/feature.graphql`
2. Define operations in `libs/contracts/src/operations/feature/*.graphql`
3. Run `yarn codegen` from `libs/contracts`
4. Import hooks: `import { useFeatureQuery } from '@sass-project/contracts/generated/react-query-hooks'`
5. Use in component: `const { data } = useFeatureQuery();`
```

---

## 🚦 Status Gates

### 🔴 NOT READY - Must Fix:
- [ ] Run `yarn codegen` successfully
- [ ] Verify generated hooks exist
- [ ] Fix any import path errors
- [ ] Test type checking passes

### 🟡 READY FOR TESTING - Proceed Cautiously:
- [x] Fetcher moved to shared library
- [x] Codegen config uses correct import path
- [x] React Query provider configured
- [ ] Schema discovery verified
- [ ] Operation discovery verified
- [ ] Generated hooks compile

### 🟢 PRODUCTION READY - Build Features:
- [ ] All builds pass
- [ ] Authentication tested
- [ ] Type safety verified
- [ ] Error handling tested
- [ ] CI/CD includes codegen
- [ ] Team documented

---

## 📝 Next Steps

1. **Run verification commands above**
2. **Document any errors you encounter**
3. **Fix schema/operation discovery if needed**
4. **Test authentication flow**
5. **Once verified, update this document to GREEN status**
6. **Then and only then: Build Courses, Lessons, Enrollments features**

---

## 🆘 If You Get Stuck

### Error: "Cannot find module '@sass-project/shared'"

**Fix**: Build shared library first:
```bash
npx nx build shared
```

### Error: "No schema found"

**Fix**: Schema discovery failed. See "Issue 1" above.

### Error: "Fetcher import failed"

**Fix**: Verify `libs/shared/src/lib/graphql-client/fetcher.ts` exists and is exported from `libs/shared/src/index.ts`.

### Error: "Type errors in generated hooks"

**Fix**: TanStack Query version mismatch. Check:
```bash
npm list @tanstack/react-query
```

Should be `^5.x`.

---

**Updated**: [Current Date]  
**Status**: 🟡 AWAITING VERIFICATION  
**Blocker**: Must run `yarn codegen` and verify it works
