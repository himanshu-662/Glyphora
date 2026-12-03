import { NextRequest, NextResponse } from "next/server";
import { canDeleteGalleryItem } from "@living-ascii/auth";
import { getClientIp, requireAuth } from "@/lib/authServer";
import { memoryStore, recordAuditLog } from "@/lib/serverStore";

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = requireAuth(req);
  if ("error" in auth) return auth.error;

  const { id } = await context.params;
  const idx = memoryStore.gallery.findIndex((i) => i.id === id);
  if (idx === -1) {
    return NextResponse.json({ error: "Gallery item not found" }, { status: 404 });
  }

  const item = memoryStore.gallery[idx]!;
  if (!canDeleteGalleryItem(auth.ctx.actor, item)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  memoryStore.gallery.splice(idx, 1);
  recordAuditLog({
    userId: auth.ctx.user.id,
    action: "gallery.deleted",
    target: id,
    ipAddress: getClientIp(req)
  });

  return NextResponse.json({ ok: true });
}
