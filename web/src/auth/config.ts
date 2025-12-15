/**
 * Centralized authentication configuration
 * Token expiry timing based on JWT claims, not fixed durations
 * Only refresh buffer is configurable via environment variable
 */

// Helper to get numeric environment variable
function getNumEnv(key: string, fallback: number): number {
  if (typeof process === "undefined") {
    // Client-side fallback
    return fallback;
  }
  const value = process.env[key];
  if (value === undefined || value === "") return fallback;
  const parsed = parseInt(value, 10);
  return isNaN(parsed) ? fallback : parsed;
}

/**
 * Token refresh configuration
 * Expiration times come from JWT tokens, not fixed durations
 */
export const AUTH_CONFIG = {
  // How many seconds before token expires should we refresh it?
  // This is the proactive refresh buffer
  TOKEN_REFRESH_BUFFER: getNumEnv("AUTH_TOKEN_REFRESH_BUFFER", 4 * 60), // 240 seconds = 4 minutes

  // Cookie max age is the maximum time for refresh token persistence
  // This is a cap, not a guarantee - actual refresh token expiry may be earlier
  // Should not exceed the backend refresh token lifetime to avoid sending expired tokens
  // Backend lifetime is the source of truth, this is just a client-side upper bound
  COOKIE_MAX_AGE: getNumEnv("AUTH_COOKIE_MAX_AGE", 30 * 24 * 60 * 60), // 30 days in seconds
} as const;

/**
 * Computed values based on config
 */
export const AUTH_TIMING = {
  // When should we consider a token "near expiry"? (for visibility change checks)
  // This is derived from the refresh buffer - both use the same timing value
  // This ensures consistent behavior between refresh scheduling and expiry detection
  get TOKEN_NEAR_EXPIRY_THRESHOLD(): number {
    return AUTH_CONFIG.TOKEN_REFRESH_BUFFER;
  },

  // When to schedule the next token refresh (seconds from now)
  // Based on actual token expiration from JWT claims
  getTokenRefreshDelay(expiresAtSeconds: number): number {
    const now = Date.now() / 1000;
    const secondsUntilRefresh =
      expiresAtSeconds - now - AUTH_CONFIG.TOKEN_REFRESH_BUFFER;
    return Math.max(0, secondsUntilRefresh);
  },

  // Is this token considered near expiry?
  // Based on actual token expiration from JWT claims
  isTokenNearExpiry(expiresAtSeconds: number): boolean {
    const now = Date.now() / 1000;
    return expiresAtSeconds - now < this.TOKEN_NEAR_EXPIRY_THRESHOLD;
  },
} as const;

/**
 * Human-readable config for debugging
 */
export function logAuthConfig(): void {
  if (
    typeof process !== "undefined" &&
    process.env.NODE_ENV === "development"
  ) {
    console.log("Auth Configuration:", {
      tokenRefreshBuffer: `${AUTH_CONFIG.TOKEN_REFRESH_BUFFER / 60}m`,
      cookieMaxAge: `${AUTH_CONFIG.COOKIE_MAX_AGE / (24 * 60 * 60)}d`,
    });
  }
}
