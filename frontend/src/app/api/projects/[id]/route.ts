import { NextRequest, NextResponse } from "next/server";
import { canAccessProject, canMutateProject } from "@living-ascii/auth";
import { getAuthenticatedContext, getClientIp, requireAuth } from "@/lib/authServer";
import { memoryStore, recordAuditLog } from "@/lib/serverStore";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const project = memoryStore.projects.get(id);
  if (!project) {
    return NextResponse.json({ error: "Project not found" }, { status: 404 });
  }

  const ctx = getAuthenticatedContext(req);
  if (!canAccessProject(ctx?.actor, project)) {
    return NextResponse.json(
      { error: ctx ? "Forbidden" : "Authentication required" },
      { status: ctx ? 403 : 401 }
    );
  }

  return NextResponse.json({ project });
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = requireAuth(req, "project:write");
  if ("error" in auth) return auth.error;

  const { id } = await context.params;
  const project = memoryStore.projects.get(id);
  if (!project) {
    return NextResponse.json({ error: "Project not found" }, { status: 404 });
  }

  if (!canMutateProject(auth.ctx.actor, project)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const body = (await req.json()) as {
      title?: string;
      description?: string;
      visibility?: "private" | "public";
      configuration?: Record<string, unknown>;
    };
    if (body.title !== undefined) project.title = String(body.title).slice(0, 120);
    if (body.description !== undefined) project.description = String(body.description).slice(0, 500);
    if (body.visibility === "private" || body.visibility === "public") {
      project.visibility = body.visibility;
    }
    if (body.configuration !== undefined) project.configuration = body.configuration;
    project.updatedAt = new Date().toISOString();

    return NextResponse.json({ project });
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = requireAuth(req, "project:delete");
  if ("error" in auth) return auth.error;

  const { id } = await context.params;
  const project = memoryStore.projects.get(id);
  if (!project) {
    return NextResponse.json({ error: "Project not found" }, { status: 404 });
  }

  if (!canMutateProject(auth.ctx.actor, project)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  memoryStore.projects.delete(id);
  recordAuditLog({
    userId: auth.ctx.user.id,
    action: "project.deleted",
    target: id,
    ipAddress: getClientIp(req)
  });

  return NextResponse.json({ ok: true });
}
