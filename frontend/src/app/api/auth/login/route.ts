import { NextRequest, NextResponse } from "next/server";
import { normalizeEmail, verifyPassword } from "@living-ascii/auth";
import {
  authRateLimiter,
  createSessionForUser,
  enforceCsrf,
  getClientIp,
  sanitizeUser,
  setAuthCookies
} from "@/lib/authServer";
import { memoryStore, recordAuditLog } from "@/lib/serverStore";

const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_MS = 15 * 60 * 1000; // 15 minutes

export async function POST(req: NextRequest) {
  const csrfError = enforceCsrf(req);
  if (csrfError) return csrfError;

  const ip = getClientIp(req);
  const rl = authRateLimiter.check(`login:${ip}`);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many login attempts. Please try again later." },
      { status: 429, headers: { "Retry-After": String(rl.retryAfterSeconds) } }
    );
  }

  try {
    const body = (await req.json()) as { email?: string; password?: string };
    const email = normalizeEmail(String(body.email || ""));
    const password = String(body.password || "");

    if (!email || !password) {
      return NextResponse.json({ error: "Email and password are required." }, { status: 400 });
    }

    const userId = memoryStore.usersByEmail.get(email);
    const user = userId ? memoryStore.users.get(userId) : undefined;

    if (!user) {
      recordAuditLog({ action: "auth.login_failed", target: email, ipAddress: ip });
      return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
    }

    if (user.lockedUntil && new Date(user.lockedUntil).getTime() > Date.now()) {
      const retryAfter = Math.ceil((new Date(user.lockedUntil).getTime() - Date.now()) / 1000);
      recordAuditLog({ userId: user.id, action: "auth.login_locked", ipAddress: ip });
      return NextResponse.json(
        { error: "Account temporarily locked due to repeated failed attempts." },
        { status: 423, headers: { "Retry-After": String(Math.max(1, retryAfter)) } }
      );
    }

    const valid = verifyPassword(password, user.passwordHash);
    if (!valid) {
      user.failedLoginAttempts += 1;
      if (user.failedLoginAttempts >= MAX_FAILED_ATTEMPTS) {
        user.lockedUntil = new Date(Date.now() + LOCKOUT_MS).toISOString();
      }
      user.updatedAt = new Date().toISOString();
      recordAuditLog({
        userId: user.id,
        action: "auth.login_failed",
        ipAddress: ip,
        metadata: { attempts: user.failedLoginAttempts }
      });
      return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
    }

    // Reset lockout counters on successful authentication
    user.failedLoginAttempts = 0;
    user.lockedUntil = undefined;
    user.updatedAt = new Date().toISOString();

    const { accessToken, refreshToken } = createSessionForUser(user, req);
    recordAuditLog({ userId: user.id, action: "auth.login_success", ipAddress: ip });

    const res = NextResponse.json(
      { user: sanitizeUser(user), accessToken },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
    setAuthCookies(res, accessToken, refreshToken);
    return res;
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }
}
