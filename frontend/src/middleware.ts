import { NextRequest, NextResponse } from "next/server";
import { COOKIE_ACCESS_NAME, COOKIE_REFRESH_NAME, isCsrfSafe } from "@living-ascii/auth/security";

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Enforce CSRF check on state-changing API routes
  if (pathname.startsWith("/api/")) {
    const safe = isCsrfSafe({
      method: req.method,
      origin: req.headers.get("origin"),
      referer: req.headers.get("referer"),
      host: req.headers.get("host"),
      authorization: req.headers.get("authorization")
    });
    if (!safe) {
      return NextResponse.json({ error: "CSRF validation failed" }, { status: 403 });
    }
  }

  // Redirect unauthenticated users away from protected account/admin pages
  if (pathname.startsWith("/account") || pathname.startsWith("/admin")) {
    const hasAccess = req.cookies.has(COOKIE_ACCESS_NAME);
    const hasRefresh = req.cookies.has(COOKIE_REFRESH_NAME);
    if (!hasAccess && !hasRefresh) {
      const loginUrl = new URL("/login", req.url);
      loginUrl.searchParams.set("next", pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  const res = NextResponse.next();
  res.headers.set("X-Content-Type-Options", "nosniff");
  res.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  res.headers.set("X-DNS-Prefetch-Control", "off");
  if (!pathname.startsWith("/gift/")) {
    res.headers.set("X-Frame-Options", "DENY");
  }
  return res;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|brand/|demos/).*)"]
};
