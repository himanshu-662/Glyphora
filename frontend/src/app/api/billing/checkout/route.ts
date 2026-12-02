import { NextRequest, NextResponse } from "next/server";
import { memoryStore } from "@/lib/serverStore";

export async function GET() {
  return NextResponse.json({
    tier: memoryStore.subscriptionTier,
    entitlements: {
      localStudio: true,
      highResExports: memoryStore.subscriptionTier !== "free",
      customEmbeds: memoryStore.subscriptionTier !== "free",
      cloudProjects: memoryStore.subscriptionTier !== "free",
      commercialRights: memoryStore.subscriptionTier === "studio"
    }
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as { tier?: "free" | "pro" | "studio" };
    if (!body.tier || !["free", "pro", "studio"].includes(body.tier)) {
      return NextResponse.json({ error: "Invalid tier" }, { status: 400 });
    }
    memoryStore.subscriptionTier = body.tier;
    return NextResponse.json({
      ok: true,
      tier: memoryStore.subscriptionTier,
      note: "Local checkout simulation active; configure STRIPE_SECRET_KEY for live billing."
    });
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}
