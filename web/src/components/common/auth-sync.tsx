'use client'

import { useUser } from '@clerk/nextjs'
import { syncClerkUser } from '@/state/auth'

export function AuthSync() {
  const { user, isLoaded } = useUser()
  if (isLoaded) syncClerkUser(user)
  return null
}
