'use client'

import { useUser } from '@clerk/nextjs'
import { useEffect, useRef } from 'react'
import { syncClerkUser } from '@/state/auth'

export function AuthSync() {
  const { user, isLoaded } = useUser()
  const prevUserIdRef = useRef<string | undefined>(undefined)

  useEffect(() => {
    if (!isLoaded) return
    // Only sync when user actually changes to avoid unnecessary re-renders
    const userId = user?.id
    if (userId !== prevUserIdRef.current) {
      prevUserIdRef.current = userId
      syncClerkUser(user ?? null)
    }
  }, [isLoaded, user?.id])

  return null
}
