import type { IAuthTokens, IUser } from "@shared-types";
import { atom } from "nanostores";
import { clientCookies } from "@/lib/auth/cookies";
import { authService } from "@/services/auth.service";
import { showToast } from "@/lib/toast";
import { AUTH_TIMING } from "@/auth/config";

// Cleanup callbacks registered by other modules to avoid circular dependencies
const logoutCleanupCallbacks: Array<() => void> = [];

export function registerLogoutCleanup(callback: () => void): () => void {
  logoutCleanupCallbacks.push(callback);
  return () => {
    const index = logoutCleanupCallbacks.indexOf(callback);
    if (index > -1) logoutCleanupCallbacks.splice(index, 1);
  };
}

interface AuthState {
  isAuthenticated: boolean;
  user: IUser | null;
  tokens: IAuthTokens | null;
  isLoading: boolean;
  isInitializing: boolean;
  isInitialized: boolean;
  error: string | null;
}

const initialAuthState: AuthState = {
  isAuthenticated: false,
  user: null,
  tokens: null,
  isLoading: false,
  isInitializing: false,
  isInitialized: false,
  error: null,
};

export const $auth = atom<AuthState>(initialAuthState);

// Separate atoms for form state
interface LoginForm {
  email: string;
  password: string;
}

interface OnboardForm {
  displayName: string;
  email: string;
  password: string;
  confirmPassword: string;
}

const initialLoginForm: LoginForm = { email: "", password: "" };
const initialOnboardForm: OnboardForm = {
  displayName: "",
  email: "",
  password: "",
  confirmPassword: "",
};

export const $loginForm = atom<LoginForm>(initialLoginForm);
export const $onboardForm = atom<OnboardForm>(initialOnboardForm);

function saveAuth(user: IUser, tokens: IAuthTokens): void {
  const currentState = $auth.get();

  // Avoid unnecessary state updates if nothing changed
  if (
    currentState.isAuthenticated &&
    currentState.user?.id === user.id &&
    currentState.tokens?.accessToken === tokens.accessToken
  ) {
    console.debug("Auth: State unchanged, skipping update");
    return;
  }

  console.log("Auth: ✓ Authenticated user:", user.email);

  $auth.set({
    ...currentState,
    user,
    tokens,
    isAuthenticated: true,
    isLoading: false,
    isInitializing: false,
    isInitialized: true,
    error: null,
  });
  clientCookies.setAuthCookies(tokens, user);
  // startTokenRefreshTimer();
}

function clearAuth(): void {
  console.log("Auth: ✗ Clearing auth state");
  $auth.set(initialAuthState);
  clientCookies.clearAuthCookies();
  stopTokenRefreshTimer();
}

function redirectToLogin(): void {
  if (typeof window !== "undefined") {
    window.location.href = "/auth/login";
  }
}

export function getAuthHeader(): string | null {
  const state = $auth.get();
  return state.tokens
    ? `${state.tokens.tokenType} ${state.tokens.accessToken}`
    : null;
}

export function getUserInitials(user: IUser | null): string | null {
  if (!user?.displayName) return null;
  return user.displayName
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase();
}

let tokenRefreshTimer: NodeJS.Timeout | null = null;

function startTokenRefreshTimer(): void {
  stopTokenRefreshTimer();

  const authState = $auth.get();
  if (!authState.tokens) return;

  // Decode token to get expiry time
  const payload = authService.decodeToken(authState.tokens.accessToken);
  if (!payload?.exp) {
    console.warn("Auth: Could not decode token payload, refresh timer not set");
    return;
  }

  // Calculate when to refresh (token expiry minus 4-minute buffer)
  const secondsUntilRefresh = AUTH_TIMING.getTokenRefreshDelay(payload.exp);

  if (secondsUntilRefresh > 0) {
    // Schedule refresh for the calculated time
    const minutesUntilRefresh = Math.round(secondsUntilRefresh / 60);
    console.log(
      `Auth: Token refresh scheduled in ${minutesUntilRefresh} minutes`,
    );

    tokenRefreshTimer = setTimeout(async () => {
      console.log("Auth: Proactively refreshing token...");
      const success = await auth.refreshToken();
      if (success) {
        // Schedule next refresh with new token
        startTokenRefreshTimer();
      }
    }, secondsUntilRefresh * 1000);
  } else {
    // Token is already near expiry, refresh immediately
    console.log("Auth: Token near expiry, refreshing immediately...");
    auth.refreshToken().catch((error) => {
      console.warn("Auth: Immediate token refresh failed:", error);
    });
  }
}

function stopTokenRefreshTimer(): void {
  if (tokenRefreshTimer) {
    clearTimeout(tokenRefreshTimer);
    tokenRefreshTimer = null;
  }
}

export const auth = {
  handleLoginFormChange(field: string, value: string) {
    const form = $loginForm.get();
    $loginForm.set({
      ...form,
      [field]: value,
    });
  },

  handleOnboardFormChange(field: string, value: string) {
    const form = $onboardForm.get();
    $onboardForm.set({
      ...form,
      [field]: value,
    });
  },

  async login(): Promise<boolean> {
    const credentials = $loginForm.get();
    console.log("Auth: → Attempting login for:", credentials.email);
    $auth.set({ ...$auth.get(), isLoading: true, error: null });

    try {
      const response = await authService.login({
        ...credentials,
        tenant_id: "1234",
      });
      saveAuth(response.user, {
        accessToken: response.accessToken,
        refreshToken: response.refreshToken,
        idToken: response.idToken,
        expiresIn: response.expiresIn,
        tokenType: response.tokenType,
      });
      // Clear login form after successful login
      $loginForm.set(initialLoginForm);
      return true;
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Login failed";
      console.warn("Auth: Login failed -", errorMessage);
      $auth.set({
        ...$auth.get(),
        error: errorMessage,
        isLoading: false,
      });
      showToast.error("Login failed", errorMessage);
      return false;
    }
  },

  async signUp(): Promise<boolean> {
    const userData = $onboardForm.get();
    if (userData.password !== userData.confirmPassword) {
      console.warn("Auth: Sign up failed - passwords do not match");
      $auth.set({ ...$auth.get(), error: "Passwords do not match" });
      showToast.error("Sign up failed", "Passwords do not match");
      return false;
    }

    console.log("Auth: → Attempting sign up for:", userData.email);
    $auth.set({ ...$auth.get(), isLoading: true, error: null });

    try {
      const response = await authService.register({
        name: userData.displayName,
        email: userData.email,
        password: userData.password,
        tenant_id: "1234",
      });
      saveAuth(response.user, {
        accessToken: response.accessToken,
        refreshToken: response.refreshToken,
        idToken: response.idToken,
        expiresIn: response.expiresIn,
        tokenType: response.tokenType,
      });
      // Clear onboard form after successful signup
      $onboardForm.set(initialOnboardForm);
      return true;
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Sign up failed";
      console.warn("Auth: Sign up failed -", errorMessage);
      $auth.set({
        ...$auth.get(),
        error: errorMessage,
        isLoading: false,
      });
      showToast.error("Sign up failed", errorMessage);
      return false;
    }
  },

  async logout(): Promise<void> {
    const tokens = $auth.get().tokens;
    const user = $auth.get().user;
    console.log("Auth: → Logging out user:", user?.email);
    if (tokens) {
      try {
        await authService.logout(tokens.accessToken);
      } catch (error) {
        console.warn("Auth: Logout request failed (non-critical):", error);
      }
    }
    // Run registered cleanup callbacks before clearing auth to avoid race condition
    // This ensures watchers are stopped while CloudStore is still valid
    for (const callback of logoutCleanupCallbacks) {
      callback();
    }
    clearAuth();
    redirectToLogin();
  },

  init(): void {
    try {
      const currentState = $auth.get();

      // If already initializing, skip to prevent race conditions
      if (currentState.isInitializing) {
        console.log("Auth: Already initializing, skipping");
        return;
      }

      const { tokens, user } = clientCookies.getAuthFromCookies();

      // If already authenticated with the same tokens, skip
      if (
        currentState.isAuthenticated &&
        currentState.user?.id === user?.id &&
        currentState.tokens?.accessToken === tokens?.accessToken
      ) {
        console.log(
          "Auth: Already initialized with same credentials, skipping",
        );
        return;
      }

      // Set initializing state during initialization (not isLoading - that's for form submissions)
      $auth.set({ ...currentState, isInitializing: true });

      if (!tokens || !user) {
        console.debug("Auth: No auth cookies found");
        clientCookies.clearAuthCookies();
        $auth.set({
          ...initialAuthState,
          isInitializing: false,
          isInitialized: true,
        });
        return;
      }

      // Check if access token is expired
      if (authService.isTokenExpired(tokens.accessToken)) {
        console.log("Auth: Access token expired, attempting refresh...");
        // Try to refresh using refresh token
        auth.refreshToken().then((success) => {
          if (!success) {
            console.warn("Auth: Token refresh failed during init");
            clientCookies.clearAuthCookies();
            $auth.set({
              ...initialAuthState,
              isInitializing: false,
              isInitialized: true,
            });
          }
          // If success, saveAuth() will set isInitializing: false
        });
        return;
      }

      // Access token is valid
      console.log("Auth: ✓ Restored session from cookies");
      saveAuth(user, tokens);
    } catch (error) {
      console.error("Auth: Failed to initialize from cookies:", error);
      clientCookies.clearAuthCookies();
      $auth.set({
        ...initialAuthState,
        isInitializing: false,
        isInitialized: true,
      });
    }
  },

  clearError(): void {
    $auth.set({ ...$auth.get(), error: null });
  },

  cleanup(): void {
    stopTokenRefreshTimer();
  },

  async updateProfile(userData: Partial<IUser>): Promise<boolean> {
    const state = $auth.get();
    if (!state.isAuthenticated || !state.user || !state.tokens) return false;

    $auth.set({ ...state, isLoading: true, error: null });

    try {
      // Transform frontend fields to backend format
      const backendUpdates: Partial<{ name: string; email: string }> = {};
      if (userData.displayName !== undefined) {
        backendUpdates.name = userData.displayName;
      }
      if (userData.email !== undefined) {
        backendUpdates.email = userData.email;
      }

      // Call the backend API
      const backendUser = await authService.updateProfile(
        state.tokens.accessToken,
        backendUpdates,
      );

      // Transform backend response to frontend format
      const updatedUser: IUser = {
        ...state.user,
        displayName: backendUser.name,
        email: backendUser.email,
      };

      $auth.set({
        ...state,
        user: updatedUser,
        isLoading: false,
      });

      // Update cookies with new user data
      const tokens = state.tokens;
      if (tokens) {
        clientCookies.setAuthCookies(tokens, updatedUser);
      }

      showToast.success("Profile updated successfully");
      return true;
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Profile update failed";
      $auth.set({
        ...state,
        error: errorMessage,
        isLoading: false,
      });
      showToast.error("Failed to update profile", errorMessage);
      console.error("Profile update error:", error);
      return false;
    }
  },

  async refreshProfile(): Promise<boolean> {
    const state = $auth.get();
    if (!state.isAuthenticated || !state.user || !state.tokens) return false;

    try {
      const updatedUser = await authService.getProfile(state.tokens.accessToken);
      $auth.set({
        ...state,
        user: updatedUser,
      });

      // Update cookies with new user data
      if (state.tokens) {
        clientCookies.setAuthCookies(state.tokens, updatedUser);
      }

      console.log("Auth: ✓ Profile refreshed successfully");
      return true;
    } catch (error) {
      console.error("Auth: Failed to refresh profile:", error);
      return false;
    }
  },

  async refreshToken(): Promise<boolean> {
    const currentState = $auth.get();
    const tokens = currentState.tokens;
    const user = currentState.user;

    if (!tokens?.refreshToken || !user) return false;

    try {
      console.log("Auth: ↻ Attempting to refresh access token");
      const response = await authService.refreshToken(tokens.refreshToken);
      saveAuth(user, {
        accessToken: response.accessToken,
        refreshToken: response.refreshToken,
        idToken: response.idToken,
        expiresIn: response.expiresIn,
        tokenType: response.tokenType,
      });
      console.log("Auth: ✓ Access token refreshed successfully");
      return true;
    } catch (error) {
      // Only clear auth if the refresh token itself is invalid (401)
      // This is the only unrecoverable error - token cannot be refreshed
      if (error instanceof Error && error.message.includes("401")) {
        console.warn("Auth: Refresh token invalid (401), clearing auth state");
        clearAuth();
        redirectToLogin();
      } else {
        // Network errors, parsing errors, etc. are retryable
        // Don't clear auth, just log and return false for retry on next attempt
        console.debug(
          "Auth: Token refresh failed (retryable, will retry later)",
        );
      }
      return false;
    }
  },
};
