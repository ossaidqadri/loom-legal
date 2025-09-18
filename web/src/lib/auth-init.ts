import { authActions, $authTokens } from '@/state/auth';
import { authService } from '@/services/auth.service';

let isInitialized = false;
let refreshInterval: NodeJS.Timeout | null = null;

/**
 * Initialize authentication from stored tokens
 * Should be called once when the app starts
 */
export function initializeAuth(): void {
  if (isInitialized || typeof window === 'undefined') return;

  try {
    authActions.initializeFromCookies();
    
    // Check if we need immediate token refresh
    const tokens = $authTokens.get();
    if (tokens && authService.isTokenNearExpiry(tokens)) {
      authActions.refreshToken().catch(error => {
        console.warn('Initial token refresh failed:', error);
      });
    }
    
    setupTokenRefresh();
    isInitialized = true;
  } catch (error) {
    console.error('Failed to initialize auth:', error);
  }
}

/**
 * Set up automatic token refresh
 */
function setupTokenRefresh(): void {
  // Clear existing interval if any
  if (refreshInterval) {
    clearInterval(refreshInterval);
  }

  // Check every 2 minutes if token needs refresh (tokens typically expire in 15 mins)
  const REFRESH_CHECK_INTERVAL = 2 * 60 * 1000;

  refreshInterval = setInterval(async () => {
    const tokens = $authTokens.get();
    if (tokens && authService.isTokenNearExpiry(tokens)) {
      try {
        await authActions.refreshToken();
      } catch (error) {
        // If refresh fails, auth store will clear state
        console.warn('Token refresh failed:', error);
      }
    }
  }, REFRESH_CHECK_INTERVAL);
}

/**
 * Clean up auth initialization (for testing or cleanup)
 */
export function cleanupAuth(): void {
  if (refreshInterval) {
    clearInterval(refreshInterval);
    refreshInterval = null;
  }
  isInitialized = false;
}

/**
 * Check if auth is initialized
 */
export function isAuthInitialized(): boolean {
  return isInitialized;
}