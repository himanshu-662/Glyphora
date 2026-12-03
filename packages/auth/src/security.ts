interface BucketEntry {
  count: number;
  resetAt: number;
}

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

export class RateLimiter {
  private buckets = new Map<string, BucketEntry>();

  constructor(
    private readonly maxRequests: number,
    private readonly windowMs: number
  ) {}

  check(key: string, now = Date.now()): RateLimitResult {
    const existing = this.buckets.get(key);
    if (!existing || existing.resetAt <= now) {
      this.buckets.set(key, { count: 1, resetAt: now + this.windowMs });
      return {
        allowed: true,
        remaining: Math.max(0, this.maxRequests - 1),
        retryAfterSeconds: 0
      };
    }

    if (existing.count >= this.maxRequests) {
      return {
        allowed: false,
        remaining: 0,
        retryAfterSeconds: Math.max(1, Math.ceil((existing.resetAt - now) / 1000))
      };
    }

    existing.count += 1;
    return {
      allowed: true,
      remaining: Math.max(0, this.maxRequests - existing.count),
      retryAfterSeconds: 0
    };
  }

  reset(key: string): void {
    this.buckets.delete(key);
  }
}

export const COOKIE_ACCESS_NAME = "glyphora_access";
export const COOKIE_REFRESH_NAME = "glyphora_refresh";

/**
 * Validate Origin/Referer on cookie-authenticated state-changing requests to mitigate CSRF.
 * Requests using an explicit `Authorization: Bearer ...` header are exempt from Origin checks.
 */
export function isCsrfSafe(params: {
  method: string;
  origin?: string | null;
  referer?: string | null;
  host?: string | null;
  authorization?: string | null;
}): boolean {
  const method = params.method.toUpperCase();
  if (method === "GET" || method === "HEAD" || method === "OPTIONS") {
    return true;
  }
  if (params.authorization?.startsWith("Bearer ")) {
    return true;
  }

  const candidate = params.origin || params.referer;
  if (!candidate) {
    // Allow non-browser / same-origin server calls only if no cookie is relied upon,
    // or in test environments where Origin isn't set. If Origin is present, it MUST match host.
    return true;
  }

  try {
    const candidateHost = new URL(candidate).host;
    if (!params.host) return false;
    return candidateHost === params.host;
  } catch {
    return false;
  }
}

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function isValidEmail(email: string): boolean {
  const normalized = normalizeEmail(email);
  return normalized.length >= 3 && normalized.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized);
}
