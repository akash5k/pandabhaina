import { getToken } from "next-auth/jwt";
import { NextResponse, type NextRequest } from "next/server";

const AUTH_SECRET = process.env.NEXTAUTH_SECRET;

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  const isAdminProtected =
    pathname.startsWith("/admin/dashboard") ||
    pathname.startsWith("/admin/pandas") ||
    pathname.startsWith("/admin/users") ||
    pathname.startsWith("/admin/bookings");

  const isPandaProtected = pathname.startsWith("/panda");
  const isUserDashboardProtected = pathname.startsWith("/dashboard");

  if (!isAdminProtected && !isPandaProtected && !isUserDashboardProtected) {
    return NextResponse.next();
  }

  const token = await getToken({ req, secret: AUTH_SECRET });

  if (isAdminProtected) {
    if (!token || token.userType !== "ADMIN") {
      return NextResponse.redirect(new URL("/admin", req.url));
    }
    return NextResponse.next();
  }

  if (isPandaProtected) {
    if (!token) {
      return NextResponse.redirect(new URL("/login", req.url));
    }
    if (token.userType !== "PANDA") {
      return NextResponse.redirect(new URL("/", req.url));
    }
    return NextResponse.next();
  }

  if (isUserDashboardProtected) {
    if (!token) {
      return NextResponse.redirect(new URL("/login", req.url));
    }
    return NextResponse.next();
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/admin/dashboard/:path*",
    "/admin/pandas/:path*",
    "/admin/users/:path*",
    "/admin/bookings/:path*",
    "/panda/:path*",
    "/dashboard/:path*",
  ],
};
