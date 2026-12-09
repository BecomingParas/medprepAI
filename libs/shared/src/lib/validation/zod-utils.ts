/**
 * Zod validation utilities
 *
 * Reusable helpers for type-safe parsing and validation
 */

import { z, type ZodSchema, type ZodError } from 'zod';

/**
 * Parse input and throw a typed error if validation fails
 *
 * @example
 * const createCourseSchema = z.object({
 *   title: z.string().min(1),
 *   description: z.string(),
 * });
 *
 * const input = parseOrThrow(createCourseSchema, requestBody);
 * // input is now typed as { title: string; description: string }
 */
export function parseOrThrow<T extends ZodSchema>(
  schema: T,
  data: unknown,
): z.infer<T> {
  return schema.parse(data);
}

/**
 * Safely parse input and return a result object
 *
 * @example
 * const result = safeParse(loginSchema, requestBody);
 * if (!result.success) {
 *   logger.warn({ errors: result.error.issues }, 'Validation failed');
 *   throw AppError.validation('Invalid input');
 * }
 * return result.data;
 */
export function safeParse<T extends ZodSchema>(
  schema: T,
  data: unknown,
): { success: true; data: z.infer<T> } | { success: false; error: ZodError } {
  return schema.safeParse(data);
}

/**
 * Create a discriminated union schema helper
 *
 * @example
 * const eventSchema = discriminatedUnion('type', [
 *   z.object({ type: z.literal('created'), id: z.string() }),
 *   z.object({ type: z.literal('updated'), id: z.string(), changes: z.record(z.unknown()) }),
 *   z.object({ type: z.literal('deleted'), id: z.string() }),
 * ]);
 */
export const discriminatedUnion = z.discriminatedUnion;
/**
 * Parse environment variable as a specific type
 *
 * @example
 * const port = parseEnv('PORT', z.coerce.number().int().positive(), 3000);
 * const dbUrl = parseEnv('DATABASE_URL', z.string().url());
 */
export function parseEnv<T extends ZodSchema>(
  key: string,
  schema: T,
  defaultValue?: z.infer<T>,
): z.infer<T> {
  const value = process.env[key];

  if (value === undefined) {
    if (defaultValue !== undefined) {
      return defaultValue;
    }
    throw new Error(`Missing required environment variable: ${key}`);
  }

  try {
    return schema.parse(value);
  } catch (error) {
    if (error instanceof z.ZodError) {
      const issues = error.issues.map((i) => i.message).join(', ');
      throw new Error(`Invalid environment variable ${key}: ${issues}`);
    }
    throw error;
  }
}

/**
 * Common Zod schema patterns
 */
export const patterns = {
  /**
   * Email validation
   */
  email: z.string().email(),

  /**
   * UUID validation
   */
  uuid: z.string().uuid(),

  /**
   * Non-empty string
   */
  nonEmptyString: z.string().min(1, 'Cannot be empty'),

  /**
   * Positive integer
   */
  positiveInt: z.coerce.number().int().positive(),

  /**
   * ISO 8601 date string
   */
  isoDate: z.string().datetime(),

  /**
   * Pagination offset/limit
   */
  pagination: z.object({
    offset: z.coerce.number().int().min(0).default(0),
    limit: z.coerce.number().int().min(1).max(100).default(20),
  }),

  /**
   * Optional ID parameter (string or null)
   */
  optionalId: z.string().nullable().optional(),
} as const;
