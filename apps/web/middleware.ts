import { NextResponse } from 'next/server';
import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server'

const isPublicRoute = createRouteMatcher([
  "/",
  "/sign-in(.*)",
  "/sign-up(.*)",
]);

const isOrgSelectionRoute = createRouteMatcher([
  "/org-selection(.*)",
]);

export default clerkMiddleware(async (auth, req) => {
  const authObject = await auth();

  // 1. Force sign-in for non-public routes
  if (!isPublicRoute(req) && !authObject.userId) {
    const signInUrl = new URL('/sign-in', req.url);
    signInUrl.searchParams.set('redirect_url', req.url);
    return NextResponse.redirect(signInUrl);
  }

  // 2. Force org selection for authenticated users without an org
  // But don't redirect if already on a public route or the org-selection route
  if (
    authObject.userId && 
    !authObject.orgId && 
    !isPublicRoute(req) && 
    !isOrgSelectionRoute(req)
  ) {
    const orgSelection = new URL("/org-selection", req.url);
    // Preserving redirectUrl for after selection
    orgSelection.searchParams.set("redirect_url", req.url);
    return NextResponse.redirect(orgSelection);
  }
});

export const config = {
  matcher: [
    // Skip Next.js internals and all static files, unless found in search params
    '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
    // Always run for API routes
    '/(api|trpc)(.*)',
  ],
}
