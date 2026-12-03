import { NextRequest, NextResponse } from "next/server";
import { COOKIE_REFRESH_NAME, hashOpaqueToken } from "@living-ascii/auth";
import {
  clearAuthCookies,
  enforceCsrf,
  getAuthenticatedContext,
  getClientIp
} from "@/lib/authServer";
import { memoryStore, recordAuditLog } from "@/lib/serverStore";

export async function POST(req: NextRequest) {
  const csrfError = enforceCsrf(req);
  if (csrfError) return csrfError;

  const ctx = getAuthenticatedContext(req);
  if (ctx) {
    ctx.session.revokedAt = new Date().toISOString();
    memoryStore.sessionsByRefreshHash.delete(ctx.session.refreshTokenHash);
    recordAuditLog({
      userId: ctx.user.id,
      action: "auth.logout",
      ipAddress: getClientIp(req)
    });
  } else {
    const refreshCookie = req.cookies.get(COOKIE_REFRESH_NAME)?.value;
    if (refreshCookie) {
      const sid = memoryStore.sessionsByRefreshHash.get(hashOpaqueToken(refreshCookie));
      if (sid) {
        const session = memoryStore.sessions.get(sid);
        if (session) session.revokedAt = new Date().toISOString();
        memoryStore.sessionsByRefreshHash.delete(hashOpaqueToken(refreshCookie));
      }
    }
  }

  const res = NextResponse.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
  clearAuthCookies(res);
  return res;
}
