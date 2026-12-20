import { NextResponse } from "next/server";

const SESSION_COOKIE_NAME = "jaanify_admin_session";
const ADMIN_PATH = "/x7-management";
const LEGACY_ADMIN_PATH = "/admin";

export function proxy(request) {
  const { pathname } = request.nextUrl;

  // Canonical admin panel lives under /x7-management.
  if (pathname.startsWith(`${ADMIN_PATH}/`) || pathname === ADMIN_PATH) {
    if (pathname !== `${ADMIN_PATH}/login`) {
      const sessionCookie = request.cookies.get(SESSION_COOKIE_NAME)?.value;
      if (!sessionCookie) {
        const loginUrl = new URL(`${ADMIN_PATH}/login`, request.url);
        loginUrl.searchParams.set("next", pathname);
        return NextResponse.redirect(loginUrl);
      }
    }

    // Expose the current admin path to server layouts.
    const requestHeaders = new Headers(request.headers);
    requestHeaders.set("x-admin-pathname", pathname);
    return NextResponse.next({
      request: {
        headers: requestHeaders,
      },
    });
  }

  // Legacy /admin paths redirect to the new panel so old links don't 404.
  if (pathname === LEGACY_ADMIN_PATH || pathname.startsWith(`${LEGACY_ADMIN_PATH}/`)) {
    const isLogin = pathname === `${LEGACY_ADMIN_PATH}/login`;
    const target = isLogin
      ? `${ADMIN_PATH}/login`
      : `${ADMIN_PATH}${pathname.slice(LEGACY_ADMIN_PATH.length)}`;
    const url = new URL(target, request.url);
    if (pathname !== `${LEGACY_ADMIN_PATH}/login`) {
      const sessionCookie = request.cookies.get(SESSION_COOKIE_NAME)?.value;
      if (!sessionCookie) {
        url.searchParams.set("next", pathname);
      }
    }
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/x7-management/:path*", "/admin/:path*"],
};