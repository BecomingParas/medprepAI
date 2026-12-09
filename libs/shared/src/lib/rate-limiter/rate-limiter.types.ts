/**
 * Rate limiter types and interfaces
 */

export interface RateLimitConfig {
  /**
   * Maximum number of requests allowed in the window
   */
  maxRequests: number;

  /**
   * Window duration in milliseconds
   */
  windowMs: number;

  /**
   * Optional identifier for this policy
   */
  policyName?: string;
}

export interface RateLimitResult {
  /**
   * Whether the request is allowed
   */
  allowed: boolean;

  /**
   * Number of requests remaining in the current window
   */
  remaining: number;

  /**
   * Maximum requests allowed
   */
  limit: number;

  /**
   * Timestamp when the window resets (milliseconds since epoch)
   */
  resetAt: number;

  /**
   * Number of milliseconds until reset
   */
  resetInMs: number;
}

export type RateLimitKey = string;

export interface RateLimiter {
  /**
   * Check and consume a request for the given key
   * 
   * @param key Unique identifier for the client (IP, user ID, API key, etc.)
   * @returns Rate limit result with allowed status and metadata
   */
  consume(key: RateLimitKey): Promise<RateLimitResult>;

  /**
   * Reset rate limit for a specific key
   * 
   * @param key Unique identifier to reset
   */
  reset(key: RateLimitKey): Promise<void>;

  /**
   * Get current rate limit status without consuming
   * 
   * @param key Unique identifier to check
   */
  check(key: RateLimitKey): Promise<RateLimitResult>;
}
