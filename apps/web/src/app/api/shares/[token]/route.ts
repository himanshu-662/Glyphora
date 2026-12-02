import { NextRequest, NextResponse } from "next/server";
import { hashToken, memoryStore } from "@/lib/serverStore";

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

  const providedPassword = req.headers.get("x-gift-password") || "";
  if (share.passwordHash && hashToken(providedPassword) !== share.passwordHash) {
    return NextResponse.json({ error: "Password required", passwordRequired: true }, { status: 401 });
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
  _req: NextRequest,
  context: { params: Promise<{ token: string }> }
) {
  const { token } = await context.params;
  const tokenHash = hashToken(token);
  const share = memoryStore.shares.get(tokenHash);
  if (!share) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  share.revokedAt = new Date().toISOString();
  return NextResponse.json({ ok: true });
}
