import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { hashPassword } from "@living-ascii/auth";
import { getClientIp, requireAuth } from "@/lib/authServer";
import { generateShareToken, hashToken, memoryStore, recordAuditLog } from "@/lib/serverStore";
import type { RevealId } from "@living-ascii/shared-types";

export async function POST(req: NextRequest) {
  const auth = requireAuth(req, "share:create");
  if ("error" in auth) return auth.error;

  try {
    const body = (await req.json()) as {
      recipientName?: string;
      senderName?: string;
      dedication?: string;
      revealId?: RevealId;
      themeId?: string;
      password?: string;
      expiresInDays?: number;
      snapshotSvg?: string;
    };

    if (!body.dedication) {
      return NextResponse.json({ error: "dedication is required" }, { status: 400 });
    }

    const token = generateShareToken();
    const tokenHash = hashToken(token);
    const id = `gift_${crypto.randomUUID()}`;
    const now = new Date();
    const expiresDays = body.expiresInDays ? Math.min(365, Math.max(1, Number(body.expiresInDays))) : undefined;
    const expiresAt = expiresDays
      ? new Date(now.getTime() + expiresDays * 86400_000).toISOString()
      : undefined;

    memoryStore.shares.set(tokenHash, {
      id,
      ownerUserId: auth.ctx.user.id,
      tokenHash,
      recipientName: String(body.recipientName || "Someone Special").slice(0, 80),
      senderName: String(body.senderName || auth.ctx.user.displayName || "A Friend").slice(0, 80),
      dedication: String(body.dedication).slice(0, 600),
      revealId: body.revealId || "roseBloom",
      themeId: body.themeId || "rose-gold",
      createdAt: now.toISOString(),
      expiresAt,
      hasPassword: Boolean(body.password),
      passwordHash: body.password ? hashPassword(String(body.password)) : undefined,
      snapshotSvg: body.snapshotSvg ? String(body.snapshotSvg).slice(0, 450_000) : undefined
    });

    recordAuditLog({
      userId: auth.ctx.user.id,
      action: "share.created",
      target: id,
      ipAddress: getClientIp(req)
    });

    return NextResponse.json({ id, token, shareUrl: `/gift/${token}` }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}
