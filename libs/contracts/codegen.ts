import type { CodegenConfig } from '@graphql-codegen/cli';

/**
 * GraphQL Code Generator Configuration
 * 
 * Generates TypeScript types and React Query hooks from GraphQL schema and operations.
 * 
 * Run: yarn codegen (or npm run codegen from libs/contracts)
 * Watch: yarn codegen:watch
 */
const config: CodegenConfig = {
  // Fail on warnings to ensure clean generation
  failOnError: true,
  
  // Don't overwrite manual changes (set to false for generated files)
  overwrite: true,

  // Schema source (from TypeDefs strings)
  schema: './src/lib/**/*.graphql.ts',

  // Where to find GraphQL operations (queries, mutations)
  documents: [
    './src/lib/**/*.graphql.ts',
    '../../apps/frontend/src/**/*.graphql.ts',
    '../../apps/frontend/src/**/*.tsx',
  ],

  // Generate separate files per feature
  generates: {
    // Base types from schema
    './src/generated/graphql-types.ts': {
      plugins: [
        'typescript',
      ],
      config: {
        // Use strict scalars
        scalars: {
          ID: 'string',
          DateTime: 'string',
        },
        // Avoid optional properties for required fields
        avoidOptionals: {
          field: true,
          inputValue: false,
          object: false,
        },
        // Add useful metadata
        skipTypename: false,
        enumsAsTypes: true,
        // Readable output
        declarationKind: 'interface',
      },
    },

    // Operation types (queries & mutations)
    './src/generated/graphql-operations.ts': {
      plugins: [
        'typescript',
        'typescript-operations',
      ],
      config: {
        scalars: {
          ID: 'string',
          DateTime: 'string',
        },
        avoidOptionals: {
          field: true,
          inputValue: false,
          object: false,
        },
        skipTypename: false,
        enumsAsTypes: true,
        declarationKind: 'interface',
        // Prefix to avoid naming conflicts
        operationResultSuffix: 'Result',
        // Add document node for each operation
        documentMode: 'string',
      },
    },

    // React Query hooks for frontend
    './src/generated/react-query-hooks.ts': {
      plugins: [
        'typescript',
        'typescript-operations',
        'typescript-react-query',
      ],
      config: {
        scalars: {
          ID: 'string',
          DateTime: 'string',
        },
        // React Query specific settings
        fetcher: {
          // Custom fetcher function from frontend
          func: '../../apps/frontend/src/lib/graphql/fetcher#graphqlFetcher',
          isReactHook: false,
        },
        // Expose fetcher for manual usage
        exposeQueryKeys: true,
        exposeFetcher: true,
        exposeMutationKeys: true,
        // Generate TypeScript types
        addInfiniteQuery: false,
        // Hook naming
        reactQueryVersion: 5,
      },
    },
  },

  // Hooks to run after generation
  hooks: {
    afterAllFileWrite: ['prettier --write'],
  },
};

export default config;
