import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server'
import { NextResponse } from 'next/server'

const isPublic = createRouteMatcher([
  '/auth/login',
  '/auth/onboard',
  '/auth/forgot-password',
  '/auth/reset-password',
  '/api/templates',
  '/offline',
])

export default clerkMiddleware(async (auth, req) => {
  const { isAuthenticated, redirectToSignIn } = await auth()

  if (!isAuthenticated && !isPublic(req)) {
    return redirectToSignIn({ returnBackUrl: req.url })
  }

  if (isAuthenticated && isPublic(req)) {
    return NextResponse.redirect(new URL('/home', req.url))
  }
})

export const config = {
  matcher: [
    '/((?!_next|[^?]*\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
    '/(api|trpc)(.*)',
    '/__clerk/(.*)',
  ],
}
