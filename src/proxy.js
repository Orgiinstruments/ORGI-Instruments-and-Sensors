import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

export default withAuth(
  function middleware(req) {
    const { token } = req.nextauth;
    const activeToken = token && !token.revoked && token.role ? token : null;
    const isOwnerAdmin =
      activeToken?.role === "ADMIN" &&
      activeToken?.email?.toLowerCase() === "jkporgi@gmail.com";
    const { pathname } = req.nextUrl;

    // Pass verified pathname header to Server Components (strip any spoofed client value)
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

    const isApiRoute = pathname.startsWith("/api/");

    // Protect /staff/* routes (except /staff/login handled above)
    if (pathname.startsWith("/staff")) {
      if (!activeToken) {
        return NextResponse.redirect(new URL("/staff/login?callbackUrl=/staff/dashboard", req.url));
      }
      if (activeToken.role === "CUSTOMER") {
        return NextResponse.redirect(new URL("/portal", req.url));
      }
      // If the owner admin visits /staff/dashboard, keep them in /staff/dashboard only if they explicitly navigated there,
      // otherwise staff stay strictly inside /staff/dashboard.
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
  },
  {
    callbacks: {
      authorized: () => true,
    },
    pages: {
      signIn: '/admin/login',
    }
  }
);

export const config = {
  matcher: ['/admin/:path*', '/staff/:path*', '/portal/:path*', '/api/admin/:path*', '/api/portal/:path*', '/auth/:path*'],
};
