# Pagination Code for Catalog Programs

## 1. Backend - GraphQL Schema Changes

### File: `libs/contracts/src/lib/learning.graphql.ts`

**Find this line (~304):**
```typescript
catalogPrograms: [CatalogProgram!]!
adminCatalogPrograms: [CatalogProgram!]!
```

**Replace with:**
```typescript
catalogPrograms(page: Int, limit: Int, category: CatalogProgramCategory, search: String): CatalogProgramsPage!
adminCatalogPrograms(page: Int, limit: Int, category: CatalogProgramCategory, search: String): CatalogProgramsPage!
```

**Add this type definition (around line 240, with other types):**
```typescript
type CatalogProgramsPage {
  programs: [CatalogProgram!]!
  pagination: PaginationInfo!
}

type PaginationInfo {
  page: Int!
  limit: Int!
  total: Int!
  totalPages: Int!
  hasMore: Boolean!
}
```

**Update the query export at the bottom (~481):**

**Find:**
```typescript
export const CATALOG_PROGRAMS_QUERY = gql`
  query CatalogPrograms {
    catalogPrograms {
      id
      name
      slug
      description
      category
      image
      position
      isPublished
    }
  }
`;
```

**Replace with:**
```typescript
export const CATALOG_PROGRAMS_QUERY = gql`
  query CatalogPrograms($page: Int, $limit: Int, $category: CatalogProgramCategory, $search: String) {
    catalogPrograms(page: $page, limit: $limit, category: $category, search: $search) {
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

export const ADMIN_CATALOG_PROGRAMS_QUERY = gql`
  query AdminCatalogPrograms($page: Int, $limit: Int, $category: CatalogProgramCategory, $search: String) {
    adminCatalogPrograms(page: $page, limit: $limit, category: $category, search: $search) {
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

---

## 2. Backend - Resolver Changes

### File: `apps/backend/src/learning.resolvers.ts`

**Find the catalogPrograms resolver (~line with `catalogPrograms: async`):**

**Replace:**
```typescript
catalogPrograms: async (
  _parent: unknown,
  _args: Record<string, never>,
  { prisma }: LearningContext,
) =>
  prisma.catalogProgram.findMany({
    where: { isPublished: true },
    orderBy: [{ position: 'asc' }, { name: 'asc' }],
  }),
```

**With:**
```typescript
catalogPrograms: async (
  _parent: unknown,
  args: {
    page?: number;
    limit?: number;
    category?: string;
    search?: string;
  },
  { prisma }: LearningContext,
) => {
  const page = args.page || 1;
  const limit = args.limit || 10;
  const skip = (page - 1) * limit;

  const where: any = { isPublished: true };

  if (args.category) {
    where.category = args.category;
  }

  if (args.search) {
    where.OR = [
      { name: { contains: args.search, mode: 'insensitive' } },
      { description: { contains: args.search, mode: 'insensitive' } },
    ];
  }

  const [programs, total] = await Promise.all([
    prisma.catalogProgram.findMany({
      where,
      skip,
      take: limit,
      orderBy: [{ position: 'asc' }, { name: 'asc' }],
    }),
    prisma.catalogProgram.count({ where }),
  ]);

  const totalPages = Math.ceil(total / limit);

  return {
    programs,
    pagination: {
      page,
      limit,
      total,
      totalPages,
      hasMore: page < totalPages,
    },
  };
},
```

**Find the adminCatalogPrograms resolver:**

**Replace:**
```typescript
adminCatalogPrograms: async (
  _parent: unknown,
  _args: Record<string, never>,
  { prisma, user }: LearningContext,
) => {
  requireAdmin(user);
  return prisma.catalogProgram.findMany({
    orderBy: [{ position: 'asc' }, { name: 'asc' }],
  });
},
```

**With:**
```typescript
adminCatalogPrograms: async (
  _parent: unknown,
  args: {
    page?: number;
    limit?: number;
    category?: string;
    search?: string;
  },
  { prisma, user }: LearningContext,
) => {
  requireAdmin(user);

  const page = args.page || 1;
  const limit = args.limit || 10;
  const skip = (page - 1) * limit;

  const where: any = {};

  if (args.category) {
    where.category = args.category;
  }

  if (args.search) {
    where.OR = [
      { name: { contains: args.search, mode: 'insensitive' } },
      { description: { contains: args.search, mode: 'insensitive' } },
    ];
  }

  const [programs, total] = await Promise.all([
    prisma.catalogProgram.findMany({
      where,
      skip,
      take: limit,
      orderBy: [{ position: 'asc' }, { name: 'asc' }],
    }),
    prisma.catalogProgram.count({ where }),
  ]);

  const totalPages = Math.ceil(total / limit);

  return {
    programs,
    pagination: {
      page,
      limit,
      total,
      totalPages,
      hasMore: page < totalPages,
    },
  };
},
```

---

## 3. Frontend - Update Types & Query Hook

### File: `apps/frontend/src/lib/catalog.ts`

**Add pagination types:**
```typescript
export type PaginationInfo = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasMore: boolean;
};

export type CatalogProgramsPage = {
  programs: CatalogProgram[];
  pagination: PaginationInfo;
};
```

**Update the query options:**

**Replace:**
```typescript
export const catalogProgramsOptions = () =>
  queryOptions({
    queryKey: ['catalog-programs'],
    queryFn: async () => {
      const result = await graphqlRequest<{
        catalogPrograms: CatalogProgram[];
      }>(CATALOG_PROGRAMS_QUERY);
      return result.catalogPrograms;
    },
    staleTime: 30_000,
  });
```

**With:**
```typescript
export const catalogProgramsOptions = (params?: {
  page?: number;
  limit?: number;
  category?: string;
  search?: string;
}) =>
  queryOptions({
    queryKey: ['catalog-programs', params],
    queryFn: async () => {
      const result = await graphqlRequest<{
        catalogPrograms: CatalogProgramsPage;
      }>(CATALOG_PROGRAMS_QUERY, params);
      return result.catalogPrograms;
    },
    staleTime: 30_000,
  });
```

**Update admin query:**

**Replace:**
```typescript
export const adminCatalogProgramsOptions = () =>
  queryOptions({
    queryKey: ['admin', 'catalog-programs'],
    queryFn: async () => {
      const result = await graphqlRequest<{
        adminCatalogPrograms: CatalogProgram[];
      }>(ADMIN_CATALOG_PROGRAMS_QUERY);
      return result.adminCatalogPrograms;
    },
    staleTime: 10_000,
  });
```

**With:**
```typescript
export const adminCatalogProgramsOptions = (params?: {
  page?: number;
  limit?: number;
  category?: string;
  search?: string;
}) =>
  queryOptions({
    queryKey: ['admin', 'catalog-programs', params],
    queryFn: async () => {
      const result = await graphqlRequest<{
        adminCatalogPrograms: CatalogProgramsPage;
      }>(ADMIN_CATALOG_PROGRAMS_QUERY, params);
      return result.adminCatalogPrograms;
    },
    staleTime: 10_000,
  });
```

---

## 4. Frontend - Update Dashboard Component

### File: `apps/frontend/src/features/pages/dashboard-course-catalog.tsx`

**Replace the entire component with this:**

```typescript
'use client';

import { useQuery } from '@tanstack/react-query';
import { Atom, BookOpen, ChevronLeft, ChevronRight, Search, Stethoscope } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  catalogProgramsOptions,
  type CatalogProgramCategory,
} from '@/lib/catalog';

const categoryLabels: Record<CatalogProgramCategory, string> = {
  MEDICAL: 'Medical',
  PARAMEDICAL: 'Paramedical',
  APPLIED_SCIENCE_TECHNOLOGY: 'Applied Science & Technology',
};

const categoryIcons: Record<CatalogProgramCategory, typeof Stethoscope> = {
  MEDICAL: Stethoscope,
  PARAMEDICAL: BookOpen,
  APPLIED_SCIENCE_TECHNOLOGY: Atom,
};

const categories: Array<'ALL' | CatalogProgramCategory> = [
  'ALL',
  'MEDICAL',
  'PARAMEDICAL',
  'APPLIED_SCIENCE_TECHNOLOGY',
];

export default function DashboardCourseCatalog() {
  const [category, setCategory] = useState<(typeof categories)[number]>('ALL');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const limit = 9; // 3x3 grid

  const programsQuery = useQuery(
    catalogProgramsOptions({
      page,
      limit,
      category: category === 'ALL' ? undefined : category,
      search: search.trim() || undefined,
    })
  );

  const programs = programsQuery.data?.programs ?? [];
  const pagination = programsQuery.data?.pagination;

  // Reset to page 1 when filters change
  const handleCategoryChange = (newCategory: typeof category) => {
    setCategory(newCategory);
    setPage(1);
  };

  const handleSearchChange = (value: string) => {
    setSearch(value);
    setPage(1);
  };

  return (
    <div className="mx-auto w-full max-w-6xl px-5 py-8 md:px-8">
      <header className="mb-8">
        <p className="text-xs font-semibold uppercase tracking-widest text-primary">
          Learning workspace
        </p>
        <h1 className="mt-2 font-display text-3xl font-extrabold">
          Course catalog
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
          Browse entrance programs and find the pathway that fits your goals.
        </p>
      </header>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2" aria-label="Filter by category">
          {categories.map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => handleCategoryChange(value)}
              aria-pressed={category === value}
              className={`min-h-10 rounded-full border px-4 text-sm font-medium transition-colors ${
                category === value
                  ? 'border-primary bg-primary text-primary-foreground'
                  : 'bg-card text-muted-foreground hover:bg-muted'
              }`}
            >
              {value === 'ALL' ? 'All programs' : categoryLabels[value]}
            </button>
          ))}
        </div>
        <label className="relative block w-full sm:max-w-xs">
          <Search
            aria-hidden="true"
            className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            value={search}
            onChange={(event) => handleSearchChange(event.target.value)}
            placeholder="Search programs"
            className="pl-9"
            aria-label="Search programs"
          />
        </label>
      </div>

      {/* Pagination Info */}
      {pagination && (
        <div className="mt-6 flex items-center justify-between text-sm text-muted-foreground">
          <p>
            Showing <span className="font-semibold text-foreground">{programs.length}</span> of{' '}
            <span className="font-semibold text-foreground">{pagination.total}</span> programs
          </p>
          <p>
            Page <span className="font-semibold text-foreground">{pagination.page}</span> of{' '}
            <span className="font-semibold text-foreground">{pagination.totalPages}</span>
          </p>
        </div>
      )}

      {programsQuery.isPending && (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {[...Array(limit)].map((_, i) => (
            <div key={i} className="h-72 animate-pulse rounded-xl border bg-muted" />
          ))}
        </div>
      )}

      {programsQuery.isError && (
        <p role="alert" className="mt-8 text-sm text-destructive">
          Could not load the course catalog: {programsQuery.error.message}
        </p>
      )}

      {programsQuery.isSuccess && programs.length === 0 && (
        <div className="mt-8 rounded-xl border border-dashed bg-card p-10 text-center">
          <BookOpen
            aria-hidden="true"
            className="mx-auto size-8 text-muted-foreground"
          />
          <p className="mt-3 text-sm font-semibold">No programs found</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Try a different search or category.
          </p>
        </div>
      )}

      {programsQuery.isSuccess && programs.length > 0 && (
        <>
          <ul className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {programs.map((program) => {
              const Icon = categoryIcons[program.category];
              return (
                <li
                  key={program.id}
                  className="overflow-hidden rounded-xl border bg-card"
                >
                  <div className="relative h-44 overflow-hidden bg-muted">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={program.image}
                      alt=""
                      loading="lazy"
                      className="size-full object-cover"
                    />
                  </div>
                  <div className="p-5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
                          <Icon aria-hidden="true" className="size-5" />
                        </span>
                        <h2 className="font-display text-lg font-bold">
                          {program.name}
                        </h2>
                      </div>
                      <Badge variant="secondary">
                        {categoryLabels[program.category]}
                      </Badge>
                    </div>
                    <p className="mt-3 text-sm leading-6 text-muted-foreground">
                      {program.description}
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>

          {/* Pagination Controls */}
          {pagination && pagination.totalPages > 1 && (
            <div className="mt-8 flex items-center justify-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage(page - 1)}
                disabled={page === 1 || programsQuery.isPending}
              >
                <ChevronLeft className="size-4" />
                Previous
              </Button>

              <div className="flex items-center gap-1">
                {[...Array(pagination.totalPages)].map((_, i) => {
                  const pageNum = i + 1;
                  // Show first, last, current, and pages around current
                  const showPage =
                    pageNum === 1 ||
                    pageNum === pagination.totalPages ||
                    Math.abs(pageNum - page) <= 1;

                  if (!showPage && pageNum === 2) {
                    return <span key={pageNum} className="px-2">...</span>;
                  }
                  if (!showPage && pageNum === pagination.totalPages - 1) {
                    return <span key={pageNum} className="px-2">...</span>;
                  }
                  if (!showPage) return null;

                  return (
                    <Button
                      key={pageNum}
                      variant={pageNum === page ? 'default' : 'ghost'}
                      size="sm"
                      onClick={() => setPage(pageNum)}
                      disabled={programsQuery.isPending}
                      className="min-w-10"
                    >
                      {pageNum}
                    </Button>
                  );
                })}
              </div>

              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage(page + 1)}
                disabled={!pagination.hasMore || programsQuery.isPending}
              >
                Next
                <ChevronRight className="size-4" />
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
```

---

## 5. Test the Changes

After making all these changes:

1. **Restart backend**: 
   ```bash
   # Kill current backend and restart
   npx nx serve backend
   ```

2. **Test GraphQL query**:
   ```bash
   curl -X POST http://localhost:3333/graphql \
     -H "Content-Type: application/json" \
     -d '{"query":"query { catalogPrograms(page: 1, limit: 6) { programs { name } pagination { page total totalPages hasMore } } }"}'
   ```

3. **Refresh frontend** (Ctrl + Shift + R)

## Expected Behavior

- Shows 9 programs per page (3x3 grid)
- Pagination controls at the bottom
- Shows "Page X of Y" info
- Previous/Next buttons
- Page number buttons with ellipsis for many pages
- Resets to page 1 when changing filters or search
- Loading skeletons while fetching
- Smooth pagination without full page reload

## Summary

**Backend changes:**
- GraphQL schema: Added pagination parameters and return type
- Resolvers: Added pagination logic with skip/take

**Frontend changes:**
- Types: Added PaginationInfo and CatalogProgramsPage types
- Query hook: Added parameters support and updated return type
- Component: Added pagination state and UI controls

**All code is ready to copy and paste!** 🚀
