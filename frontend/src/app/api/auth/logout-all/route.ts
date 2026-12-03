import { NextRequest, NextResponse } from "next/server";
import {
  clearAuthCookies,
  getClientIp,
  requireAuth
} from "@/lib/authServer";
import { memoryStore, recordAuditLog } from "@/lib/serverStore";

export async function POST(req: NextRequest) {
  const auth = requireAuth(req);
  if ("error" in auth) return auth.error;

  const now = new Date().toISOString();
  let revokedCount = 0;
  for (const session of memoryStore.sessions.values()) {
    if (session.userId === auth.ctx.user.id && !session.revokedAt) {
      session.revokedAt = now;
      memoryStore.sessionsByRefreshHash.delete(session.refreshTokenHash);
      revokedCount += 1;
    }
  }

  recordAuditLog({
    userId: auth.ctx.user.id,
    action: "auth.logout_all",
    ipAddress: getClientIp(req),
    metadata: { revokedCount }
  });

  const res = NextResponse.json(
    { ok: true, revokedCount },
    { headers: { "Cache-Control": "no-store" } }
  );
  clearAuthCookies(res);
  return res;
}
