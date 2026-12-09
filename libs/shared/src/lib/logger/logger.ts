/**
 * Structured logger using Pino
 *
 * Features:
 * - Development-friendly output with pino-pretty
 * - Production JSON logs
 * - Automatic sensitive data redaction
 * - Support for child loggers with context
 * - Request ID and correlation ID support
 */

import pino, { type Logger as PinoLogger } from 'pino';
import type { LoggerOptions, LogContext } from './logger.types.ts';

const defaultRedactPaths = [
  'password',
  'token',
  'accessToken',
  'refreshToken',
  'apiKey',
  'secret',
  'authorization',
  'cookie',
  'cookies',
  'otp',
  'sessionSecret',
  '*.password',
  '*.token',
  '*.accessToken',
  '*.refreshToken',
  '*.apiKey',
  '*.secret',
  '*.authorization',
  '*.cookie',
  '*.cookies',
  '*.otp',
  '*.sessionSecret',
  'req.headers.authorization',
  'req.headers.cookie',
  'req.cookies',
  'res.headers["set-cookie"]',
];

let rootLoggerInstance: PinoLogger | null = null;

/**
 * Create and configure the root logger instance
 */
function createRootLogger(options: LoggerOptions = {}): PinoLogger {
  const {
    level = (process.env.LOG_LEVEL as LogContext['level']) ?? 'info',
    prettyPrint = process.env.NODE_ENV !== 'production',
    redactPaths = defaultRedactPaths,
  } = options;

  const pinoOptions: pino.LoggerOptions = {
    level: level as string,
    redact: {
      paths: redactPaths,
      censor: '[REDACTED]',
    },
    formatters: {
      level(label) {
        return { level: label };
      },
    },
    timestamp: pino.stdTimeFunctions.isoTime,
  };

  if (prettyPrint) {
    return pino(
      pinoOptions,
      pino.transport({
        target: 'pino-pretty',
        options: {
          colorize: true,
          translateTime: 'SYS:standard',
          ignore: 'pid,hostname',
          singleLine: false,
        },
      }),
    );
  }

  return pino(pinoOptions);
}

/**
 * Get the root logger instance (singleton)
 */
export function getLogger(options?: LoggerOptions): PinoLogger {
  if (!rootLoggerInstance) {
    rootLoggerInstance = createRootLogger(options);
  }
  return rootLoggerInstance;
}

/**
 * Create a child logger with additional context
 *
 * @example
 * const requestLogger = createChildLogger({ requestId: '123', userId: 'abc' });
 * requestLogger.info('Processing request');
 */
export function createChildLogger(
  context: LogContext,
  options?: LoggerOptions,
): PinoLogger {
  const parent = getLogger(options);
  return parent.child(context);
}

/**
 * Default logger instance for convenience
 *
 * @example
 * import { logger } from '@sass-project/shared';
 * logger.info({ userId: '123' }, 'User authenticated');
 * logger.error({ error }, 'Failed to create course');
 */
export const logger = getLogger();
