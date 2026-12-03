import crypto from "crypto";

export type UserRole = "user" | "creator" | "moderator" | "admin";
export type SubscriptionTier = "free" | "pro" | "studio";

export interface AccessTokenPayload {
  iss: string;
  aud: string;
  sub: string;
  sid: string;
  jti: string;
  role: UserRole;
  tier: SubscriptionTier;
  email: string;
  iat: number;
  exp: number;
}

const DEFAULT_ISSUER = "glyphora";
const DEFAULT_AUDIENCE = "glyphora-app";
export const ACCESS_TOKEN_TTL_SECONDS = 15 * 60; // 15 minutes
export const REFRESH_TOKEN_TTL_SECONDS = 30 * 24 * 60 * 60; // 30 days

// Ephemeral fallback secret for local dev when AUTH_SECRET / NEXTAUTH_SECRET is unset.
// In production, require an explicit environment variable.
let ephemeralDevSecret: string | null = null;

export function getAuthSecret(): string {
  const configured =
    process.env.AUTH_SECRET || process.env.NEXTAUTH_SECRET || process.env.JWT_SECRET;
  if (configured && configured.length >= 16) {
    return configured;
  }
  if (process.env.NODE_ENV === "production") {
    throw new Error(
      "AUTH_SECRET (or NEXTAUTH_SECRET) environment variable must be set to at least 16 characters in production."
    );
  }
  if (!ephemeralDevSecret) {
    // Deterministic per-process fallback in dev/test so Next.js route bundles in same process agree
    const g = globalThis as unknown as { __GLYPHORA_DEV_SECRET__?: string };
    if (!g.__GLYPHORA_DEV_SECRET__) {
      g.__GLYPHORA_DEV_SECRET__ = crypto.randomBytes(32).toString("hex");
    }
    ephemeralDevSecret = g.__GLYPHORA_DEV_SECRET__;
  }
  return ephemeralDevSecret;
}

function base64UrlEncode(input: Buffer | string): string {
  return Buffer.from(input).toString("base64url");
}

function base64UrlDecode(input: string): Buffer {
  return Buffer.from(input, "base64url");
}

export function signAccessToken(
  claims: Omit<AccessTokenPayload, "iss" | "aud" | "iat" | "exp" | "jti">,
  ttlSeconds = ACCESS_TOKEN_TTL_SECONDS
): { token: string; payload: AccessTokenPayload } {
  const now = Math.floor(Date.now() / 1000);
  const payload: AccessTokenPayload = {
    ...claims,
    iss: DEFAULT_ISSUER,
    aud: DEFAULT_AUDIENCE,
    jti: crypto.randomUUID(),
    iat: now,
    exp: now + ttlSeconds
  };

  const header = base64UrlEncode(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const body = base64UrlEncode(JSON.stringify(payload));
  const signingInput = `${header}.${body}`;
  const sig = crypto
    .createHmac("sha256", getAuthSecret())
    .update(signingInput)
    .digest("base64url");

  return { token: `${signingInput}.${sig}`, payload };
}

export function verifyAccessToken(token: string): AccessTokenPayload | null {
  if (!token || typeof token !== "string") return null;
  const parts = token.split(".");
  if (parts.length !== 3) return null;

  const [headerB64, bodyB64, sigB64] = parts;
  if (!headerB64 || !bodyB64 || !sigB64) return null;

  try {
    const header = JSON.parse(base64UrlDecode(headerB64).toString("utf8")) as {
      alg?: string;
      typ?: string;
    };
    if (header.alg !== "HS256" || header.typ !== "JWT") return null;

    const expectedSig = crypto
      .createHmac("sha256", getAuthSecret())
      .update(`${headerB64}.${bodyB64}`)
      .digest();
    const actualSig = base64UrlDecode(sigB64);

    if (expectedSig.length !== actualSig.length) return null;
    if (!crypto.timingSafeEqual(expectedSig, actualSig)) return null;

    const payload = JSON.parse(base64UrlDecode(bodyB64).toString("utf8")) as AccessTokenPayload;
    const now = Math.floor(Date.now() / 1000);

    if (
      payload.iss !== DEFAULT_ISSUER ||
      payload.aud !== DEFAULT_AUDIENCE ||
      typeof payload.sub !== "string" ||
      typeof payload.sid !== "string" ||
      typeof payload.exp !== "number" ||
      payload.exp <= now
    ) {
      return null;
    }

    return payload;
  } catch {
    return null;
  }
}
