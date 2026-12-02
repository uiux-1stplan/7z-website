import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

const isAdminRoute = createRouteMatcher(["/admin(.*)"]);
const isAdminSignInRoute = createRouteMatcher(["/admin/sign-in(.*)"]);

export default clerkMiddleware(async (auth, req) => {
  if (isAdminRoute(req) && !isAdminSignInRoute(req)) {
    const session = await auth();
    if (!session?.userId) {
      const signInUrl = new URL("/admin/sign-in", req.url);
      return NextResponse.redirect(signInUrl);
    }
  }
  const requestHeaders = new Headers(req.headers);
  requestHeaders.set("x-z7-pathname", req.nextUrl.pathname);
  return NextResponse.next({ request: { headers: requestHeaders } });
});

export const config = {
  matcher: [
    "/admin(.*)",
    "/api/admin-v2(.*)",
  ],
};
