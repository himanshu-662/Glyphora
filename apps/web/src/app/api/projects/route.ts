import { NextRequest, NextResponse } from "next/server";
import { memoryStore } from "@/lib/serverStore";

export async function GET() {
  return NextResponse.json({
    projects: Array.from(memoryStore.projects.values())
  });
}

export async function POST(req: NextRequest) {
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
    const id = `proj_${Date.now().toString(36)}`;
    const now = new Date().toISOString();
    const project = {
      id,
      userId: "local-session-user",
      title: String(body.title).slice(0, 120),
      description: body.description ? String(body.description).slice(0, 500) : undefined,
      visibility: body.visibility === "public" ? ("public" as const) : ("private" as const),
      configuration: body.configuration,
      createdAt: now,
      updatedAt: now
    };
    memoryStore.projects.set(id, project);
    return NextResponse.json({ project }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }
}
