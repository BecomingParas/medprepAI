/**
 * Error handling utilities
 *
 * Normalizes errors from various sources (Zod, database, unknown)
 * into consistent AppError instances.
 */

import { ZodError } from 'zod';
import { AppError } from './app-error.ts';

/**
 * Check if an error is an operational error
 */
export function isOperationalError(error: unknown): boolean {
  if (error instanceof AppError) {
    return error.isOperational;
  }
  return false;
}

/**
 * Normalize any error into an AppError
 *
 * Handles:
 * - AppError (pass through)
 * - ZodError (convert to validation error)
 * - Error objects (wrap with internal error)
 * - Unknown values (create generic error)
 */
export function normalizeError(error: unknown): AppError {
  // Already an AppError
  if (error instanceof AppError) {
    return error;
  }

  // Zod validation error
  if (error instanceof ZodError) {
    const issues = error.issues.map((issue) => ({
      path: issue.path.join('.'),
      message: issue.message,
      code: issue.code,
    }));

    return AppError.validation('Validation failed', {
      issues,
    });
  }

  // Standard Error object
  if (error instanceof Error) {
    // Check for common database errors (without importing Prisma)
    if ('code' in error && typeof error.code === 'string') {
      // Prisma unique constraint violation
      if (error.code === 'P2002') {
        return AppError.conflict('Resource already exists', {
          originalError: error.name,
        });
      }
      // Prisma record not found
      if (error.code === 'P2025') {
        return AppError.notFound('Resource', {
          originalError: error.name,
        });
      }
    }

    // Generic error wrapping
    return AppError.internal(
      process.env.NODE_ENV === 'production'
        ? 'Internal server error'
        : error.message,
      error,
    );
  }

  // Unknown error type
  const message = typeof error === 'string' ? error : 'Unknown error occurred';
  return AppError.internal(message);
}

/**
 * Convert AppError to GraphQL-compatible error format
 *
 * This doesn't import from Apollo Server to keep the library
 * framework-agnostic. Use this in your GraphQL resolvers.
 *
 * @example
 * throw toGraphQLError(AppError.unauthorized());
 */
export function toGraphQLError(error: AppError): {
  message: string;
  extensions: {
    code: string;
    statusCode: number;
    metadata?: Record<string, unknown>;
  };
} {
  return {
    message: error.message,
    extensions: {
      code: error.code,
      statusCode: error.statusCode,
      ...(error.metadata && { metadata: error.metadata }),
    },
  };
}
