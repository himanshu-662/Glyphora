import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedContext, sanitizeUser } from "@/lib/authServer";

export async function GET(req: NextRequest) {
  const ctx = getAuthenticatedContext(req);
  if (!ctx) {
    return NextResponse.json(
      { authenticated: false, user: null },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
  }

  return NextResponse.json(
    {
      authenticated: true,
      user: sanitizeUser(ctx.user),
      sessionId: ctx.session.id
    },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
}
