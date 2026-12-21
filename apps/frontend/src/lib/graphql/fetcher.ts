import { print, type DocumentNode } from 'graphql';

/**
 * GraphQL Fetcher for Frontend
 * 
 * Frontend-specific GraphQL client with:
 * - Browser fetch API
 * - Next.js environment variables
 * - Cookie-based authentication
 * - Client-side error handling
 */

export interface GraphQLError {
  message: string;
  locations?: Array<{ line: number; column: number }>;
  path?: Array<string | number>;
  extensions?: {
    code?: string;
    statusCode?: number;
    [key: string]: unknown;
  };
}

export interface GraphQLResponse<T> {
  data?: T;
  errors?: GraphQLError[];
}

export class GraphQLClientError extends Error {
  public readonly errors: GraphQLError[];
  public readonly statusCode?: number;

  constructor(errors: GraphQLError[], statusCode?: number) {
    const message = errors.map((e) => e.message).join('\n');
    super(message);
    this.name = 'GraphQLClientError';
    this.errors = errors;
    this.statusCode = statusCode;
  }
}

/**
 * GraphQL fetcher for use with React Query and Codegen
 * 
 * @param query GraphQL query or mutation string
 * @param variables Optional variables for the operation
 * @returns Promise with typed response data
 */
export async function graphqlFetcher<
  TData = unknown,
  TVariables extends Record<string, unknown> = Record<string, unknown>
>(
  query: string | DocumentNode,
  variables?: TVariables
): Promise<TData> {
  const endpoint = process.env.NEXT_PUBLIC_GRAPHQL_URL || 'http://localhost:3333/graphql';

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    credentials: 'include', // Send cookies for Better Auth
    body: JSON.stringify({
      query: typeof query === 'string' ? query : print(query),
      ...(variables && { variables }),
    }),
  });

  const responseBody = await response.text();
  let json: GraphQLResponse<TData>;

  try {
    json = JSON.parse(responseBody) as GraphQLResponse<TData>;
  } catch {
    if (!response.ok) {
      const detail = responseBody.trim();
      throw new Error(
        `GraphQL HTTP Error: ${response.status} ${response.statusText}${detail ? `: ${detail}` : ''}`,
      );
    }

    throw new Error('GraphQL response was not valid JSON.');
  }

  if (!response.ok && !json.errors?.length) {
    throw new Error(
      `GraphQL HTTP Error: ${response.status} ${response.statusText}`,
    );
  }

  if (json.errors && json.errors.length > 0) {
    throw new GraphQLClientError(json.errors, response.status);
  }

  if (!json.data) {
    throw new Error('GraphQL response missing data field');
  }

  return json.data;
}
