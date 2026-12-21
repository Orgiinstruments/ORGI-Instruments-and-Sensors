import { getToken } from "next-auth/jwt";
import { NextResponse } from "next/server";

export default async function middleware(req) {
  const { pathname } = req.nextUrl;

  // Always pass verified pathname header to Server Components (strip any spoofed client value)
  const requestHeaders = new Headers(req.headers);
  requestHeaders.set("x-pathname", pathname);

  // ALWAYS allow /staff/login, /admin/login, /auth/login, and /auth/register to open directly
  // so switching between Admin and Staff portals never bounces unexpectedly.
  if (
    pathname === "/admin/login" ||
    pathname === "/staff/login" ||
    pathname === "/auth/login" ||
    pathname === "/auth/register"
  ) {
    return NextResponse.next({ request: { headers: requestHeaders } });
  }

  const secret = process.env.NEXTAUTH_SECRET || process.env.AUTH_SECRET;
  const token = secret ? await getToken({ req, secret }) : null;
  const activeToken = token && !token.revoked && token.role ? token : null;
  const isOwnerAdmin =
    activeToken?.role === "ADMIN" &&
    activeToken?.email?.toLowerCase() === "jkporgi@gmail.com";

  const isApiRoute = pathname.startsWith("/api/");

  // Protect /staff/* routes (except /staff/login handled above)
  if (pathname.startsWith("/staff")) {
    if (!activeToken) {
      return NextResponse.redirect(new URL("/staff/login?callbackUrl=/staff/dashboard", req.url));
    }
    if (activeToken.role === "CUSTOMER") {
      return NextResponse.redirect(new URL("/portal", req.url));
    }
    return NextResponse.next({ request: { headers: requestHeaders } });
  }

  // Strict single-admin protection for /admin and /api/admin (jkporgi@gmail.com ONLY)
  if (pathname.startsWith("/admin") || pathname.startsWith("/api/admin")) {
    if (!activeToken) {
      if (isApiRoute) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      return NextResponse.redirect(new URL("/admin/login", req.url));
    }
    if (activeToken.role === "CUSTOMER") {
      if (isApiRoute) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      return NextResponse.redirect(new URL("/portal", req.url));
    }
    if (!isOwnerAdmin) {
      if (isApiRoute) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      return NextResponse.redirect(new URL("/staff/dashboard", req.url));
    }
  }

  // Protect /portal and /api/portal
  if (pathname.startsWith("/portal") || pathname.startsWith("/api/portal")) {
    if (!activeToken) {
      if (isApiRoute) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      return NextResponse.redirect(new URL("/auth/login?callbackUrl=/portal", req.url));
    }
    if (activeToken.role !== "CUSTOMER") {
      if (isApiRoute) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      return NextResponse.redirect(new URL(isOwnerAdmin ? "/admin/dashboard" : "/staff/dashboard", req.url));
    }
  }

  return NextResponse.next({ request: { headers: requestHeaders } });
}

export const config = {
  matcher: ['/admin/:path*', '/staff/:path*', '/portal/:path*', '/api/admin/:path*', '/api/portal/:path*', '/auth/:path*'],
};
