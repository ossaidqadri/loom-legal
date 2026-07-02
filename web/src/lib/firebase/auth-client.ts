"use client";

import {
  onAuthStateChanged,
  signInWithCustomToken,
  signOut,
} from "firebase/auth";
import { auth } from "./client";

let firebaseSessionPromise: Promise<boolean> | null = null;

export const firebaseAuth = auth;
export { onAuthStateChanged };

export async function ensureFirebaseSession(): Promise<boolean> {
  if (typeof window === "undefined") return false;

  if (!firebaseSessionPromise) {
    firebaseSessionPromise = (async () => {
      const response = await fetch("/api/firebase/custom-token", {
        method: "POST",
        headers: {
          Accept: "application/json",
        },
      });

      if (response.status === 401) {
        await clearFirebaseSession();
        return false;
      }

      if (!response.ok) {
        throw new Error(`Failed to mint Firebase session: ${response.status}`);
      }

      const payload = (await response.json()) as {
        token?: string;
        uid?: string;
      };
      if (!payload.token || !payload.uid) {
        throw new Error("Invalid Firebase custom token response");
      }

      const currentUser = auth.currentUser;
      if (currentUser?.uid !== payload.uid && currentUser) {
        await signOut(auth);
      }

      if (!auth.currentUser || auth.currentUser?.uid !== payload.uid) {
        await signInWithCustomToken(auth, payload.token);
      }

      return true;
    })().finally(() => {
      firebaseSessionPromise = null;
    });
  }

  return firebaseSessionPromise;
}

export async function clearFirebaseSession(): Promise<void> {
  if (typeof window === "undefined") return;

  try {
    await signOut(auth);
  } catch (_error) {
    // Ignore sign-out errors when already signed out.
  }
}
