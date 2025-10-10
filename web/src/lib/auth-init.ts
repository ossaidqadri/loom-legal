import { auth } from '@/state/auth';

export function initializeAuth(): void {
  if (typeof window === 'undefined') return;

  try {
    auth.init();
  } catch (error) {
    console.error('Failed to initialize auth:', error);
  }
}

export function cleanupAuth(): void {
  // Cleanup is now handled by auth.cleanup()
  auth.cleanup();
}