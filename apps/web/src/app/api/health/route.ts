import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    ok: true,
    service: "living-ascii-studio",
    timestamp: new Date().toISOString()
  });
}
