import { NextRequest, NextResponse } from "next/server";
import type { UserRole } from "@living-ascii/auth";
import { getClientIp, requireAuth, sanitizeUser } from "@/lib/authServer";
import { memoryStore, recordAuditLog } from "@/lib/serverStore";

const VALID_ROLES: UserRole[] = ["user", "creator", "moderator", "admin"];

export async function GET(req: NextRequest) {
  const auth = requireAuth(req, "admin:users");
  if ("error" in auth) return auth.error;

  return NextResponse.json({
    users: Array.from(memoryStore.users.values()).map(sanitizeUser)
  });
}

export async function PATCH(req: NextRequest) {
  const auth = requireAuth(req, "admin:users");
  if ("error" in auth) return auth.error;

  try {
    const body = (await req.json()) as { userId?: string; role?: UserRole };
    if (!body.userId || !body.role || !VALID_ROLES.includes(body.role)) {
      return NextResponse.json({ error: "Valid userId and role are required" }, { status: 400 });
    }

    const target = memoryStore.users.get(body.userId);
    if (!target) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    target.role = body.role;
    target.updatedAt = new Date().toISOString();

    recordAuditLog({
      userId: auth.ctx.user.id,
      action: "admin.role_updated",
      target: target.id,
      ipAddress: getClientIp(req),
      metadata: { newRole: body.role }
    });

    return NextResponse.json({ user: sanitizeUser(target) });
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }
}
