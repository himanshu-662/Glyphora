import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { getEntitlements } from "@living-ascii/auth";
import { getAuthenticatedContext, getClientIp, requireAuth } from "@/lib/authServer";
import { memoryStore, recordAuditLog } from "@/lib/serverStore";

export async function GET(req: NextRequest) {
  const scope = req.nextUrl.searchParams.get("scope");
  const ctx = getAuthenticatedContext(req);

  if (scope === "public") {
    const publicProjects = Array.from(memoryStore.projects.values()).filter(
      (p) => p.visibility === "public"
    );
    return NextResponse.json({ projects: publicProjects });
  }

  if (!ctx) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }

  const userProjects = Array.from(memoryStore.projects.values()).filter(
    (p) => p.userId === ctx.user.id || (ctx.user.role === "admin" && scope === "all")
  );
  return NextResponse.json({ projects: userProjects });
}

export async function POST(req: NextRequest) {
  const auth = requireAuth(req, "project:write");
  if ("error" in auth) return auth.error;

  try {
    const body = (await req.json()) as {
      title?: string;
      description?: string;
      visibility?: "private" | "public";
      configuration?: Record<string, unknown>;
    };
    if (!body.title || !body.configuration) {
      return NextResponse.json({ error: "title and configuration are required" }, { status: 400 });
    }

    const entitlements = getEntitlements(auth.ctx.user.subscriptionTier);
    const existingCount = Array.from(memoryStore.projects.values()).filter(
      (p) => p.userId === auth.ctx.user.id
    ).length;

    if (existingCount >= entitlements.maxCloudProjects) {
      return NextResponse.json(
        {
          error: `Project limit (${entitlements.maxCloudProjects}) reached for your ${auth.ctx.user.subscriptionTier} plan.`
        },
        { status: 403 }
      );
    }

    const id = `proj_${crypto.randomUUID()}`;
    const now = new Date().toISOString();
    const project = {
      id,
      userId: auth.ctx.user.id,
      title: String(body.title).slice(0, 120),
      description: body.description ? String(body.description).slice(0, 500) : undefined,
      visibility: body.visibility === "public" ? ("public" as const) : ("private" as const),
      configuration: body.configuration,
      createdAt: now,
      updatedAt: now
    };
    memoryStore.projects.set(id, project);

    recordAuditLog({
      userId: auth.ctx.user.id,
      action: "project.created",
      target: id,
      ipAddress: getClientIp(req)
    });

    return NextResponse.json({ project }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }
}
