/**
 * Application-specific error class
 *
 * Represents controlled, expected errors with proper HTTP status codes,
 * stable error codes, and safe metadata for clients.
 */

export class AppError extends Error {
  /**
   * HTTP status code (400, 401, 403, 404, 500, etc.)
   */
  public readonly statusCode: number;

  /**
   * Stable error code for programmatic error handling
   * Examples: 'VALIDATION_ERROR', 'UNAUTHORIZED', 'NOT_FOUND'
   */
  public readonly code: string;

  /**
   * Whether this is an operational error (expected) vs a programming error
   * Operational errors: validation failures, auth errors, not found
   * Programming errors: null pointer, type errors, unhandled cases
   */
  public readonly isOperational: boolean;

  /**
   * Additional safe metadata to include in error responses
   * Should NOT contain sensitive data, stack traces, or internal details
   */
  public readonly metadata?: Record<string, unknown>;

  /**
   * Original error that caused this error (for logging, not client exposure)
   */
  public override readonly cause?: Error;

  constructor(
    message: string,
    statusCode = 500,
    code = 'INTERNAL_ERROR',
    options: {
      isOperational?: boolean;
      metadata?: Record<string, unknown>;
      cause?: Error;
    } = {},
  ) {
    super(message);

    this.name = this.constructor.name;
    this.statusCode = statusCode;
    this.code = code;
    this.isOperational = options.isOperational ?? true;
    this.metadata = options.metadata;
    this.cause = options.cause;

    // Maintains proper stack trace for where our error was thrown
    Error.captureStackTrace(this, this.constructor);
  }

  /**
   * Convert to a safe object for client responses
   */
  public toJSON(): {
    message: string;
    code: string;
    statusCode: number;
    metadata?: Record<string, unknown>;
  } {
    return {
      message: this.message,
      code: this.code,
      statusCode: this.statusCode,
      ...(this.metadata && { metadata: this.metadata }),
    };
  }

  /**
   * Common error factory methods
   */

  static badRequest(
    message: string,
    metadata?: Record<string, unknown>,
  ): AppError {
    return new AppError(message, 400, 'BAD_REQUEST', {
      isOperational: true,
      metadata,
    });
  }

  static unauthorized(
    message = 'Unauthorized',
    metadata?: Record<string, unknown>,
  ): AppError {
    return new AppError(message, 401, 'UNAUTHORIZED', {
      isOperational: true,
      metadata,
    });
  }

  static forbidden(
    message = 'Forbidden',
    metadata?: Record<string, unknown>,
  ): AppError {
    return new AppError(message, 403, 'FORBIDDEN', {
      isOperational: true,
      metadata,
    });
  }

  static notFound(
    resource: string,
    metadata?: Record<string, unknown>,
  ): AppError {
    return new AppError(`${resource} not found`, 404, 'NOT_FOUND', {
      isOperational: true,
      metadata,
    });
  }

  static conflict(
    message: string,
    metadata?: Record<string, unknown>,
  ): AppError {
    return new AppError(message, 409, 'CONFLICT', {
      isOperational: true,
      metadata,
    });
  }

  static validation(
    message: string,
    metadata?: Record<string, unknown>,
  ): AppError {
    return new AppError(message, 400, 'VALIDATION_ERROR', {
      isOperational: true,
      metadata,
    });
  }

  static internal(message = 'Internal server error', cause?: Error): AppError {
    return new AppError(message, 500, 'INTERNAL_ERROR', {
      isOperational: false,
      cause,
    });
  }
}
