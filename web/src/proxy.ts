import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

const isPublic = createRouteMatcher([
  "/auth/login",
  "/auth/onboard",
  "/auth/forgot-password",
  "/auth/reset-password",
  "/api/chat",
  "/api/templates(.*)",
  "/offline",
]);

const isAuthPage = createRouteMatcher([
  "/auth/login",
  "/auth/onboard",
  "/auth/forgot-password",
  "/auth/reset-password",
]);

export default clerkMiddleware(async (auth, req) => {
  const { isAuthenticated, redirectToSignIn } = await auth();

  if (!isAuthenticated && !isPublic(req)) {
    return redirectToSignIn({ returnBackUrl: req.url });
  }

  if (isAuthenticated && isAuthPage(req)) {
    return NextResponse.redirect(new URL("/home", req.url));
  }
});

export const config = {
  matcher: [
    "/((?!_next|[^?]*.(?:html?|css|js(?!on)|json|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
    "/__clerk/(.*)",
  ],
};
