import { NextRequest, NextResponse } from "next/server";
import { memoryStore } from "@/lib/serverStore";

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
      id: `gal_${Date.now().toString(36)}`,
      title: String(body.title).slice(0, 80),
      author: String(body.author || "Creator").slice(0, 40),
      category: body.category || "portrait",
      themeName: String(body.themeName || "Original Color").slice(0, 40),
      likes: 1,
      revealId: String(body.revealId || "roseBloom"),
      publishedAt: new Date().toISOString()
    };
    memoryStore.gallery.unshift(item);
    return NextResponse.json({ item }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
}
