# @sass-project/contracts

GraphQL contracts library containing schema definitions, operations, and auto-generated TypeScript types for the MedPrep AI application.

## 📁 Structure

```
libs/contracts/
├── src/
│   ├── lib/
│   │   ├── learning.graphql.ts    # Learning schema & operations
│   │   ├── todo.graphql.ts        # Todo schema & operations
│   │   └── contracts.ts           # Shared types
│   ├── generated/                 # Auto-generated (do not edit manually)
│   │   ├── graphql-types.ts       # Schema types
│   │   ├── graphql-operations.ts  # Operation types
│   │   └── react-query-hooks.ts   # React Query hooks
│   └── index.ts
├── codegen.ts                     # GraphQL Codegen config
└── package.json
```

## 🚀 Quick Start

### 1. Install Dependencies

From the workspace root:

```bash
npm install
# or
yarn install
```

### 2. Run Code Generation

From `libs/contracts`:

```bash
# Generate once
yarn codegen

# Watch mode (regenerate on file changes)
yarn codegen:watch
```

### 3. Import in Frontend

```typescript
import {
  useTodosQuery,
  useCreateTodoMutation,
  useLearningDataQuery,
} from '@sass-project/contracts/generated/react-query-hooks';
```

## 📝 How It Works

### GraphQL Schema Definition

Schema is defined using template literals in TypeScript files:

```typescript
// libs/contracts/src/lib/example.graphql.ts
export const exampleTypeDefs = `#graphql
  type User {
    id: ID!
    name: String!
    email: String!
  }

  type Query {
    currentUser: User
  }
`;
```

### Operations (Queries & Mutations)

Export operations as named constants:

```typescript
export const CURRENT_USER_QUERY = `query CurrentUser {
  currentUser {
    id
    name
    email
  }
}`;

export const UPDATE_PROFILE_MUTATION = `mutation UpdateProfile($name: String!) {
  updateProfile(name: $name) {
    id
    name
  }
}`;
```

### Code Generation

`graphql-codegen` reads:
- **Schema**: From `*.graphql.ts` files
- **Operations**: From schema files and frontend `*.tsx` files
- **Generates**:
  - TypeScript types for schema
  - Type-safe operation signatures
  - React Query hooks

### Generated Hooks

After running `yarn codegen`, you get:

```typescript
// Query hook
const { data, isLoading, error } = useTodosQuery();

// Mutation hook
const createTodo = useCreateTodoMutation({
  onSuccess: () => {
    queryClient.invalidateQueries(['Todos']);
  },
});

await createTodo.mutateAsync({ title: 'New Todo' });
```

## 🔧 Usage in Frontend

### 1. Setup React Query Provider

In your root layout or `_app.tsx`:

```typescript
// apps/frontend/src/app/layout.tsx
import { ReactQueryProvider } from '@/lib/react-query-provider';

export default function RootLayout({ children }) {
  return (
    <html>
      <body>
        <ReactQueryProvider>
          {children}
        </ReactQueryProvider>
      </body>
    </html>
  );
}
```

### 2. Use Generated Hooks in Components

```typescript
'use client';

import { useTodosQuery, useCreateTodoMutation } from '@sass-project/contracts/generated/react-query-hooks';

export function TodoList() {
  const { data, isLoading } = useTodosQuery();
  
  const createTodo = useCreateTodoMutation({
    onSuccess: () => {
      // Refetch todos after creation
      queryClient.invalidateQueries(['Todos']);
    },
  });

  if (isLoading) return <div>Loading...</div>;

  return (
    <div>
      {data?.todos.map((todo) => (
        <div key={todo.id}>{todo.title}</div>
      ))}
      <button onClick={() => createTodo.mutate({ title: 'New' })}>
        Add Todo
      </button>
    </div>
  );
}
```

### 3. Handle Errors

```typescript
const { data, error } = useTodosQuery();

if (error) {
  // error is typed as GraphQLClientError
  console.error('GraphQL Error:', error.errors);
  return <div>Error: {error.message}</div>;
}
```

### 4. Optimistic Updates

```typescript
const updateTodo = useUpdateTodoMutation({
  onMutate: async (variables) => {
    // Cancel outgoing refetches
    await queryClient.cancelQueries(['Todos']);

    // Snapshot current value
    const previous = queryClient.getQueryData(['Todos']);

    // Optimistically update
    queryClient.setQueryData(['Todos'], (old) => {
      return {
        todos: old.todos.map((t) =>
          t.id === variables.id ? { ...t, ...variables } : t
        ),
      };
    });

    return { previous };
  },
  onError: (err, variables, context) => {
    // Rollback on error
    if (context?.previous) {
      queryClient.setQueryData(['Todos'], context.previous);
    }
  },
  onSettled: () => {
    queryClient.invalidateQueries(['Todos']);
  },
});
```

## 📋 Adding New Features

### Step 1: Define GraphQL Schema

Create or edit a `*.graphql.ts` file:

```typescript
// libs/contracts/src/lib/courses.graphql.ts
export const courseTypeDefs = `#graphql
  type Course {
    id: ID!
    title: String!
    description: String!
    createdAt: String!
  }

  extend type Query {
    courses: [Course!]!
    course(id: ID!): Course
  }

  extend type Mutation {
    createCourse(title: String!, description: String!): Course!
    updateCourse(id: ID!, title: String, description: String): Course!
    deleteCourse(id: ID!): ID!
  }
`;
```

### Step 2: Define Operations

```typescript
export const COURSES_QUERY = `query Courses {
  courses {
    id
    title
    description
    createdAt
  }
}`;

export const CREATE_COURSE_MUTATION = `mutation CreateCourse($title: String!, $description: String!) {
  createCourse(title: $title, description: $description) {
    id
    title
    description
  }
}`;
```

### Step 3: Export from Index

```typescript
// libs/contracts/src/index.ts
export * from './lib/courses.graphql.ts';
```

### Step 4: Run Codegen

```bash
cd libs/contracts
yarn codegen
```

### Step 5: Use Generated Hooks

```typescript
import { useCoursesQuery, useCreateCourseMutation } from '@sass-project/contracts/generated/react-query-hooks';

function CourseList() {
  const { data } = useCoursesQuery();
  const createCourse = useCreateCourseMutation();

  return (
    <div>
      {data?.courses.map((course) => (
        <div key={course.id}>{course.title}</div>
      ))}
    </div>
  );
}
```

## 🧪 Type Safety Benefits

### Before Codegen (Manual Fetch)

```typescript
// No type safety ❌
const response = await fetch('/graphql', {
  method: 'POST',
  body: JSON.stringify({
    query: '{ todos { id title } }',
  }),
});
const data: any = await response.json(); // any type!
```

### After Codegen (Generated Hooks)

```typescript
// Full type safety ✅
const { data } = useTodosQuery();
// data is typed as: { todos: Array<{ id: string; title: string }> }

const createTodo = useCreateTodoMutation();
createTodo.mutate({ title: 'Test' }); // ✅ Correct
createTodo.mutate({ tittle: 'Test' }); // ❌ TypeScript error: typo in 'title'
```

## 🔄 Development Workflow

### Daily Workflow

1. **Backend changes schema** → Update `*.graphql.ts`
2. **Run codegen** → `yarn codegen`
3. **Frontend gets new types** → Import and use

### Watch Mode

Leave this running during development:

```bash
cd libs/contracts
yarn codegen:watch
```

Changes to GraphQL files automatically regenerate types.

## ⚙️ Configuration

### codegen.ts

Configures GraphQL Codegen:

```typescript
const config: CodegenConfig = {
  schema: './src/lib/**/*.graphql.ts',
  documents: [
    './src/lib/**/*.graphql.ts',
    '../../apps/frontend/src/**/*.tsx',
  ],
  generates: {
    './src/generated/graphql-types.ts': { ... },
    './src/generated/react-query-hooks.ts': { ... },
  },
};
```

### Custom Scalars

Define custom scalar mappings:

```typescript
config: {
  scalars: {
    ID: 'string',
    DateTime: 'string',
    JSON: 'Record<string, unknown>',
  },
}
```

## 🐛 Troubleshooting

### "Cannot find module '@sass-project/contracts/generated/react-query-hooks'"

**Solution**: Run `yarn codegen` first to generate the hooks.

### "GraphQL Error: Field 'xyz' doesn't exist"

**Solution**: 
1. Check if schema was updated on backend
2. Run `yarn codegen` to regenerate types
3. Verify operation matches schema

### Types are outdated

**Solution**: 
```bash
cd libs/contracts
rm -rf src/generated
yarn codegen
```

### Codegen fails with syntax error

**Solution**: Check GraphQL syntax in `*.graphql.ts` files. Use:
```bash
yarn codegen --verbose
```

## 📚 Resources

- [GraphQL Codegen Docs](https://the-guild.dev/graphql/codegen)
- [React Query Docs](https://tanstack.com/query/latest/docs/react/overview)
- [GraphQL Spec](https://spec.graphql.org/)

## 🎯 Best Practices

1. **Always run codegen after schema changes**
2. **Use generated hooks instead of manual fetch**
3. **Keep operations close to features** (frontend can define operations)
4. **Use fragments for reusable fields**
5. **Enable watch mode during development**
6. **Commit generated files** (helps CI/CD and team sync)
7. **Review generated types** (ensure they match expectations)

## 🔐 Security Notes

- GraphQL endpoint uses cookie-based auth (credentials: 'include')
- CORS configured in backend for allowed origins
- Rate limiting applied per IP/user
- Query depth and field count limits enforced

---

**GraphQL Endpoint**: `http://localhost:3333/graphql` (when backend is running)  
**Maintained by**: MedPrep AI Team  
**Related**: `apps/backend`, `apps/frontend`, `libs/shared`
