import { auth, $auth } from '@/state/auth';

let isInitialized = false;

export function initializeAuth(): void {
  if (typeof window === 'undefined' || isInitialized) return;

  try {
    auth.init();
    isInitialized = true;
  } catch (error) {
    console.error('Failed to initialize auth:', error);
  }
}

export function cleanupAuth(): void {
  isInitialized = false;
}

export function isAuthInitialized(): boolean {
  return isInitialized;
}