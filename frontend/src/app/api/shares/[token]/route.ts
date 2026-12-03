import { NextRequest, NextResponse } from "next/server";
import { canRevokeShare, verifyPassword } from "@living-ascii/auth";
import { getClientIp, requireAuth, shareUnlockRateLimiter } from "@/lib/authServer";
import { hashToken, memoryStore, recordAuditLog } from "@/lib/serverStore";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ token: string }> }
) {
  const { token } = await context.params;
  const tokenHash = hashToken(token);
  const share = memoryStore.shares.get(tokenHash);

  if (!share || share.revokedAt) {
    return NextResponse.json({ error: "Gift link not found or revoked" }, { status: 404 });
  }
  if (share.expiresAt && new Date(share.expiresAt).getTime() < Date.now()) {
    return NextResponse.json({ error: "Gift link has expired" }, { status: 410 });
  }

  if (share.passwordHash) {
    const ip = getClientIp(req);
    const rl = shareUnlockRateLimiter.check(`share:${ip}:${tokenHash}`);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: "Too many password attempts. Try again shortly." },
        { status: 429, headers: { "Retry-After": String(rl.retryAfterSeconds) } }
      );
    }

    const providedPassword = req.headers.get("x-gift-password") || "";
    if (!verifyPassword(providedPassword, share.passwordHash, { allowLegacySha256: true })) {
      return NextResponse.json(
        { error: "Password required", passwordRequired: true },
        { status: 401 }
      );
    }
  }

  return NextResponse.json({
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

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ token: string }> }
) {
  const auth = requireAuth(req, "share:revoke");
  if ("error" in auth) return auth.error;

  const { token } = await context.params;
  const tokenHash = hashToken(token);
  const share = memoryStore.shares.get(tokenHash);
  if (!share) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  if (!canRevokeShare(auth.ctx.actor, share)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  share.revokedAt = new Date().toISOString();
  recordAuditLog({
    userId: auth.ctx.user.id,
    action: "share.revoked",
    target: share.id,
    ipAddress: getClientIp(req)
  });

  return NextResponse.json({ ok: true });
}
