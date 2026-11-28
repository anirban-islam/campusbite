import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Auth token cookie name matches src/lib/auth.ts (SESSION_COOKIE_NAME = "campusbite_session")
const SESSION_COOKIE = "campusbite_session";

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Protect /dashboard route: Only logged in users with admin or vendor roles
  if (pathname.startsWith("/dashboard")) {
    const sessionCookie = request.cookies.get(SESSION_COOKIE)?.value;

    if (!sessionCookie) {
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("callbackUrl", pathname);
      return NextResponse.redirect(loginUrl);
    }

    try {
      // Decode base64 session object set by src/lib/auth.ts (setAuthSession)
      const decodedJson = Buffer.from(sessionCookie, "base64").toString("utf-8");
      const user = JSON.parse(decodedJson);
      const role = user?.role?.toLowerCase();

      // Strictly verify that only admin or vendor can enter the dashboard
      if (!["admin", "vendor"].includes(role)) {
        // Regular customer redirect to account page
        return NextResponse.redirect(new URL("/account", request.url));
      }
    } catch {
      return NextResponse.redirect(new URL("/login", request.url));
    }
  }

  // Protect /account route: Require session
  if (pathname.startsWith("/account")) {
    const sessionCookie = request.cookies.get(SESSION_COOKIE)?.value;
    if (!sessionCookie) {
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("callbackUrl", pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/account/:path*"],
};
