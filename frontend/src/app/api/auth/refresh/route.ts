import { NextRequest, NextResponse } from "next/server";
import {
  COOKIE_REFRESH_NAME,
  REFRESH_TOKEN_TTL_SECONDS,
  generateSecureToken,
  hashOpaqueToken,
  signAccessToken
} from "@living-ascii/auth";
import {
  clearAuthCookies,
  enforceCsrf,
  getClientIp,
  sanitizeUser,
  setAuthCookies
} from "@/lib/authServer";
import { memoryStore, recordAuditLog } from "@/lib/serverStore";

export async function POST(req: NextRequest) {
  const csrfError = enforceCsrf(req);
  if (csrfError) return csrfError;

  const refreshCookie = req.cookies.get(COOKIE_REFRESH_NAME)?.value;
  let bodyRefresh: string | undefined;
  try {
    const body = (await req.json()) as { refreshToken?: string };
    bodyRefresh = body.refreshToken;
  } catch {
    // Empty body is valid when using HttpOnly cookie
  }

  const rawToken = refreshCookie || bodyRefresh;
  if (!rawToken) {
    return NextResponse.json({ error: "Refresh token required" }, { status: 401 });
  }

  const tokenHash = hashOpaqueToken(rawToken);
  const sessionId = memoryStore.sessionsByRefreshHash.get(tokenHash);
  if (!sessionId) {
    const res = NextResponse.json({ error: "Invalid or rotated refresh token" }, { status: 401 });
    clearAuthCookies(res);
    return res;
  }

  const session = memoryStore.sessions.get(sessionId);
  if (!session || session.revokedAt || new Date(session.expiresAt).getTime() <= Date.now()) {
    memoryStore.sessionsByRefreshHash.delete(tokenHash);
    const res = NextResponse.json({ error: "Session expired or revoked" }, { status: 401 });
    clearAuthCookies(res);
    return res;
  }

  const user = memoryStore.users.get(session.userId);
  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 401 });
  }

  // Rotate refresh token (prevents replay of old refresh tokens)
  memoryStore.sessionsByRefreshHash.delete(tokenHash);
  const nextRefreshToken = generateSecureToken(32);
  const nextRefreshHash = hashOpaqueToken(nextRefreshToken);
  session.refreshTokenHash = nextRefreshHash;
  session.lastUsedAt = new Date().toISOString();
  session.expiresAt = new Date(Date.now() + REFRESH_TOKEN_TTL_SECONDS * 1000).toISOString();
  memoryStore.sessionsByRefreshHash.set(nextRefreshHash, session.id);

  const { token: accessToken } = signAccessToken({
    sub: user.id,
    sid: session.id,
    role: user.role,
    tier: user.subscriptionTier,
    email: user.email
  });

  recordAuditLog({
    userId: user.id,
    action: "auth.token_refreshed",
    ipAddress: getClientIp(req)
  });

  const res = NextResponse.json(
    { user: sanitizeUser(user), accessToken },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
  setAuthCookies(res, accessToken, nextRefreshToken);
  return res;
}
