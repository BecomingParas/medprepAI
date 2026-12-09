/**
 * React Query Provider
 * 
 * Wraps the app with QueryClientProvider and configures defaults.
 */

'use client';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useState, type ReactNode } from 'react';

export function ReactQueryProvider({ children }: { children: ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            // Reasonable defaults
            staleTime: 60 * 1000, // 1 minute
            gcTime: 5 * 60 * 1000, // 5 minutes (was cacheTime)
            retry: 1,
            refetchOnWindowFocus: false,
            refetchOnMount: true,
            // Enable better error handling
            throwOnError: false,
          },
          mutations: {
            // Optimistic updates should be done per-mutation
            retry: 0,
            throwOnError: false,
          },
        },
      })
  );

  return (
    <QueryClientProvider client={queryClient}>
      {children}
      {/* DevTools removed - install @tanstack/react-query-devtools if needed */}
    </QueryClientProvider>
  );
}
