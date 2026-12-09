# Ready for Verification

## ✅ Architectural Fix Applied

**Issue**: GraphQL fetcher was incorrectly placed in `libs/shared`

**Problem**: 
- `libs/shared` should contain framework-agnostic utilities (logger, errors, validation)
- GraphQL fetcher has frontend-specific concerns:
  - Browser `fetch` API
  - Next.js environment variables (`NEXT_PUBLIC_*`)
  - Client-side error handling
  - Potentially SSR cookie forwarding

**Solution**: Moved fetcher back to frontend

**Files Changed**:
- ✅ Created `apps/frontend/src/lib/graphql/fetcher.ts` (frontend-specific)
- ✅ Created `apps/frontend/src/lib/graphql/index.ts`
- ✅ Updated `apps/frontend/src/lib/graphql-client.ts` (backward compat)
- ✅ Updated `libs/contracts/codegen.ts` (correct fetcher path)
- ✅ Removed `libs/shared/src/lib/graphql-client/` (cleanup)
- ✅ Updated `libs/shared/src/index.ts` (removed GraphQL exports)

**Current Architecture**:
```
libs/shared/          → Framework-agnostic utilities only
apps/frontend/lib/    → Frontend-specific GraphQL client
libs/contracts/       → Schema + operations + generated types
```

---

## 📋 Current Codegen Configuration

**File**: `libs/contracts/codegen.ts`

```typescript
import type { CodegenConfig } from '@graphql-codegen/cli';

const config: CodegenConfig = {
  failOnError: true,
  overwrite: true,

  // Schema source (from TypeDefs strings)
  schema: './src/lib/**/*.graphql.ts',

  // Where to find GraphQL operations (queries, mutations)
  documents: [
    './src/lib/**/*.graphql.ts',
    '../../apps/frontend/src/**/*.graphql.ts',
    '../../apps/frontend/src/**/*.tsx',
  ],

  generates: {
    './src/generated/graphql-types.ts': {
      plugins: ['typescript'],
      config: {
        scalars: { ID: 'string', DateTime: 'string' },
        avoidOptionals: { field: true, inputValue: false, object: false },
        skipTypename: false,
        enumsAsTypes: true,
        declarationKind: 'interface',
      },
    },

    './src/generated/graphql-operations.ts': {
      plugins: ['typescript', 'typescript-operations'],
      config: {
        scalars: { ID: 'string', DateTime: 'string' },
        avoidOptionals: { field: true, inputValue: false, object: false },
        skipTypename: false,
        enumsAsTypes: true,
        declarationKind: 'interface',
        operationResultSuffix: 'Result',
        documentMode: 'string',
      },
    },

    './src/generated/react-query-hooks.ts': {
      plugins: ['typescript', 'typescript-operations', 'typescript-react-query'],
      config: {
        scalars: { ID: 'string', DateTime: 'string' },
        fetcher: {
          func: '../../apps/frontend/src/lib/graphql/fetcher#graphqlFetcher',
          isReactHook: false,
        },
        exposeQueryKeys: true,
        exposeFetcher: true,
        exposeMutationKeys: true,
        addInfiniteQuery: false,
        reactQueryVersion: 5,
      },
    },
  },

  hooks: {
    afterAllFileWrite: ['prettier --write'],
  },
};

export default config;
```

---

## ⚠️ Known Risks (Unverified)

### 1. Schema Discovery from TypeScript Template Strings

**Current approach**: Schema defined in `.graphql.ts` files:
```typescript
export const learningTypeDefs = `#graphql
  type LearningQuestion { ... }
`;
```

**Risk**: Codegen might not extract schema from template strings without a loader.

**We'll know when we run**: `yarn codegen --verbose`

**If it fails**: Two options:
1. Add `@graphql-tools/graphql-tag-pluck` loader
2. Switch to `.graphql` files (recommended)

### 2. Operation Discovery

**Current approach**: Operations as exported constants:
```typescript
export const TODOS_QUERY = `query Todos { ... }`;
```

**Risk**: Same as schema - might need loader or separate `.graphql` files.

### 3. Fetcher Import Path

**Current path**: `../../apps/frontend/src/lib/graphql/fetcher#graphqlFetcher`

**Risk**: Relative path from `libs/contracts/src/generated/` might not resolve correctly.

**If it fails**: May need absolute import via TypeScript path mapping or moving to a separate library.

---

## 📋 Verification Commands

### Prerequisites

```bash
# Ensure you're in workspace root
cd c:\Users\paras\OneDrive\Desktop\project\medprepAI
```

### Step 1: Install Dependencies

```bash
yarn install
```

**Expected**: All dependencies install without errors.

### Step 2: Check Nx Projects

```bash
npx nx show projects
```

**Expected**: Should list `shared`, `contracts`, `frontend`, `backend`, etc.

### Step 3: Run GraphQL Codegen

```bash
# Navigate to contracts
cd libs/contracts

# Run codegen with verbose output
yarn codegen --verbose
```

**What to watch for**:
- ✅ "Found X files" messages for schema
- ✅ "Found Y operations" messages
- ✅ No errors about missing schema
- ✅ Three files created in `src/generated/`

**Expected output files**:
```
libs/contracts/src/generated/
├── graphql-types.ts           (Schema types)
├── graphql-operations.ts      (Operation types)
└── react-query-hooks.ts       (Generated hooks)
```

### Step 4: Inspect Generated Hooks

```bash
# Check if hooks were generated
cat src/generated/react-query-hooks.ts | head -50

# Search for specific hooks
grep "export function use" src/generated/react-query-hooks.ts
```

**Expected hooks** (based on your operations):
- `useTodosQuery`
- `useCreateTodoMutation`
- `useUpdateTodoMutation`
- `useDeleteTodoMutation`
- `useLearningDataQuery`
- `useSaveAttemptMutation`
- `useSetBookmarkMutation`
- `useSaveQuestionMutation`
- `useDeleteQuestionMutation`
- `useSaveChapterMutation`
- `useDeleteChapterMutation`

### Step 5: Type Check Contracts

```bash
# From libs/contracts
npx tsc --noEmit
```

**Expected**: No TypeScript errors.

### Step 6: Build Libraries

```bash
# From workspace root
cd ../..

# Build in dependency order
npx nx build shared
npx nx build contracts
```

**Expected**: Both build successfully.

### Step 7: Type Check Frontend

```bash
cd apps/frontend
npx tsc --noEmit
```

**Expected**: No new TypeScript errors.

### Step 8: Build Frontend

```bash
# From workspace root
cd ../..
npx nx build frontend
```

**Expected**: Builds successfully.

---

## 🐛 Common Failure Scenarios

### Failure 1: "No schema found"

**Error message**: 
```
Error: Unable to find any GraphQL type definitions
```

**Cause**: Codegen can't extract schema from TypeScript template strings.

**Fix Option A**: Add loader to `codegen.ts`:
```typescript
schema: {
  './src/lib/**/*.graphql.ts': {
    loader: '@graphql-tools/graphql-tag-pluck'
  }
}
```

Then:
```bash
yarn add -D @graphql-tools/graphql-tag-pluck
yarn codegen
```

**Fix Option B** (recommended): Convert to `.graphql` files:
```bash
mkdir -p src/schema src/operations
# Extract typeDefs to src/schema/*.graphql
# Extract operations to src/operations/*.graphql
```

Update codegen.ts:
```typescript
schema: './src/schema/**/*.graphql',
documents: './src/operations/**/*.graphql',
```

### Failure 2: "Cannot find module" (fetcher import)

**Error message**:
```
Cannot resolve '../../apps/frontend/src/lib/graphql/fetcher'
```

**Cause**: Relative import path doesn't work from generated code location.

**Fix**: Create a fetcher wrapper in `libs/contracts`:
```typescript
// libs/contracts/src/fetcher.ts
export { graphqlFetcher } from '../../apps/frontend/src/lib/graphql/fetcher';
```

Update codegen.ts:
```typescript
fetcher: {
  func: './fetcher#graphqlFetcher',
}
```

### Failure 3: No operations found

**Error message**:
```
No operations found
```

**Cause**: Operations not properly exported or named.

**Fix**: Ensure all operations have names:
```typescript
// ✅ CORRECT
export const TODOS_QUERY = `query Todos {
  todos { id }
}`;

// ❌ WRONG
export const TODOS_QUERY = `{
  todos { id }
}`;
```

### Failure 4: TypeScript errors in generated code

**Cause**: TanStack Query version mismatch or plugin incompatibility.

**Check version**:
```bash
npm list @tanstack/react-query
```

Should be `^5.x` to match `reactQueryVersion: 5` in config.

---

## 📤 What to Send for Review

After running verification:

### 1. Terminal Output from Codegen

```bash
cd libs/contracts
yarn codegen --verbose 2>&1 | tee codegen-output.txt
```

Send the entire `codegen-output.txt` file.

### 2. Current codegen.ts

Already documented above - send if you made changes.

### 3. Generated Files (if successful)

```bash
# Show first 50 lines of each
head -50 src/generated/graphql-types.ts
head -50 src/generated/graphql-operations.ts  
head -50 src/generated/react-query-hooks.ts
```

### 4. List of Generated Hooks

```bash
grep "export function use" src/generated/react-query-hooks.ts
```

### 5. Any Errors

Full error messages from:
- Codegen
- TypeScript
- Nx build

---

## 🎯 Success Criteria

Verification is **complete** when:

- [ ] `yarn install` succeeds
- [ ] `yarn codegen` completes without errors
- [ ] Three generated files exist in `src/generated/`
- [ ] Generated hooks file contains expected functions
- [ ] `npx nx build shared` succeeds
- [ ] `npx nx build contracts` succeeds
- [ ] `npx nx build frontend` succeeds
- [ ] No new TypeScript errors in frontend

Verification is **BLOCKED** if:
- ❌ Codegen fails with "No schema found"
- ❌ Codegen fails with fetcher import error
- ❌ Generated files are empty
- ❌ TypeScript errors in generated code
- ❌ Build failures

---

## 🚫 DO NOT PROCEED UNTIL

All verification steps pass. Do not:
- ❌ Build Courses module
- ❌ Add new operations
- ❌ Integrate hooks into components
- ❌ Write tests for generated hooks

**First**: Get codegen working reliably.  
**Then**: Build features with confidence.

---

## 📊 Current Status

- ✅ Architecture fixed (fetcher in frontend)
- ✅ Codegen config updated
- ⚠️ Schema discovery **UNVERIFIED**
- ⚠️ Operation discovery **UNVERIFIED**
- ⚠️ Hook generation **UNVERIFIED**
- ⚠️ TypeScript compilation **UNVERIFIED**
- ⚠️ Nx builds **UNVERIFIED**

**Next**: Run verification commands and report results.

---

**Ready to proceed with verification.**
