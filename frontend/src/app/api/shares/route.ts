import { NextRequest, NextResponse } from "next/server";
import { generateShareToken, hashToken, memoryStore } from "@/lib/serverStore";
import type { RevealId } from "@living-ascii/shared-types";

export async function POST(req: NextRequest) {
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
    const id = `gift_${Date.now().toString(36)}`;
    const now = new Date();
    const expiresAt = body.expiresInDays
      ? new Date(now.getTime() + body.expiresInDays * 86400_000).toISOString()
      : undefined;

    memoryStore.shares.set(tokenHash, {
      id,
      tokenHash,
      recipientName: String(body.recipientName || "Someone Special").slice(0, 80),
      senderName: String(body.senderName || "A Friend").slice(0, 80),
      dedication: String(body.dedication).slice(0, 600),
      revealId: body.revealId || "roseBloom",
      themeId: body.themeId || "rose-gold",
      createdAt: now.toISOString(),
      expiresAt,
      hasPassword: Boolean(body.password),
      passwordHash: body.password ? hashToken(body.password) : undefined,
      snapshotSvg: body.snapshotSvg ? String(body.snapshotSvg).slice(0, 450_000) : undefined
    });

    return NextResponse.json({ id, token, shareUrl: `/gift/${token}` }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}
