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

    if ((pathname === "/auth/login" || pathname === "/auth/register" || pathname === "/admin/login") && activeToken) {
      if (isOwnerAdmin) {
        return NextResponse.redirect(new URL("/admin/dashboard", req.url));
      } else if (activeToken.role === "CUSTOMER") {
        return NextResponse.redirect(new URL("/portal", req.url));
      } else {
        return NextResponse.redirect(new URL("/staff/dashboard", req.url));
      }
    }

    const isApiRoute = pathname.startsWith("/api/");

    // Role-based protection for /staff routes
    if (pathname.startsWith("/staff") && pathname !== "/staff/login") {
      if (!activeToken) {
        return NextResponse.redirect(new URL("/auth/login?callbackUrl=/staff/dashboard", req.url));
      }
      if (activeToken.role === "CUSTOMER") {
        return NextResponse.redirect(new URL("/portal", req.url));
      }
    }

    // Strict single-admin protection for /admin and /api/admin routes (jkporgi@gmail.com ONLY)
    if (pathname.startsWith("/admin") || pathname.startsWith("/api/admin")) {
      if (!activeToken) {
        if (pathname === "/admin/login") {
          return NextResponse.redirect(new URL("/auth/login", req.url));
        }
        if (isApiRoute) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        return NextResponse.redirect(new URL("/auth/login", req.url));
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

    // Role-based protection for /portal and /api/portal routes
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
