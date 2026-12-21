# GraphQL Codegen Complete Setup Guide

## What is Codegen?

**GraphQL Code Generator automatically creates TypeScript types from your GraphQL schema and operations.**

Instead of manually maintaining types, Codegen:
- ✅ Generates types from your backend GraphQL schema
- ✅ Creates typed query/mutation hooks
- ✅ Validates your operations against the schema
- ✅ Updates types when schema changes

---

## Current Status ✅

You **already have** GraphQL Codegen installed in `libs/contracts`:

```json
{
  "devDependencies": {
    "@graphql-codegen/cli": "^5.0.4",
    "@graphql-codegen/typescript": "^4.1.2",
    "@graphql-codegen/typescript-operations": "^4.4.2",
    "@graphql-codegen/typescript-react-query": "^8.0.0"
  },
  "scripts": {
    "codegen": "graphql-codegen --config codegen.ts",
    "codegen:watch": "graphql-codegen --config codegen.ts --watch"
  }
}
```

**Configuration file**: `libs/contracts/codegen.ts` ✅

---

## Step-by-Step Setup

### Step 1: Start Your Backend

Codegen needs your backend running to introspect the GraphQL schema.

```bash
# Terminal 1 - Start backend
cd c:/Users/paras/OneDrive/Desktop/project/medprepAI
npx nx serve backend
```

**Wait until you see:**
```
GraphQL API ready at http://localhost:3333/graphql
```

### Step 2: Verify Backend is Running

```bash
# Terminal 2 - Test GraphQL endpoint
curl -X POST http://localhost:3333/graphql \
  -H "Content-Type: application/json" \
  -d '{"query":"{ __schema { types { name } } }"}'
```

**Expected**: JSON response with schema types

### Step 3: Run Codegen

```bash
# Terminal 2 - Generate types
cd libs/contracts
yarn codegen
```

**What happens:**
1. Codegen connects to `http://localhost:3333/graphql`
2. Introspects your GraphQL schema
3. Finds all GraphQL operations in your code
4. Generates TypeScript types

**Expected output:**
```
✔ Parse Configuration
✔ Generate outputs
  ✔ Generate to ./src/generated/graphql-types.ts
  ✔ Generate to ./src/generated/graphql-operations.ts
  ✔ Generate to ./src/generated/react-query-hooks.ts
```

### Step 4: Check Generated Files

```bash
ls libs/contracts/src/generated/
```

**You should see:**
- `graphql-types.ts` - Base types from schema
- `graphql-operations.ts` - Query/mutation types
- `react-query-hooks.ts` - TanStack Query hooks

---

## What Gets Generated?

### Example: Before Codegen

**Your query** (in `libs/contracts/src/lib/learning.graphql.ts`):
```typescript
export const LEARNING_DATA_QUERY = gql`
  query LearningData {
    learningData {
      questions { id subject }
      isAdmin
    }
  }
`;
```

**Manual types** (you have to maintain):
```typescript
type LearningData = {
  questions: Array<{ id: string; subject: string }>;
  isAdmin: boolean;
};
```

### Example: After Codegen

**Generated types** (in `libs/contracts/src/generated/graphql-operations.ts`):
```typescript
export interface LearningDataQuery {
  learningData: {
    __typename?: 'LearningData';
    questions: Array<{
      __typename?: 'LearningQuestion';
      id: string;
      subject: string;
    }>;
    isAdmin: boolean;
  };
}

export interface LearningDataQueryVariables {}
```

**Generated hook** (in `libs/contracts/src/generated/react-query-hooks.ts`):
```typescript
export const useLearningDataQuery = <
  TData = LearningDataQuery,
  TError = unknown
>(
  variables?: LearningDataQueryVariables,
  options?: UseQueryOptions<LearningDataQuery, TError, TData>
) => {
  return useQuery<LearningDataQuery, TError, TData>(
    variables === undefined
      ? ['LearningData']
      : ['LearningData', variables],
    useLearningDataQuery.fetcher(variables),
    options
  );
};
```

---

## How to Use Generated Code

### Option 1: Use Generated Hooks (Recommended)

```typescript
// Before: Manual implementation
import { LEARNING_DATA_QUERY } from '@sass-project/contracts';
import { useQuery } from '@tanstack/react-query';
import { graphqlRequest } from '@/lib/graphql-client';

const { data } = useQuery({
  queryKey: ['learning-data'],
  queryFn: () => graphqlRequest(LEARNING_DATA_QUERY),
});
```

```typescript
// After: Generated typed hook
import { useLearningDataQuery } from '@sass-project/contracts/generated/react-query-hooks';

const { data } = useLearningDataQuery();
// ✅ data is fully typed!
// ✅ Autocomplete works!
// ✅ Type errors if schema changes!
```

### Option 2: Use Generated Types Only

```typescript
import { LearningDataQuery } from '@sass-project/contracts/generated/graphql-operations';
import { useQuery } from '@tanstack/react-query';

const { data } = useQuery<LearningDataQuery>({
  queryKey: ['learning-data'],
  queryFn: () => graphqlRequest(LEARNING_DATA_QUERY),
});
```

---

## Workflow After Setup

### 1. Daily Development

```bash
# Terminal 1 - Backend running
npx nx serve backend

# Terminal 2 - Codegen watch mode
cd libs/contracts
yarn codegen:watch
```

**Watch mode:**
- Automatically regenerates types when you save `.graphql.ts` files
- Catches invalid operations immediately
- No manual type updates needed

### 2. When Backend Schema Changes

**Example**: Backend adds new field `dailyStreak: Int!` to `LearningData`

**Without codegen:**
```typescript
// ❌ Your types are outdated
// ❌ You manually update types
// ❌ Easy to miss fields
// ❌ Runtime errors
```

**With codegen:**
```bash
yarn codegen
```

```typescript
// ✅ Types automatically updated
// ✅ TypeScript shows compilation errors where you need to handle new field
// ✅ Caught at build time, not runtime
```

### 3. Adding New Operations

**Step 1**: Write GraphQL operation
```typescript
// libs/contracts/src/lib/catalog.graphql.ts
export const CATALOG_PROGRAMS_QUERY = gql`
  query CatalogPrograms($page: Int, $limit: Int) {
    catalogPrograms(page: $page, limit: $limit) {
      programs { id name slug }
      pagination { total }
    }
  }
`;
```

**Step 2**: Run codegen
```bash
yarn codegen
```

**Step 3**: Use generated hook
```typescript
import { useCatalogProgramsQuery } from '@sass-project/contracts/generated/react-query-hooks';

const { data } = useCatalogProgramsQuery({
  page: 1,
  limit: 10,
});
// ✅ Fully typed with autocomplete!
```

---

## Troubleshooting

### Error: "Cannot connect to http://localhost:3333/graphql"

**Solution**: Backend is not running
```bash
# Start backend first
npx nx serve backend
```

### Error: "Unknown type: DateTime"

**Solution**: I already added `base.schema.graphql` with scalar definitions.
```bash
# Should work now - try again
yarn codegen
```

### Error: "No operations found"

**Solution**: Make sure you have GraphQL operations defined
```bash
# Check these files have queries/mutations
ls libs/contracts/src/lib/*.graphql.ts
```

### Generated files not updating

**Solution**: Delete generated folder and regenerate
```bash
rm -rf libs/contracts/src/generated
yarn codegen
```

---

## Configuration Explained

**File**: `libs/contracts/codegen.ts`

```typescript
const config: CodegenConfig = {
  // 1. Where to get schema from
  schema: 'http://localhost:3333/graphql', // ✅ Uses running backend

  // 2. Where to find operations
  documents: [
    './src/lib/**/*.graphql.ts',           // Contract library operations
    '../../apps/frontend/src/**/*.tsx',    // Frontend component operations
  ],

  // 3. What to generate
  generates: {
    // Base types from schema
    './src/generated/graphql-types.ts': {
      plugins: ['typescript'],
    },

    // Operation-specific types
    './src/generated/graphql-operations.ts': {
      plugins: ['typescript', 'typescript-operations'],
    },

    // React Query hooks
    './src/generated/react-query-hooks.ts': {
      plugins: ['typescript', 'typescript-operations', 'typescript-react-query'],
      config: {
        fetcher: '../../apps/frontend/src/lib/graphql/fetcher#graphqlFetcher',
      },
    },
  },
};
```

**Key points:**
- `schema`: Backend endpoint (needs to be running)
- `documents`: Where operations are defined
- `generates`: What files to create

---

## Benefits Summary

| Without Codegen | With Codegen |
|----------------|--------------|
| ❌ Manual type maintenance | ✅ Auto-generated types |
| ❌ Types go out of sync | ✅ Always in sync |
| ❌ Runtime errors | ✅ Compile-time errors |
| ❌ No validation | ✅ Operation validation |
| ❌ Refactoring is scary | ✅ Refactoring is safe |
| ❌ Manual hooks | ✅ Generated typed hooks |

---

## Quick Start Checklist

- [ ] **Terminal 1**: Start backend (`npx nx serve backend`)
- [ ] **Terminal 2**: Go to contracts (`cd libs/contracts`)
- [ ] **Terminal 2**: Run codegen (`yarn codegen`)
- [ ] **Check**: Generated files exist in `libs/contracts/src/generated/`
- [ ] **Update imports**: Use generated hooks in components
- [ ] **Watch mode**: Run `yarn codegen:watch` during development

---

## Next Steps

After codegen works:

### 1. Update Component to Use Generated Hook

**Before** (manual):
```typescript
// apps/frontend/src/lib/catalog.ts
export const catalogProgramsOptions = () =>
  queryOptions({
    queryKey: ['catalog-programs'],
    queryFn: async () => {
      const result = await graphqlRequest<{
        catalogPrograms: CatalogProgram[]; // ⚠️ Manual type
      }>(CATALOG_PROGRAMS_QUERY);
      return result.catalogPrograms;
    },
  });
```

**After** (generated):
```typescript
// apps/frontend/src/features/catalog/hooks/useCatalogPrograms.ts
import { useCatalogProgramsQuery } from '@sass-project/contracts/generated/react-query-hooks';

export function useCatalogPrograms(params?: {
  page?: number;
  limit?: number;
}) {
  return useCatalogProgramsQuery(params, {
    staleTime: 30_000,
  });
}
```

### 2. Add Pagination to GraphQL Operations

Update your operations to include pagination parameters:

```typescript
// libs/contracts/src/lib/learning.graphql.ts
export const CATALOG_PROGRAMS_QUERY = gql`
  query CatalogPrograms(
    $page: Int
    $limit: Int
    $category: CatalogProgramCategory
    $search: String
  ) {
    catalogPrograms(
      page: $page
      limit: $limit
      category: $category
      search: $search
    ) {
      programs {
        id
        name
        slug
        description
        category
        image
      }
      pagination {
        page
        limit
        total
        totalPages
        hasMore
      }
    }
  }
`;
```

Then run `yarn codegen` and you'll automatically get:
```typescript
useCatalogProgramsQuery({
  page: 1,
  limit: 10,
  category: 'MEDICAL',
  search: 'mbbs',
});
```

### 3. Enable Watch Mode for Development

```bash
# Terminal 2 - Always running during dev
cd libs/contracts
yarn codegen:watch
```

**Benefits:**
- Auto-regenerates on file save
- Instant feedback on invalid operations
- No manual codegen runs needed

---

## Full Example: Pagination Implementation

### Step 1: Update Backend Resolver (Already Done ✅)

Your backend already supports pagination via GraphQL arguments.

### Step 2: Update GraphQL Operation

```typescript
// libs/contracts/src/lib/learning.graphql.ts
export const CATALOG_PROGRAMS_QUERY = gql`
  query CatalogPrograms($page: Int, $limit: Int) {
    catalogPrograms(page: $page, limit: $limit) {
      programs {
        id
        name
        slug
        description
        category
        image
        position
        isPublished
      }
      pagination {
        page
        limit
        total
        totalPages
        hasMore
      }
    }
  }
`;
```

### Step 3: Run Codegen

```bash
cd libs/contracts
yarn codegen
```

### Step 4: Use Generated Hook

```typescript
// apps/frontend/src/features/catalog/hooks/useCatalogPrograms.ts
import { useCatalogProgramsQuery } from '@sass-project/contracts/generated/react-query-hooks';

export function useCatalogPrograms(page: number = 1, limit: number = 9) {
  return useCatalogProgramsQuery(
    { page, limit },
    {
      queryKey: ['catalog-programs', page, limit],
      staleTime: 30_000,
    }
  );
}
```

### Step 5: Use in Component

```typescript
// apps/frontend/src/features/pages/dashboard-course-catalog.tsx
import { useCatalogPrograms } from '@/features/catalog/hooks/useCatalogPrograms';

export default function DashboardCourseCatalog() {
  const [page, setPage] = useState(1);
  const { data, isLoading } = useCatalogPrograms(page, 9);

  const programs = data?.catalogPrograms.programs ?? [];
  const pagination = data?.catalogPrograms.pagination;

  return (
    <div>
      {/* Programs grid */}
      {programs.map(program => (
        <ProgramCard key={program.id} program={program} />
      ))}

      {/* Pagination */}
      {pagination && (
        <div>
          <button
            onClick={() => setPage(p => p - 1)}
            disabled={page === 1}
          >
            Previous
          </button>
          <span>Page {pagination.page} of {pagination.totalPages}</span>
          <button
            onClick={() => setPage(p => p + 1)}
            disabled={!pagination.hasMore}
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
```

**Result:**
- ✅ Fully typed
- ✅ Autocomplete works
- ✅ Pagination data available
- ✅ No manual types needed

---

## Common Questions

### Q: Do I need to restart backend when I change schema?
**A**: Yes, restart backend, then run `yarn codegen` again.

### Q: Can I use codegen with Apollo Client?
**A**: Yes! Change plugin to `@graphql-codegen/typescript-react-apollo`.

### Q: What if I want to keep using my current fetcher?
**A**: Use generated types only, not hooks:
```typescript
import { CatalogProgramsQuery } from '@sass-project/contracts/generated/graphql-operations';
const data = await graphqlRequest<CatalogProgramsQuery>(CATALOG_PROGRAMS_QUERY);
```

### Q: Does codegen work in CI/CD?
**A**: Yes! Add to your build process:
```yaml
- name: Generate GraphQL Types
  run: |
    npx nx serve backend &
    sleep 10
    cd libs/contracts && yarn codegen
```

### Q: Can I customize generated code?
**A**: Yes! Configure plugins in `codegen.ts`. See [documentation](https://the-guild.dev/graphql/codegen/docs/config-reference/codegen-config).

---

## Summary

1. ✅ **You already have codegen configured**
2. ✅ **Start backend** (`npx nx serve backend`)
3. ✅ **Run codegen** (`cd libs/contracts && yarn codegen`)
4. ✅ **Use generated hooks** in your components
5. ✅ **Enable watch mode** during development

**The result:** Type-safe GraphQL with zero manual type maintenance! 🚀

---

## Need Help?

If you get stuck:
1. Make sure backend is running on port 3333
2. Check `libs/contracts/src/generated/` exists after running codegen
3. Verify GraphQL operations are defined in `.graphql.ts` files
4. Run `yarn codegen` after every schema change

**Ready to start?** Run these commands now:

```bash
# Terminal 1
npx nx serve backend

# Terminal 2 (after backend is ready)
cd libs/contracts
yarn codegen
```
