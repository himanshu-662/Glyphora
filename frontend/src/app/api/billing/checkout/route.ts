import { NextRequest, NextResponse } from "next/server";
import { getEntitlements, signAccessToken } from "@living-ascii/auth";
import {
  getClientIp,
  requireAuth,
  sanitizeUser,
  setAuthCookies
} from "@/lib/authServer";
import { recordAuditLog } from "@/lib/serverStore";

export async function GET(req: NextRequest) {
  const auth = requireAuth(req, "billing:manage");
  if ("error" in auth) return auth.error;

  const tier = auth.ctx.user.subscriptionTier;
  return NextResponse.json({
    tier,
    entitlements: getEntitlements(tier)
  });
}

export async function POST(req: NextRequest) {
  const auth = requireAuth(req, "billing:manage");
  if ("error" in auth) return auth.error;

  try {
    const body = (await req.json()) as { tier?: "free" | "pro" | "studio" };
    if (!body.tier || !["free", "pro", "studio"].includes(body.tier)) {
      return NextResponse.json({ error: "Invalid tier" }, { status: 400 });
    }

    const previousTier = auth.ctx.user.subscriptionTier;
    auth.ctx.user.subscriptionTier = body.tier;
    auth.ctx.user.updatedAt = new Date().toISOString();

    recordAuditLog({
      userId: auth.ctx.user.id,
      action: "billing.tier_updated",
      ipAddress: getClientIp(req),
      metadata: { previousTier, newTier: body.tier }
    });

    // Re-issue access token with updated tier claim
    const { token: accessToken } = signAccessToken({
      sub: auth.ctx.user.id,
      sid: auth.ctx.session.id,
      role: auth.ctx.user.role,
      tier: auth.ctx.user.subscriptionTier,
      email: auth.ctx.user.email
    });

    const res = NextResponse.json({
      ok: true,
      tier: auth.ctx.user.subscriptionTier,
      entitlements: getEntitlements(auth.ctx.user.subscriptionTier),
      user: sanitizeUser(auth.ctx.user),
      note: "Local checkout simulation active; configure STRIPE_SECRET_KEY for live billing."
    });
    // Preserve existing refresh cookie while updating access cookie
    const refreshCookie = req.cookies.get("glyphora_refresh")?.value;
    if (refreshCookie) {
      setAuthCookies(res, accessToken, refreshCookie);
    }
    return res;
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}
