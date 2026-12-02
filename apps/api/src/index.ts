import http from "http";
import crypto from "crypto";

const PORT = Number(process.env.API_PORT || 4000);
const ALLOWED_ORIGIN = process.env.CORS_ORIGIN || "*";

interface ProjectRecord {
  id: string;
  title: string;
  visibility: "private" | "public";
  configuration: Record<string, unknown>;
  createdAt: string;
}

interface ShareRecord {
  id: string;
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

const projects = new Map<string, ProjectRecord>();
const shares = new Map<string, ShareRecord>();
let subscriptionTier: "free" | "pro" | "studio" = "free";

const gallery = [
  { id: "gal-1", title: "Cyberpunk Studio", author: "Glyphora", category: "cyber", themeName: "Original Color", revealId: "cinematic" },
  { id: "gal-2", title: "Golden Hour Muse", author: "Glyphora", category: "romantic", themeName: "Original Color", revealId: "roseBloom" },
  { id: "gal-3", title: "Amber Retro", author: "Glyphora", category: "retro", themeName: "Amber CRT", revealId: "vortexSpiral" }
];

function hashValue(v: string): string {
  return crypto.createHash("sha256").update(v).digest("hex");
}

function sendJson(res: http.ServerResponse, status: number, body: unknown): void {
  res.writeHead(status, {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": ALLOWED_ORIGIN,
    "Access-Control-Allow-Methods": "GET,POST,DELETE,OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type,x-gift-password"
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

const server = http.createServer(async (req, res) => {
  if (req.method === "OPTIONS") {
    res.writeHead(204, {
      "Access-Control-Allow-Origin": ALLOWED_ORIGIN,
      "Access-Control-Allow-Methods": "GET,POST,DELETE,OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type,x-gift-password"
    });
    res.end();
    return;
  }

  const url = new URL(req.url || "/", `http://localhost:${PORT}`);
  const path = url.pathname;

  try {
    if (path === "/api/health" && req.method === "GET") {
      return sendJson(res, 200, { ok: true, service: "glyphora-api", timestamp: new Date().toISOString() });
    }

    if (path === "/api/projects" && req.method === "GET") {
      return sendJson(res, 200, { projects: Array.from(projects.values()) });
    }

    if (path === "/api/projects" && req.method === "POST") {
      const body = await readBody(req);
      if (!body.title || !body.configuration) {
        return sendJson(res, 400, { error: "title and configuration are required" });
      }
      const id = `proj_${Date.now().toString(36)}`;
      const record: ProjectRecord = {
        id,
        title: String(body.title).slice(0, 120),
        visibility: body.visibility === "public" ? "public" : "private",
        configuration: body.configuration as Record<string, unknown>,
        createdAt: new Date().toISOString()
      };
      projects.set(id, record);
      return sendJson(res, 201, { project: record });
    }

    if (path === "/api/shares" && req.method === "POST") {
      const body = await readBody(req);
      if (!body.dedication) return sendJson(res, 400, { error: "dedication is required" });
      const token = crypto.randomBytes(18).toString("base64url");
      const tokenHash = hashValue(token);
      const id = `gift_${Date.now().toString(36)}`;
      shares.set(tokenHash, {
        id,
        tokenHash,
        recipientName: String(body.recipientName || "Friend").slice(0, 80),
        senderName: String(body.senderName || "Someone").slice(0, 80),
        dedication: String(body.dedication).slice(0, 600),
        revealId: String(body.revealId || "roseBloom"),
        themeId: String(body.themeId || "original"),
        passwordHash: body.password ? hashValue(String(body.password)) : undefined,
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
        if (!share) return sendJson(res, 404, { error: "Not found" });
        share.revokedAt = new Date().toISOString();
        return sendJson(res, 200, { ok: true });
      }
      if (req.method === "GET") {
        if (!share || share.revokedAt) return sendJson(res, 404, { error: "Gift link not found" });
        const pwd = String(req.headers["x-gift-password"] || "");
        if (share.passwordHash && hashValue(pwd) !== share.passwordHash) {
          return sendJson(res, 401, { error: "Password required", passwordRequired: true });
        }
        return sendJson(res, 200, { gift: share });
      }
    }

    if (path === "/api/gallery" && req.method === "GET") {
      return sendJson(res, 200, { items: gallery });
    }

    if (path === "/api/billing/checkout" && req.method === "GET") {
      return sendJson(res, 200, { tier: subscriptionTier });
    }

    if (path === "/api/billing/checkout" && req.method === "POST") {
      const body = await readBody(req);
      if (body.tier === "free" || body.tier === "pro" || body.tier === "studio") {
        subscriptionTier = body.tier;
        return sendJson(res, 200, { ok: true, tier: subscriptionTier });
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
