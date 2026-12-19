import { NextRequest, NextResponse } from "next/server";
import { verifySessionToken, SESSION_COOKIE_NAME } from "./lib/auth";

const ROLE_HOME: Record<string, string> = {
  ADMIN: "/admin",
  TEACHER: "/teacher",
  PARENT: "/portal",
};

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const isAdminRoute = pathname.startsWith("/admin");
  const isTeacherRoute = pathname.startsWith("/teacher");
  const isPortalRoute = pathname.startsWith("/portal");
  const isResultsRoute = pathname.startsWith("/results");
  const isAuthPage = pathname === "/login" || pathname === "/register";

  if (!isAdminRoute && !isTeacherRoute && !isPortalRoute && !isResultsRoute && !isAuthPage) {
    return NextResponse.next();
  }

  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  if (isAuthPage) {
    if (token) {
      const session = await verifySessionToken(token);
      if (session) {
        return NextResponse.redirect(new URL(ROLE_HOME[session.role] || "/", request.url));
      }
    }
    return NextResponse.next();
  }

  if (!token) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("redirect", pathname);
    return NextResponse.redirect(loginUrl);
  }

  const session = await verifySessionToken(token);
  if (!session) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("redirect", pathname);
    const response = NextResponse.redirect(loginUrl);
    response.cookies.delete(SESSION_COOKIE_NAME);
    return response;
  }

  if (isAdminRoute && session.role !== "ADMIN") {
    return NextResponse.redirect(new URL(ROLE_HOME[session.role] || "/", request.url));
  }
  if (isTeacherRoute && session.role !== "TEACHER") {
    return NextResponse.redirect(new URL(ROLE_HOME[session.role] || "/", request.url));
  }
  if (isPortalRoute && session.role !== "PARENT") {
    return NextResponse.redirect(new URL(ROLE_HOME[session.role] || "/", request.url));
  }
  if (isResultsRoute && session.role !== "PARENT") {
    return NextResponse.redirect(new URL(ROLE_HOME[session.role] || "/", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/admin/:path*",
    "/teacher/:path*",
    "/portal/:path*",
    "/results/:path*",
    "/login",
    "/register",
  ],
};
