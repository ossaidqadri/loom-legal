/**
 * Centralized authentication configuration
 * All token expiry and refresh timing logic configured here
 * Change these via environment variables in .env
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
 * Token expiry times (in seconds)
 * Must match what your backend issues
 */
export const AUTH_CONFIG = {
  // How long the access token is valid for (from backend: 25 minutes)
  ACCESS_TOKEN_EXPIRES_IN: getNumEnv("AUTH_ACCESS_TOKEN_EXPIRES_IN", 25 * 60), // 1500 seconds = 25 minutes

  // How long the refresh token is valid for (from backend: 7 days)
  REFRESH_TOKEN_EXPIRES_IN: getNumEnv(
    "AUTH_REFRESH_TOKEN_EXPIRES_IN",
    7 * 24 * 60 * 60,
  ), // 604800 seconds = 7 days

  // How many seconds before token expires should we refresh it?
  // This is the proactive refresh buffer
  TOKEN_REFRESH_BUFFER: getNumEnv("AUTH_TOKEN_REFRESH_BUFFER", 4 * 60), // 240 seconds = 4 minutes

  // Cookie max age should match refresh token lifetime
  // This ensures cookies persist as long as refresh token is valid
  get COOKIE_MAX_AGE(): number {
    return this.REFRESH_TOKEN_EXPIRES_IN;
  },
} as const;

/**
 * Computed values based on config
 */
export const AUTH_TIMING = {
  // When should we consider a token "near expiry"? (for visibility change checks)
  get TOKEN_NEAR_EXPIRY_THRESHOLD(): number {
    return AUTH_CONFIG.TOKEN_REFRESH_BUFFER;
  },

  // When to schedule the next token refresh (seconds from now)
  getTokenRefreshDelay(expiresAtSeconds: number): number {
    const now = Date.now() / 1000;
    const secondsUntilRefresh =
      expiresAtSeconds - now - AUTH_CONFIG.TOKEN_REFRESH_BUFFER;
    return Math.max(0, secondsUntilRefresh);
  },

  // Is this token considered near expiry?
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
      accessTokenExpiresIn: `${AUTH_CONFIG.ACCESS_TOKEN_EXPIRES_IN / 60}m`,
      refreshTokenExpiresIn: `${AUTH_CONFIG.REFRESH_TOKEN_EXPIRES_IN / (24 * 60 * 60)}d`,
      tokenRefreshBuffer: `${AUTH_CONFIG.TOKEN_REFRESH_BUFFER / 60}m`,
      cookieMaxAge: `${AUTH_CONFIG.COOKIE_MAX_AGE / (24 * 60 * 60)}d`,
    });
  }
}
