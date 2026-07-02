"use client";

import { useUser } from "@clerk/nextjs";
import { useEffect, useRef } from "react";
import {
  clearFirebaseSession,
  ensureFirebaseSession,
} from "@/lib/firebase/auth-client";
import { syncClerkUser } from "@/state/auth";

export function AuthSync() {
  const { user, isLoaded } = useUser();
  const prevUserIdRef = useRef<string | undefined>(undefined);

  useEffect(() => {
    if (!isLoaded) return;

    let cancelled = false;

    const sync = async () => {
      const userId = user?.id;
      if (userId === prevUserIdRef.current) return;

      prevUserIdRef.current = userId;

      if (!user) {
        await clearFirebaseSession();
        if (!cancelled) {
          syncClerkUser(null);
        }
        return;
      }

      try {
        const ready = await ensureFirebaseSession();
        if (!cancelled) {
          syncClerkUser(ready ? user : null);
        }
      } catch (error) {
        console.error("[AuthSync] Failed to sync Firebase session:", error);
        if (!cancelled) {
          syncClerkUser(null);
        }
      }
    };

    void sync();

    return () => {
      cancelled = true;
    };
  }, [isLoaded, user]);

  return null;
}
