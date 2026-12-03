import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { getClientIp, requireAuth } from "@/lib/authServer";
import { memoryStore, recordAuditLog } from "@/lib/serverStore";

export async function GET(req: NextRequest) {
  const category = req.nextUrl.searchParams.get("category");
  const q = (req.nextUrl.searchParams.get("q") || "").toLowerCase();
  let items = memoryStore.gallery;
  if (category && category !== "all") {
    items = items.filter((i) => i.category === category);
  }
  if (q) {
    items = items.filter(
      (i) => i.title.toLowerCase().includes(q) || i.themeName.toLowerCase().includes(q)
    );
  }
  return NextResponse.json({ items });
}

export async function POST(req: NextRequest) {
  const auth = requireAuth(req, "gallery:publish");
  if ("error" in auth) return auth.error;

  try {
    const body = (await req.json()) as {
      title?: string;
      author?: string;
      category?: "romantic" | "cyber" | "portrait" | "retro";
      themeName?: string;
      revealId?: string;
    };
    if (!body.title) {
      return NextResponse.json({ error: "title is required" }, { status: 400 });
    }
    const item = {
      id: `gal_${crypto.randomUUID()}`,
      userId: auth.ctx.user.id,
      title: String(body.title).slice(0, 80),
      author: String(body.author || auth.ctx.user.displayName || "Creator").slice(0, 40),
      category: body.category || "portrait",
      themeName: String(body.themeName || "Original Color").slice(0, 40),
      likes: 1,
      revealId: String(body.revealId || "roseBloom"),
      publishedAt: new Date().toISOString()
    };
    memoryStore.gallery.unshift(item);

    recordAuditLog({
      userId: auth.ctx.user.id,
      action: "gallery.published",
      target: item.id,
      ipAddress: getClientIp(req)
    });

    return NextResponse.json({ item }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
}
