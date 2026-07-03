import type { useUser } from "@clerk/nextjs";
import { atom } from "nanostores";

export interface AuthState {
  isAuthenticated: boolean;
  user: {
    id: string;
    displayName: string;
    email: string;
    photoURL: string | null;
    tenant_id: string;
  } | null;
  isLoading: boolean;
  isInitialized: boolean;
}

export const $auth = atom<AuthState>({
  isAuthenticated: false,
  user: null,
  isLoading: true,
  isInitialized: false,
});

// Sync Clerk user → $auth atom
export function syncClerkUser(user: ReturnType<typeof useUser>["user"]) {
  if (!user) {
    $auth.set({
      isAuthenticated: false,
      user: null,
      isLoading: false,
      isInitialized: true,
    });
    return;
  }
  $auth.set({
    isAuthenticated: true,
    user: {
      id: user.id,
      displayName: user.fullName || user.firstName || "",
      email: user.primaryEmailAddress?.emailAddress || "",
      photoURL: user.imageUrl || null,
      tenant_id: (user.publicMetadata?.tenantId as string) || "default",
    },
    isLoading: false,
    isInitialized: true,
  });
}

// Get Authorization header for API calls (for backward compatibility)
export function getAuthHeader(): string | null {
  const state = $auth.get();
  if (!state.isAuthenticated || !state.user) return null;
  // Clerk handles token management via getToken() — this is a placeholder
  // For actual API calls, use getToken() from useAuth() or auth().getToken()
  return null;
}

// Get user initials from display name
export function getUserInitials(): string {
  const state = $auth.get();
  if (!state.user?.displayName) return "??";
  const parts = state.user.displayName.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

// Store-only auth compatibility helpers. Clerk hooks must be called in React components.
export const auth = {
  async logout() {
    runLogoutCleanup();
  },
  async login() {
    // Handled by Clerk's SignIn component — no-op
  },
  async signUp() {
    // Handled by Clerk's SignUp component — no-op
  },
};

// Logout cleanup handlers (for modules that need to clean up on logout)
const logoutCleanupHandlers: Array<() => void> = [];

export function registerLogoutCleanup(fn: () => void) {
  logoutCleanupHandlers.push(fn);
  return () => {
    const idx = logoutCleanupHandlers.indexOf(fn);
    if (idx !== -1) logoutCleanupHandlers.splice(idx, 1);
  };
}

export function runLogoutCleanup() {
  logoutCleanupHandlers.forEach((fn) => {
    fn();
  });
  logoutCleanupHandlers.length = 0;
}
