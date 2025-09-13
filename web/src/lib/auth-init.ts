import { authActions } from '@/state/auth';

// Initialize authentication state from storage
// This should be called once when the app starts
export function initializeAuth() {
  if (typeof window !== 'undefined') {
    // Initialize auth from localStorage
    authActions.initializeFromStorage();
    
    // Set up token refresh interval
    setUpTokenRefresh();
  }
}

// Set up automatic token refresh
function setUpTokenRefresh() {
  // Check every 5 minutes if token needs refresh
  const REFRESH_CHECK_INTERVAL = 5 * 60 * 1000; // 5 minutes
  
  setInterval(() => {
    authActions.refreshToken().catch(() => {
      // If refresh fails, the auth store will handle clearing state
    });
  }, REFRESH_CHECK_INTERVAL);
}

// Call initialization immediately if this file is imported
if (typeof window !== 'undefined') {
  initializeAuth();
}