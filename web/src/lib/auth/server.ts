import { auth } from '@clerk/nextjs/server'

export async function getServerAuthState() {
  const { userId, sessionClaims } = await auth()
  return { isAuthenticated: !!userId, userId, sessionClaims }
}

export async function requireAuth() {
  const { userId, redirectToSignIn } = await auth()
  if (!userId) redirectToSignIn()
  return { userId }
}
