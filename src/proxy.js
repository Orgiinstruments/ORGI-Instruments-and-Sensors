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

    // Logged-in redirect guards on login / registration pages
    if (pathname === "/admin/login" && activeToken) {
      return NextResponse.redirect(
        new URL(isOwnerAdmin ? "/admin/dashboard" : activeToken.role === "CUSTOMER" ? "/portal" : "/staff/dashboard", req.url)
      );
    }

    if ((pathname === "/staff/login" || pathname === "/auth/register") && activeToken) {
      return NextResponse.redirect(
        new URL(isOwnerAdmin ? "/admin/dashboard" : activeToken.role === "CUSTOMER" ? "/portal" : "/staff/dashboard", req.url)
      );
    }

    if (pathname === "/auth/login" && activeToken) {
      return NextResponse.redirect(
        new URL(isOwnerAdmin ? "/admin/dashboard" : activeToken.role === "CUSTOMER" ? "/portal" : "/staff/dashboard", req.url)
      );
    }

    const isApiRoute = pathname.startsWith("/api/");

    // Protect /staff routes (allow /staff/login publicly)
    if (pathname.startsWith("/staff") && pathname !== "/staff/login") {
      if (!activeToken) {
        return NextResponse.redirect(new URL("/staff/login?callbackUrl=/staff/dashboard", req.url));
      }
      if (activeToken.role === "CUSTOMER") {
        return NextResponse.redirect(new URL("/portal", req.url));
      }
    }

    // Strict single-admin protection for /admin and /api/admin (allow /admin/login publicly)
    if (pathname.startsWith("/admin") || pathname.startsWith("/api/admin")) {
      if (pathname === "/admin/login") {
        return NextResponse.next({ request: { headers: requestHeaders } });
      }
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
      signIn: '/auth/login',
    }
  }
);

export const config = {
  matcher: ['/admin/:path*', '/staff/:path*', '/portal/:path*', '/api/admin/:path*', '/api/portal/:path*', '/auth/:path*'],
};
