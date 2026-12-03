import { describe, it, expect } from "vitest";
import crypto from "crypto";
import {
  RateLimiter,
  canAccessProject,
  canDeleteGalleryItem,
  canMutateProject,
  canRevokeShare,
  getEntitlements,
  hashPassword,
  hasPermission,
  hasRole,
  isCsrfSafe,
  isValidEmail,
  signAccessToken,
  validatePasswordStrength,
  verifyAccessToken,
  verifyPassword
} from "@living-ascii/auth";

describe("@living-ascii/auth", () => {
  it("validates password strength rules", () => {
    expect(validatePasswordStrength("short").valid).toBe(false);
    expect(validatePasswordStrength("alllowercase1").valid).toBe(false);
    expect(validatePasswordStrength("ALLUPPERCASE1").valid).toBe(false);
    expect(validatePasswordStrength("NoDigitsHere").valid).toBe(false);
    expect(validatePasswordStrength("StrongPass123").valid).toBe(true);
  });

  it("hashes and verifies passwords with scrypt and random salt", () => {
    const h1 = hashPassword("MySecret99!");
    const h2 = hashPassword("MySecret99!");
    expect(h1).toMatch(/^scrypt\$/);
    expect(h1).not.toBe(h2); // Unique random salt per hash
    expect(verifyPassword("MySecret99!", h1)).toBe(true);
    expect(verifyPassword("WrongPass99!", h1)).toBe(false);
  });

  it("supports legacy sha256 verification only when explicitly enabled", () => {
    const legacy = crypto.createHash("sha256").update("gift-secret").digest("hex");
    expect(verifyPassword("gift-secret", legacy)).toBe(false);
    expect(verifyPassword("gift-secret", legacy, { allowLegacySha256: true })).toBe(true);
  });

  it("signs, verifies, and rejects tampered or expired access tokens", () => {
    const { token } = signAccessToken({
      sub: "usr_1",
      sid: "sess_1",
      role: "creator",
      tier: "pro",
      email: "aria@glyphora.dev"
    });

    const verified = verifyAccessToken(token);
    expect(verified).not.toBeNull();
    expect(verified?.sub).toBe("usr_1");
    expect(verified?.role).toBe("creator");
    expect(verified?.tier).toBe("pro");

    // Tamper payload
    const parts = token.split(".");
    const tamperedPayload = Buffer.from(
      JSON.stringify({ ...verified, role: "admin" })
    ).toString("base64url");
    expect(verifyAccessToken(`${parts[0]}.${tamperedPayload}.${parts[2]}`)).toBeNull();

    // Expired token
    const { token: expired } = signAccessToken(
      {
        sub: "usr_1",
        sid: "sess_1",
        role: "user",
        tier: "free",
        email: "aria@glyphora.dev"
      },
      -10
    );
    expect(verifyAccessToken(expired)).toBeNull();
  });

  it("enforces RBAC permissions and ownership rules (IDOR protection)", () => {
    const userActor = { userId: "u1", role: "user" as const, tier: "free" as const };
    const otherActor = { userId: "u2", role: "user" as const, tier: "pro" as const };
    const modActor = { userId: "m1", role: "moderator" as const, tier: "pro" as const };
    const adminActor = { userId: "a1", role: "admin" as const, tier: "studio" as const };

    expect(hasPermission(userActor, "project:write")).toBe(true);
    expect(hasPermission(userActor, "admin:users")).toBe(false);
    expect(hasPermission(adminActor, "admin:users")).toBe(true);
    expect(hasRole(modActor, ["moderator", "admin"])).toBe(true);

    const privateProj = { userId: "u1", visibility: "private" as const };
    const publicProj = { userId: "u1", visibility: "public" as const };

    expect(canAccessProject(null, privateProj)).toBe(false);
    expect(canAccessProject(otherActor, privateProj)).toBe(false);
    expect(canAccessProject(userActor, privateProj)).toBe(true);
    expect(canAccessProject(adminActor, privateProj)).toBe(true);
    expect(canAccessProject(null, publicProj)).toBe(true);

    expect(canMutateProject(otherActor, privateProj)).toBe(false);
    expect(canMutateProject(userActor, privateProj)).toBe(true);
    expect(canMutateProject(adminActor, privateProj)).toBe(true);

    const share = { ownerUserId: "u1" };
    expect(canRevokeShare(otherActor, share)).toBe(false);
    expect(canRevokeShare(userActor, share)).toBe(true);
    expect(canRevokeShare(modActor, share)).toBe(true);

    expect(canDeleteGalleryItem(otherActor, { userId: "u1" })).toBe(false);
    expect(canDeleteGalleryItem(modActor, { userId: "u1" })).toBe(true);
  });

  it("computes tier entitlements accurately", () => {
    expect(getEntitlements("free").highResExports).toBe(false);
    expect(getEntitlements("pro").highResExports).toBe(true);
    expect(getEntitlements("pro").commercialRights).toBe(false);
    expect(getEntitlements("studio").commercialRights).toBe(true);
  });

  it("enforces rate limits and CSRF checks", () => {
    const limiter = new RateLimiter(2, 60_000);
    expect(limiter.check("ip:1").allowed).toBe(true);
    expect(limiter.check("ip:1").allowed).toBe(true);
    const blocked = limiter.check("ip:1");
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterSeconds).toBeGreaterThan(0);

    expect(isCsrfSafe({ method: "GET", origin: "https://evil.com", host: "glyphora.dev" })).toBe(true);
    expect(isCsrfSafe({ method: "POST", origin: "https://evil.com", host: "glyphora.dev" })).toBe(false);
    expect(isCsrfSafe({ method: "POST", origin: "https://glyphora.dev", host: "glyphora.dev" })).toBe(true);
    expect(
      isCsrfSafe({
        method: "POST",
        origin: "https://evil.com",
        host: "glyphora.dev",
        authorization: "Bearer abc"
      })
    ).toBe(true);
    expect(isValidEmail("creator@glyphora.dev")).toBe(true);
    expect(isValidEmail("not-an-email")).toBe(false);
  });
});
