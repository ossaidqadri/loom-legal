import { auth } from '@clerk/nextjs/server'
import type { UserPlan } from '@shared-types/api/templates'

export async function getUserPlanFromRequest(): Promise<UserPlan> {
  try {
    const { sessionClaims } = await auth()
    return (sessionClaims?.publicMetadata?.plan as UserPlan) || 'free'
  } catch {
    return 'free'
  }
}

export async function getAccessTokenFromRequest(): Promise<string | null> {
  try {
    const { getToken } = await auth()
    return await getToken()
  } catch {
    return null
  }
}
