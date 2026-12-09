/**
 * Rate limiter implementation
 *
 * Provides an in-memory rate limiter suitable for local development
 * and single-instance deployments. Can be extended to Redis for
 * distributed rate limiting across multiple instances.
 */

import type {
  RateLimiter,
  RateLimitConfig,
  RateLimitResult,
  RateLimitKey,
} from './rate-limiter.types.ts';

interface WindowData {
  count: number;
  resetAt: number;
}

/**
 * In-memory rate limiter
 *
 * WARNING: This implementation is NOT suitable for production
 * environments with multiple server instances, as each instance
 * maintains its own independent memory store.
 *
 * For distributed rate limiting, implement a Redis-backed version
 * using the same RateLimiter interface.
 */
export class InMemoryRateLimiter implements RateLimiter {
  private readonly config: Required<RateLimitConfig>;
  private readonly store: Map<RateLimitKey, WindowData>;
  private cleanupInterval: NodeJS.Timeout | null = null;

  constructor(config: RateLimitConfig) {
    this.config = {
      policyName: 'default',
      ...config,
    };
    this.store = new Map();

    // Clean up expired entries every minute to prevent memory leaks
    this.startCleanup();
  }

  private startCleanup(): void {
    if (this.cleanupInterval) {
      return;
    }

    // Clean up expired entries every 60 seconds
    this.cleanupInterval = setInterval(() => {
      const now = Date.now();
      const keysToDelete: RateLimitKey[] = [];

      for (const [key, data] of this.store.entries()) {
        if (data.resetAt <= now) {
          keysToDelete.push(key);
        }
      }

      for (const key of keysToDelete) {
        this.store.delete(key);
      }
    }, 60_000);

    // Allow Node.js to exit even if cleanup is pending
    this.cleanupInterval.unref();
  }

  private stopCleanup(): void {
    if (this.cleanupInterval) {
      clearInterval(this.cleanupInterval);
      this.cleanupInterval = null;
    }
  }

  private getOrCreateWindow(key: RateLimitKey, now: number): WindowData {
    const existing = this.store.get(key);

    // If window expired or doesn't exist, create new window
    if (!existing || existing.resetAt <= now) {
      const newWindow: WindowData = {
        count: 0,
        resetAt: now + this.config.windowMs,
      };
      this.store.set(key, newWindow);
      return newWindow;
    }

    return existing;
  }

  private buildResult(window: WindowData, consumed = false): RateLimitResult {
    const now = Date.now();
    const count = consumed ? window.count + 1 : window.count;
    const remaining = Math.max(0, this.config.maxRequests - count);
    const allowed = count <= this.config.maxRequests;

    return {
      allowed,
      remaining,
      limit: this.config.maxRequests,
      resetAt: window.resetAt,
      resetInMs: Math.max(0, window.resetAt - now),
    };
  }

  async consume(key: RateLimitKey): Promise<RateLimitResult> {
    const now = Date.now();
    const window = this.getOrCreateWindow(key, now);

    window.count += 1;
    this.store.set(key, window);

    return this.buildResult(window);
  }

  async check(key: RateLimitKey): Promise<RateLimitResult> {
    const now = Date.now();
    const window = this.getOrCreateWindow(key, now);
    return this.buildResult(window, false);
  }

  async reset(key: RateLimitKey): Promise<void> {
    this.store.delete(key);
  }

  /**
   * Cleanup method for graceful shutdown
   */
  destroy(): void {
    this.stopCleanup();
    this.store.clear();
  }
}

/**
 * Factory function to create a rate limiter
 *
 * @example
 * // Authentication endpoint: 5 requests per minute
 * const authLimiter = createRateLimiter({
 *   maxRequests: 5,
 *   windowMs: 60_000,
 *   policyName: 'auth',
 * });
 *
 * // Public API: 100 requests per minute
 * const apiLimiter = createRateLimiter({
 *   maxRequests: 100,
 *   windowMs: 60_000,
 *   policyName: 'api',
 * });
 *
 * // Usage
 * const result = await authLimiter.consume(userIp);
 * if (!result.allowed) {
 *   throw AppError.forbidden('Rate limit exceeded');
 * }
 */
export function createRateLimiter(config: RateLimitConfig): RateLimiter {
  return new InMemoryRateLimiter(config);
}
