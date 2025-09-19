import { authActions, $authTokens } from '@/state/auth';
import { authService } from '@/services/auth.service';

let isInitialized = false;
let refreshInterval: NodeJS.Timeout | null = null;

/**
 * Initialize authentication from stored tokens
 * Should be called once when the app starts
 */
export function initializeAuth(): void {
  if (typeof window === 'undefined') return;

  // Always cleanup previous initialization to prevent memory leaks
  cleanupAuth();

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

  // Check every 1 minute if token needs refresh for better responsiveness
  const REFRESH_CHECK_INTERVAL = 1 * 60 * 1000;

  refreshInterval = setInterval(async () => {
    // Skip refresh if page is not visible to reduce resource usage
    if (typeof document !== 'undefined' && document.hidden) {
      return;
    }

    const tokens = $authTokens.get();
    if (tokens) {
      // Check if token expires within 10 minutes for more proactive refresh
      const payload = authService.decodeToken(tokens.accessToken);
      if (payload?.exp) {
        const now = Date.now() / 1000;
        const tenMinutes = 10 * 60;
        
        if ((payload.exp - now) < tenMinutes) {
          try {
            await authActions.refreshToken();
          } catch (error) {
            // If refresh fails, auth store will clear state
            console.warn('Token refresh failed:', error);
          }
        }
      } else {
        // If we can't decode the token, it's probably invalid
        console.warn('Invalid token detected, clearing auth state');
        authActions.clearAuth();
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