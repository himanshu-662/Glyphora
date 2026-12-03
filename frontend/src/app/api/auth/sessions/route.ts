import { NextRequest, NextResponse } from "next/server";
import { getClientIp, requireAuth } from "@/lib/authServer";
import { memoryStore, recordAuditLog } from "@/lib/serverStore";

export async function GET(req: NextRequest) {
  const auth = requireAuth(req);
  if ("error" in auth) return auth.error;

  const sessions = Array.from(memoryStore.sessions.values())
    .filter((s) => s.userId === auth.ctx.user.id && !s.revokedAt)
    .map((s) => ({
      id: s.id,
      userAgent: s.userAgent,
      ipAddress: s.ipAddress,
      createdAt: s.createdAt,
      lastUsedAt: s.lastUsedAt,
      expiresAt: s.expiresAt,
      current: s.id === auth.ctx.session.id
    }));

  return NextResponse.json({ sessions }, { headers: { "Cache-Control": "no-store" } });
}

export async function DELETE(req: NextRequest) {
  const auth = requireAuth(req);
  if ("error" in auth) return auth.error;

  const sessionId = req.nextUrl.searchParams.get("sessionId");
  if (!sessionId) {
    return NextResponse.json({ error: "sessionId is required" }, { status: 400 });
  }

  const target = memoryStore.sessions.get(sessionId);
  if (!target || target.userId !== auth.ctx.user.id) {
    return NextResponse.json({ error: "Session not found" }, { status: 404 });
  }

  target.revokedAt = new Date().toISOString();
  memoryStore.sessionsByRefreshHash.delete(target.refreshTokenHash);

  recordAuditLog({
    userId: auth.ctx.user.id,
    action: "auth.session_revoked",
    target: sessionId,
    ipAddress: getClientIp(req)
  });

  return NextResponse.json({ ok: true });
}
