import { auth } from '@clerk/nextjs/server'

export async function getAccessTokenFromRequest(): Promise<string | null> {
  try {
    const { getToken } = await auth()
    return await getToken()
  } catch {
    return null
  }
}
