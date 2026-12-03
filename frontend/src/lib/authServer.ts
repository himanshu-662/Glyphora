import { NextRequest, NextResponse } from "next/server";
import {
  ACCESS_TOKEN_TTL_SECONDS,
  COOKIE_ACCESS_NAME,
  COOKIE_REFRESH_NAME,
  REFRESH_TOKEN_TTL_SECONDS,
  RateLimiter,
  generateSecureToken,
  getEntitlements,
  hashOpaqueToken,
  hasPermission,
  isCsrfSafe,
  signAccessToken,
  verifyAccessToken,
  type AuthActor,
  type Permission
} from "@living-ascii/auth";
import { memoryStore, recordAuditLog, type StoredSession, type StoredUser } from "./serverStore";

export const authRateLimiter = new RateLimiter(10, 60_000); // 10 auth attempts/min per IP
export const shareUnlockRateLimiter = new RateLimiter(8, 60_000); // 8 gift password attempts/min per IP+token

export function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  return req.headers.get("x-real-ip") || "127.0.0.1";
}

export function sanitizeUser(user: StoredUser) {
  return {
    id: user.id,
    email: user.email,
    displayName: user.displayName,
    role: user.role,
    subscriptionTier: user.subscriptionTier,
    entitlements: getEntitlements(user.subscriptionTier),
    createdAt: user.createdAt
  };
}

export function setAuthCookies(
  res: NextResponse,
  accessToken: string,
  refreshToken: string
): void {
  const isProd = process.env.NODE_ENV === "production";
  res.cookies.set(COOKIE_ACCESS_NAME, accessToken, {
    httpOnly: true,
    sameSite: "lax",
    secure: isProd,
    path: "/",
    maxAge: ACCESS_TOKEN_TTL_SECONDS
  });
  res.cookies.set(COOKIE_REFRESH_NAME, refreshToken, {
    httpOnly: true,
    sameSite: "lax",
    secure: isProd,
    path: "/",
    maxAge: REFRESH_TOKEN_TTL_SECONDS
  });
}

export function clearAuthCookies(res: NextResponse): void {
  res.cookies.set(COOKIE_ACCESS_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 0
  });
  res.cookies.set(COOKIE_REFRESH_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 0
  });
}

export function createSessionForUser(
  user: StoredUser,
  req: NextRequest
): { accessToken: string; refreshToken: string; session: StoredSession } {
  const sessionId = `sess_${crypto.randomUUID()}`;
  const refreshToken = generateSecureToken(32);
  const refreshTokenHash = hashOpaqueToken(refreshToken);
  const now = new Date();
  const expiresAt = new Date(now.getTime() + REFRESH_TOKEN_TTL_SECONDS * 1000).toISOString();

  const session: StoredSession = {
    id: sessionId,
    userId: user.id,
    refreshTokenHash,
    userAgent: req.headers.get("user-agent")?.slice(0, 200) || undefined,
    ipAddress: getClientIp(req),
    expiresAt,
    createdAt: now.toISOString(),
    lastUsedAt: now.toISOString()
  };

  memoryStore.sessions.set(sessionId, session);
  memoryStore.sessionsByRefreshHash.set(refreshTokenHash, sessionId);

  const { token: accessToken } = signAccessToken({
    sub: user.id,
    sid: sessionId,
    role: user.role,
    tier: user.subscriptionTier,
    email: user.email
  });

  return { accessToken, refreshToken, session };
}

export interface AuthenticatedContext {
  user: StoredUser;
  session: StoredSession;
  actor: AuthActor;
}

/**
 * Resolve and verify the current authenticated user & active session from
 * either `Authorization: Bearer <token>` or `glyphora_access` HttpOnly cookie.
 */
export function getAuthenticatedContext(req: NextRequest): AuthenticatedContext | null {
  const authHeader = req.headers.get("authorization");
  const bearerToken = authHeader?.startsWith("Bearer ") ? authHeader.slice(7).trim() : null;
  const cookieToken = req.cookies.get(COOKIE_ACCESS_NAME)?.value || null;
  const token = bearerToken || cookieToken;
  if (!token) return null;

  const payload = verifyAccessToken(token);
  if (!payload) return null;

  const session = memoryStore.sessions.get(payload.sid);
  if (!session || session.revokedAt || new Date(session.expiresAt).getTime() <= Date.now()) {
    return null;
  }

  const user = memoryStore.users.get(payload.sub);
  if (!user || session.userId !== user.id) return null;

  session.lastUsedAt = new Date().toISOString();

  return {
    user,
    session,
    actor: {
      userId: user.id,
      role: user.role,
      tier: user.subscriptionTier
    }
  };
}

export function enforceCsrf(req: NextRequest): NextResponse | null {
  const safe = isCsrfSafe({
    method: req.method,
    origin: req.headers.get("origin"),
    referer: req.headers.get("referer"),
    host: req.headers.get("host"),
    authorization: req.headers.get("authorization")
  });
  if (!safe) {
    return NextResponse.json({ error: "CSRF validation failed" }, { status: 403 });
  }
  return null;
}

export function requireAuth(
  req: NextRequest,
  requiredPermission?: Permission
): { ctx: AuthenticatedContext } | { error: NextResponse } {
  const csrfError = enforceCsrf(req);
  if (csrfError) return { error: csrfError };

  const ctx = getAuthenticatedContext(req);
  if (!ctx) {
    return {
      error: NextResponse.json({ error: "Authentication required" }, { status: 401 })
    };
  }

  if (requiredPermission && !hasPermission(ctx.actor, requiredPermission)) {
    recordAuditLog({
      userId: ctx.user.id,
      action: "authz.denied",
      target: requiredPermission,
      ipAddress: getClientIp(req)
    });
    return {
      error: NextResponse.json({ error: "Insufficient permissions" }, { status: 403 })
    };
  }

  return { ctx };
}
