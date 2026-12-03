import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/authServer";
import { memoryStore } from "@/lib/serverStore";

export async function GET(req: NextRequest) {
  const auth = requireAuth(req, "admin:audit");
  if ("error" in auth) return auth.error;

  const limit = Math.min(200, Math.max(1, Number(req.nextUrl.searchParams.get("limit") || 50)));
  return NextResponse.json({
    logs: memoryStore.auditLogs.slice(0, limit)
  });
}
