import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import {
  hashPassword,
  isValidEmail,
  normalizeEmail,
  validatePasswordStrength
} from "@living-ascii/auth";
import {
  authRateLimiter,
  createSessionForUser,
  enforceCsrf,
  getClientIp,
  sanitizeUser,
  setAuthCookies
} from "@/lib/authServer";
import { memoryStore, recordAuditLog, type StoredUser } from "@/lib/serverStore";

export async function POST(req: NextRequest) {
  const csrfError = enforceCsrf(req);
  if (csrfError) return csrfError;

  const ip = getClientIp(req);
  const rl = authRateLimiter.check(`register:${ip}`);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many registration attempts. Please try again later." },
      { status: 429, headers: { "Retry-After": String(rl.retryAfterSeconds) } }
    );
  }

  try {
    const body = (await req.json()) as {
      email?: string;
      password?: string;
      displayName?: string;
    };

    const email = normalizeEmail(String(body.email || ""));
    if (!isValidEmail(email)) {
      return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
    }

    const pwCheck = validatePasswordStrength(String(body.password || ""));
    if (!pwCheck.valid) {
      return NextResponse.json(
        { error: pwCheck.errors[0], details: pwCheck.errors },
        { status: 400 }
      );
    }

    if (memoryStore.usersByEmail.has(email)) {
      return NextResponse.json(
        { error: "An account with this email already exists." },
        { status: 409 }
      );
    }

    const now = new Date().toISOString();
    const isFirstUser = memoryStore.users.size === 0;
    const user: StoredUser = {
      id: `usr_${crypto.randomUUID()}`,
      email,
      displayName: String(body.displayName || email.split("@")[0] || "Creator").trim().slice(0, 60),
      passwordHash: hashPassword(String(body.password)),
      // First registered user on a fresh instance gets admin role; subsequent users get standard user role
      role: isFirstUser ? "admin" : "user",
      subscriptionTier: "free",
      failedLoginAttempts: 0,
      createdAt: now,
      updatedAt: now
    };

    memoryStore.users.set(user.id, user);
    memoryStore.usersByEmail.set(email, user.id);

    const { accessToken, refreshToken } = createSessionForUser(user, req);
    recordAuditLog({
      userId: user.id,
      action: "auth.register",
      ipAddress: ip,
      metadata: { role: user.role }
    });

    const res = NextResponse.json(
      { user: sanitizeUser(user), accessToken },
      { status: 201, headers: { "Cache-Control": "no-store" } }
    );
    setAuthCookies(res, accessToken, refreshToken);
    return res;
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }
}
