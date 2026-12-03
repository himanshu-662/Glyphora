import http from "http";
import crypto from "crypto";
import {
  ACCESS_TOKEN_TTL_SECONDS,
  COOKIE_ACCESS_NAME,
  COOKIE_REFRESH_NAME,
  REFRESH_TOKEN_TTL_SECONDS,
  RateLimiter,
  canAccessProject,
  canMutateProject,
  canRevokeShare,
  generateSecureToken,
  getEntitlements,
  hashOpaqueToken,
  hashPassword,
  hasPermission,
  isValidEmail,
  normalizeEmail,
  signAccessToken,
  validatePasswordStrength,
  verifyAccessToken,
  verifyPassword,
  type AuthActor,
  type Permission,
  type SubscriptionTier,
  type UserRole
} from "@living-ascii/auth";

const PORT = Number(process.env.API_PORT || 4000);
const ALLOWED_ORIGIN = process.env.CORS_ORIGIN || "http://localhost:3000";

interface UserRecord {
  id: string;
  email: string;
  displayName: string;
  passwordHash: string;
  role: UserRole;
  subscriptionTier: SubscriptionTier;
  failedLoginAttempts: number;
  lockedUntil?: string;
  createdAt: string;
}

interface SessionRecord {
  id: string;
  userId: string;
  refreshTokenHash: string;
  expiresAt: string;
  revokedAt?: string;
  createdAt: string;
}

interface ProjectRecord {
  id: string;
  userId: string;
  title: string;
  visibility: "private" | "public";
  configuration: Record<string, unknown>;
  createdAt: string;
}

interface ShareRecord {
  id: string;
  ownerUserId: string;
  tokenHash: string;
  recipientName: string;
  senderName: string;
  dedication: string;
  revealId: string;
  themeId: string;
  passwordHash?: string;
  snapshotSvg?: string;
  revokedAt?: string;
  createdAt: string;
}

const users = new Map<string, UserRecord>();
const usersByEmail = new Map<string, string>();
const sessions = new Map<string, SessionRecord>();
const sessionsByRefreshHash = new Map<string, string>();
const projects = new Map<string, ProjectRecord>();
const shares = new Map<string, ShareRecord>();

const authLimiter = new RateLimiter(10, 60_000);
const shareUnlockLimiter = new RateLimiter(8, 60_000);

const gallery = [
  { id: "gal-1", userId: undefined as string | undefined, title: "Cyberpunk Studio", author: "Glyphora", category: "cyber", themeName: "Original Color", revealId: "cinematic" },
  { id: "gal-2", userId: undefined as string | undefined, title: "Golden Hour Muse", author: "Glyphora", category: "romantic", themeName: "Original Color", revealId: "roseBloom" },
  { id: "gal-3", userId: undefined as string | undefined, title: "Amber Retro", author: "Glyphora", category: "retro", themeName: "Amber CRT", revealId: "vortexSpiral" }
];

function hashValue(v: string): string {
  return crypto.createHash("sha256").update(v).digest("hex");
}

function parseCookies(req: http.IncomingMessage): Record<string, string> {
  const header = req.headers.cookie;
  if (!header) return {};
  const out: Record<string, string> = {};
  for (const part of header.split(";")) {
    const idx = part.indexOf("=");
    if (idx > 0) {
      const k = part.slice(0, idx).trim();
      const v = part.slice(idx + 1).trim();
      out[k] = decodeURIComponent(v);
    }
  }
  return out;
}

function getClientIp(req: http.IncomingMessage): string {
  const fwd = req.headers["x-forwarded-for"];
  if (typeof fwd === "string" && fwd.length > 0) {
    return fwd.split(",")[0]?.trim() || "127.0.0.1";
  }
  return req.socket.remoteAddress || "127.0.0.1";
}

function sendJson(
  res: http.ServerResponse,
  status: number,
  body: unknown,
  extraHeaders?: Record<string, string | string[]>
): void {
  res.writeHead(status, {
    "Content-Type": "application/json",
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "DENY",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "Access-Control-Allow-Origin": ALLOWED_ORIGIN,
    "Access-Control-Allow-Credentials": "true",
    "Access-Control-Allow-Methods": "GET,POST,PATCH,DELETE,OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type,Authorization,x-gift-password",
    ...extraHeaders
  });
  res.end(JSON.stringify(body));
}

async function readBody(req: http.IncomingMessage): Promise<Record<string, unknown>> {
  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }
  if (chunks.length === 0) return {};
  return JSON.parse(Buffer.concat(chunks).toString("utf8")) as Record<string, unknown>;
}

function buildAuthCookies(accessToken: string, refreshToken: string): string[] {
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  return [
    `${COOKIE_ACCESS_NAME}=${accessToken}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${ACCESS_TOKEN_TTL_SECONDS}${secure}`,
    `${COOKIE_REFRESH_NAME}=${refreshToken}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${REFRESH_TOKEN_TTL_SECONDS}${secure}`
  ];
}

function authenticate(req: http.IncomingMessage): { user: UserRecord; session: SessionRecord; actor: AuthActor } | null {
  const authHeader = req.headers.authorization;
  const bearer = authHeader?.startsWith("Bearer ") ? authHeader.slice(7).trim() : null;
  const cookies = parseCookies(req);
  const token = bearer || cookies[COOKIE_ACCESS_NAME];
  if (!token) return null;

  const payload = verifyAccessToken(token);
  if (!payload) return null;

  const session = sessions.get(payload.sid);
  if (!session || session.revokedAt || new Date(session.expiresAt).getTime() <= Date.now()) {
    return null;
  }

  const user = users.get(payload.sub);
  if (!user || session.userId !== user.id) return null;

  return {
    user,
    session,
    actor: { userId: user.id, role: user.role, tier: user.subscriptionTier }
  };
}

function requirePermission(
  req: http.IncomingMessage,
  res: http.ServerResponse,
  permission?: Permission
): { user: UserRecord; session: SessionRecord; actor: AuthActor } | null {
  const ctx = authenticate(req);
  if (!ctx) {
    sendJson(res, 401, { error: "Authentication required" });
    return null;
  }
  if (permission && !hasPermission(ctx.actor, permission)) {
    sendJson(res, 403, { error: "Insufficient permissions" });
    return null;
  }
  return ctx;
}

const server = http.createServer(async (req, res) => {
  if (req.method === "OPTIONS") {
    res.writeHead(204, {
      "Access-Control-Allow-Origin": ALLOWED_ORIGIN,
      "Access-Control-Allow-Credentials": "true",
      "Access-Control-Allow-Methods": "GET,POST,PATCH,DELETE,OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type,Authorization,x-gift-password"
    });
    res.end();
    return;
  }

  const url = new URL(req.url || "/", `http://localhost:${PORT}`);
  const path = url.pathname;
  const ip = getClientIp(req);

  try {
    if (path === "/api/health" && req.method === "GET") {
      return sendJson(res, 200, { ok: true, service: "glyphora-api", timestamp: new Date().toISOString() });
    }

    if (path === "/api/auth/register" && req.method === "POST") {
      const rl = authLimiter.check(`register:${ip}`);
      if (!rl.allowed) {
        return sendJson(res, 429, { error: "Too many attempts" }, { "Retry-After": String(rl.retryAfterSeconds) });
      }
      const body = await readBody(req);
      const email = normalizeEmail(String(body.email || ""));
      if (!isValidEmail(email)) return sendJson(res, 400, { error: "Valid email required" });
      const pw = validatePasswordStrength(String(body.password || ""));
      if (!pw.valid) return sendJson(res, 400, { error: pw.errors[0], details: pw.errors });
      if (usersByEmail.has(email)) return sendJson(res, 409, { error: "Email already registered" });

      const user: UserRecord = {
        id: `usr_${crypto.randomUUID()}`,
        email,
        displayName: String(body.displayName || email.split("@")[0] || "Creator").slice(0, 60),
        passwordHash: hashPassword(String(body.password)),
        role: users.size === 0 ? "admin" : "user",
        subscriptionTier: "free",
        failedLoginAttempts: 0,
        createdAt: new Date().toISOString()
      };
      users.set(user.id, user);
      usersByEmail.set(email, user.id);

      const sessionId = `sess_${crypto.randomUUID()}`;
      const refreshToken = generateSecureToken(32);
      const refreshHash = hashOpaqueToken(refreshToken);
      sessions.set(sessionId, {
        id: sessionId,
        userId: user.id,
        refreshTokenHash: refreshHash,
        expiresAt: new Date(Date.now() + REFRESH_TOKEN_TTL_SECONDS * 1000).toISOString(),
        createdAt: new Date().toISOString()
      });
      sessionsByRefreshHash.set(refreshHash, sessionId);

      const { token: accessToken } = signAccessToken({
        sub: user.id,
        sid: sessionId,
        role: user.role,
        tier: user.subscriptionTier,
        email: user.email
      });

      return sendJson(
        res,
        201,
        {
          user: { id: user.id, email: user.email, displayName: user.displayName, role: user.role, subscriptionTier: user.subscriptionTier },
          accessToken
        },
        { "Set-Cookie": buildAuthCookies(accessToken, refreshToken), "Cache-Control": "no-store" }
      );
    }

    if (path === "/api/auth/login" && req.method === "POST") {
      const rl = authLimiter.check(`login:${ip}`);
      if (!rl.allowed) {
        return sendJson(res, 429, { error: "Too many login attempts" }, { "Retry-After": String(rl.retryAfterSeconds) });
      }
      const body = await readBody(req);
      const email = normalizeEmail(String(body.email || ""));
      const password = String(body.password || "");
      const uid = usersByEmail.get(email);
      const user = uid ? users.get(uid) : undefined;
      if (!user) return sendJson(res, 401, { error: "Invalid email or password" });

      if (user.lockedUntil && new Date(user.lockedUntil).getTime() > Date.now()) {
        return sendJson(res, 423, { error: "Account temporarily locked" });
      }

      if (!verifyPassword(password, user.passwordHash)) {
        user.failedLoginAttempts += 1;
        if (user.failedLoginAttempts >= 5) {
          user.lockedUntil = new Date(Date.now() + 15 * 60_000).toISOString();
        }
        return sendJson(res, 401, { error: "Invalid email or password" });
      }

      user.failedLoginAttempts = 0;
      user.lockedUntil = undefined;

      const sessionId = `sess_${crypto.randomUUID()}`;
      const refreshToken = generateSecureToken(32);
      const refreshHash = hashOpaqueToken(refreshToken);
      sessions.set(sessionId, {
        id: sessionId,
        userId: user.id,
        refreshTokenHash: refreshHash,
        expiresAt: new Date(Date.now() + REFRESH_TOKEN_TTL_SECONDS * 1000).toISOString(),
        createdAt: new Date().toISOString()
      });
      sessionsByRefreshHash.set(refreshHash, sessionId);

      const { token: accessToken } = signAccessToken({
        sub: user.id,
        sid: sessionId,
        role: user.role,
        tier: user.subscriptionTier,
        email: user.email
      });

      return sendJson(
        res,
        200,
        {
          user: { id: user.id, email: user.email, displayName: user.displayName, role: user.role, subscriptionTier: user.subscriptionTier },
          accessToken
        },
        { "Set-Cookie": buildAuthCookies(accessToken, refreshToken), "Cache-Control": "no-store" }
      );
    }

    if (path === "/api/auth/me" && req.method === "GET") {
      const ctx = authenticate(req);
      if (!ctx) return sendJson(res, 200, { authenticated: false, user: null });
      return sendJson(res, 200, {
        authenticated: true,
        user: {
          id: ctx.user.id,
          email: ctx.user.email,
          displayName: ctx.user.displayName,
          role: ctx.user.role,
          subscriptionTier: ctx.user.subscriptionTier,
          entitlements: getEntitlements(ctx.user.subscriptionTier)
        }
      });
    }

    if (path === "/api/auth/logout" && req.method === "POST") {
      const ctx = authenticate(req);
      if (ctx) {
        ctx.session.revokedAt = new Date().toISOString();
        sessionsByRefreshHash.delete(ctx.session.refreshTokenHash);
      }
      return sendJson(
        res,
        200,
        { ok: true },
        {
          "Set-Cookie": [
            `${COOKIE_ACCESS_NAME}=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0`,
            `${COOKIE_REFRESH_NAME}=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0`
          ]
        }
      );
    }

    if (path === "/api/projects" && req.method === "GET") {
      const scope = url.searchParams.get("scope");
      if (scope === "public") {
        return sendJson(res, 200, {
          projects: Array.from(projects.values()).filter((p) => p.visibility === "public")
        });
      }
      const ctx = requirePermission(req, res, "project:read");
      if (!ctx) return;
      return sendJson(res, 200, {
        projects: Array.from(projects.values()).filter((p) => canAccessProject(ctx.actor, p))
      });
    }

    if (path === "/api/projects" && req.method === "POST") {
      const ctx = requirePermission(req, res, "project:write");
      if (!ctx) return;
      const body = await readBody(req);
      if (!body.title || !body.configuration) {
        return sendJson(res, 400, { error: "title and configuration are required" });
      }
      const id = `proj_${crypto.randomUUID()}`;
      const record: ProjectRecord = {
        id,
        userId: ctx.user.id,
        title: String(body.title).slice(0, 120),
        visibility: body.visibility === "public" ? "public" : "private",
        configuration: body.configuration as Record<string, unknown>,
        createdAt: new Date().toISOString()
      };
      projects.set(id, record);
      return sendJson(res, 201, { project: record });
    }

    if (path.startsWith("/api/projects/")) {
      const id = path.replace("/api/projects/", "");
      const project = projects.get(id);
      if (!project) return sendJson(res, 404, { error: "Project not found" });
      if (req.method === "GET") {
        const ctx = authenticate(req);
        if (!canAccessProject(ctx?.actor, project)) {
          return sendJson(res, ctx ? 403 : 401, { error: ctx ? "Forbidden" : "Authentication required" });
        }
        return sendJson(res, 200, { project });
      }
      if (req.method === "DELETE") {
        const ctx = requirePermission(req, res, "project:delete");
        if (!ctx) return;
        if (!canMutateProject(ctx.actor, project)) return sendJson(res, 403, { error: "Forbidden" });
        projects.delete(id);
        return sendJson(res, 200, { ok: true });
      }
    }

    if (path === "/api/shares" && req.method === "POST") {
      const ctx = requirePermission(req, res, "share:create");
      if (!ctx) return;
      const body = await readBody(req);
      if (!body.dedication) return sendJson(res, 400, { error: "dedication is required" });
      const token = crypto.randomBytes(18).toString("base64url");
      const tokenHash = hashValue(token);
      const id = `gift_${crypto.randomUUID()}`;
      shares.set(tokenHash, {
        id,
        ownerUserId: ctx.user.id,
        tokenHash,
        recipientName: String(body.recipientName || "Friend").slice(0, 80),
        senderName: String(body.senderName || ctx.user.displayName).slice(0, 80),
        dedication: String(body.dedication).slice(0, 600),
        revealId: String(body.revealId || "roseBloom"),
        themeId: String(body.themeId || "original"),
        passwordHash: body.password ? hashPassword(String(body.password)) : undefined,
        snapshotSvg: body.snapshotSvg ? String(body.snapshotSvg).slice(0, 450_000) : undefined,
        createdAt: new Date().toISOString()
      });
      return sendJson(res, 201, { id, token, shareUrl: `/gift/${token}` });
    }

    if (path.startsWith("/api/shares/")) {
      const token = path.replace("/api/shares/", "");
      const tokenHash = hashValue(token);
      const share = shares.get(tokenHash);
      if (req.method === "DELETE") {
        const ctx = requirePermission(req, res, "share:revoke");
        if (!ctx) return;
        if (!share) return sendJson(res, 404, { error: "Not found" });
        if (!canRevokeShare(ctx.actor, share)) return sendJson(res, 403, { error: "Forbidden" });
        share.revokedAt = new Date().toISOString();
        return sendJson(res, 200, { ok: true });
      }
      if (req.method === "GET") {
        if (!share || share.revokedAt) return sendJson(res, 404, { error: "Gift link not found" });
        if (share.passwordHash) {
          const rl = shareUnlockLimiter.check(`share:${ip}:${tokenHash}`);
          if (!rl.allowed) {
            return sendJson(res, 429, { error: "Too many attempts" }, { "Retry-After": String(rl.retryAfterSeconds) });
          }
          const pwd = String(req.headers["x-gift-password"] || "");
          if (!verifyPassword(pwd, share.passwordHash, { allowLegacySha256: true })) {
            return sendJson(res, 401, { error: "Password required", passwordRequired: true });
          }
        }
        return sendJson(res, 200, {
          gift: {
            id: share.id,
            recipientName: share.recipientName,
            senderName: share.senderName,
            dedication: share.dedication,
            revealId: share.revealId,
            themeId: share.themeId,
            createdAt: share.createdAt,
            snapshotSvg: share.snapshotSvg
          }
        });
      }
    }

    if (path === "/api/gallery" && req.method === "GET") {
      return sendJson(res, 200, { items: gallery });
    }

    if (path === "/api/billing/checkout" && req.method === "GET") {
      const ctx = requirePermission(req, res, "billing:manage");
      if (!ctx) return;
      return sendJson(res, 200, {
        tier: ctx.user.subscriptionTier,
        entitlements: getEntitlements(ctx.user.subscriptionTier)
      });
    }

    if (path === "/api/billing/checkout" && req.method === "POST") {
      const ctx = requirePermission(req, res, "billing:manage");
      if (!ctx) return;
      const body = await readBody(req);
      if (body.tier === "free" || body.tier === "pro" || body.tier === "studio") {
        ctx.user.subscriptionTier = body.tier;
        return sendJson(res, 200, {
          ok: true,
          tier: ctx.user.subscriptionTier,
          entitlements: getEntitlements(ctx.user.subscriptionTier)
        });
      }
      return sendJson(res, 400, { error: "Invalid tier" });
    }

    sendJson(res, 404, { error: "Not found" });
  } catch {
    sendJson(res, 400, { error: "Malformed request" });
  }
});

server.listen(PORT, () => {
  console.log(`Glyphora API listening on http://localhost:${PORT}`);
});
