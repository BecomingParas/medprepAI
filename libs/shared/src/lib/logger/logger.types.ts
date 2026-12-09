/**
 * Logger types and configuration
 */

export type LogLevel = 'debug' | 'info' | 'warn' | 'error';

export interface LoggerOptions {
  level?: LogLevel;
  prettyPrint?: boolean;
  redactPaths?: string[];
}

export interface LogContext {
  [key: string]: unknown;
}
