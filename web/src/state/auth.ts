import type { IAuthTokens, IUser } from "@shared-types";
import { atom } from "nanostores";
import { clientCookies } from "@/lib/auth/cookies";
import { authService } from "@/services/auth.service";
import { showToast } from "@/lib/toast";
import { AUTH_TIMING } from "@/auth/config";

interface AuthState {
  isAuthenticated: boolean;
  user: IUser | null;
  tokens: IAuthTokens | null;
  isLoading: boolean;
  isInitialized: boolean;
  error: string | null;
  loginForm: { email: ""; password: "" };
  onboardForm: {
    displayName: "";
    email: "";
    password: "";
    confirmPassword: "";
  };
}

const initialState: AuthState = {
  isAuthenticated: false,
  user: null,
  tokens: null,
  isLoading: false,
  isInitialized: false,
  error: null,
  loginForm: { email: "", password: "" },
  onboardForm: {
    displayName: "",
    email: "",
    password: "",
    confirmPassword: "",
  },
};

export const $auth = atom<AuthState>(initialState);

function saveAuth(user: IUser, tokens: IAuthTokens): void {
  const currentState = $auth.get();

  // Avoid unnecessary state updates if nothing changed
  if (
    currentState.isAuthenticated &&
    currentState.user?.id === user.id &&
    currentState.tokens?.accessToken === tokens.accessToken
  ) {
    console.log("Auth: State unchanged, skipping update");
    return;
  }

  console.log("Auth: Saving auth state for user:", user.email);

  $auth.set({
    ...currentState,
    user,
    tokens,
    isAuthenticated: true,
    isLoading: false,
    isInitialized: true,
    error: null,
  });
  clientCookies.setAuthCookies(tokens, user);
  startTokenRefreshTimer();
}

function clearAuth(): void {
  console.log("Auth: Clearing auth state");
  console.trace("Auth: clearAuth stack trace");
  $auth.set(initialState);
  clientCookies.clearAuthCookies();
  stopTokenRefreshTimer();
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

function isTokenNearExpiry(tokens: IAuthTokens): boolean {
  const payload = authService.decodeToken(tokens.accessToken);
  if (!payload?.exp) return true;

  return AUTH_TIMING.isTokenNearExpiry(payload.exp);
}

let tokenRefreshTimer: NodeJS.Timeout | null = null;
let visibilityChangeHandler: (() => Promise<void>) | null = null;

function startTokenRefreshTimer(): void {
  stopTokenRefreshTimer();

  const authState = $auth.get();
  if (!authState.tokens) return;

  // Calculate when token will expire
  const payload = authService.decodeToken(authState.tokens.accessToken);
  if (!payload?.exp) {
    console.warn("Auth: Could not decode token payload, refresh timer not set");
    return;
  }

  const secondsUntilRefresh = AUTH_TIMING.getTokenRefreshDelay(payload.exp);

  // Only set timer if token needs refresh in the future
  if (secondsUntilRefresh > 0) {
    console.log(
      `Auth: Token refresh scheduled in ${Math.round(secondsUntilRefresh / 60)} minutes`,
    );

    // Set single timeout to refresh at the right time
    tokenRefreshTimer = setTimeout(async () => {
      console.log("Auth: Token near expiry, refreshing proactively...");
      try {
        const success = await auth.refreshToken();
        if (success) {
          // After successful refresh, schedule the next refresh
          startTokenRefreshTimer();
        } else {
          console.warn("Auth: Proactive token refresh failed, will retry on next visibility change");
        }
      } catch (error) {
        console.warn("Auth: Proactive token refresh error:", error);
      }
    }, secondsUntilRefresh * 1000);
  } else {
    // Token expires soon, refresh immediately
    console.log("Auth: Token near expiry, refreshing immediately...");
    auth.refreshToken().catch((error) => {
      console.warn("Auth: Immediate token refresh failed:", error);
    });
  }

  // Handle page visibility changes (check if refresh needed when page becomes visible)
  if (typeof document !== "undefined") {
    visibilityChangeHandler = async () => {
      if (!document.hidden) {
        const authState = $auth.get();
        if (
          authState.isAuthenticated &&
          authState.tokens &&
          isTokenNearExpiry(authState.tokens)
        ) {
          console.log(
            "Auth: Page visible and token near expiry, refreshing...",
          );
          try {
            await auth.refreshToken();
          } catch (error) {
            console.warn("Auth: Visibility-triggered token refresh failed:", error);
          }
        }
      }
    };

    document.addEventListener("visibilitychange", visibilityChangeHandler);
  }
}

function stopTokenRefreshTimer(): void {
  if (tokenRefreshTimer) {
    clearTimeout(tokenRefreshTimer);
    tokenRefreshTimer = null;
  }

  if (visibilityChangeHandler && typeof document !== "undefined") {
    document.removeEventListener("visibilitychange", visibilityChangeHandler);
    visibilityChangeHandler = null;
  }
}

export const auth = {
  handleLoginFormChange(field: string, value: string) {
    const state = $auth.get();
    $auth.set({
      ...state,
      loginForm: {
        ...state.loginForm,
        [field]: value,
      },
    });
  },

  handleOnboardFormChange(field: string, value: string) {
    const state = $auth.get();
    $auth.set({
      ...state,
      onboardForm: {
        ...state.onboardForm,
        [field]: value,
      },
    });
  },

  async login(): Promise<boolean> {
    const credentials = $auth.get().loginForm;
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
      return true;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Login failed";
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
    const userData = $auth.get().onboardForm;
    if (userData.password !== userData.confirmPassword) {
      $auth.set({ ...$auth.get(), error: "Passwords do not match" });
      showToast.error("Sign up failed", "Passwords do not match");
      return false;
    }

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
      return true;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Sign up failed";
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
    if (tokens) {
      try {
        await authService.logout(tokens.accessToken);
      } catch (error) {
        console.error("Logout request failed:", error);
      }
    }
    clearAuth();
  },

  init(): void {
    try {
      const currentState = $auth.get();

      // If already loading, skip to prevent race conditions
      if (currentState.isLoading) {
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

      // Set loading state during initialization
      $auth.set({ ...currentState, isLoading: true });

      if (!tokens || !user) {
        console.log("Auth: No tokens found, clearing state");
        clientCookies.clearAuthCookies();
        $auth.set({ ...initialState, isLoading: false, isInitialized: true });
        return;
      }

      // Check if access token is expired
      if (authService.isTokenExpired(tokens.accessToken)) {
        console.log("Auth: Access token expired, attempting refresh...");
        // Try to refresh using refresh token
        auth.refreshToken().then((success) => {
          if (!success) {
            console.log("Auth: Refresh failed, clearing cookies");
            clientCookies.clearAuthCookies();
            $auth.set({ ...initialState, isLoading: false, isInitialized: true });
          }
        });
        return;
      }

      // Access token is valid
      console.log("Auth: Initializing with valid tokens from cookies");
      saveAuth(user, tokens);
    } catch (error) {
      console.error("Failed to initialize auth:", error);
      clientCookies.clearAuthCookies();
      $auth.set({ ...initialState, isLoading: false, isInitialized: true });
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
    if (!state.isAuthenticated || !state.user) return false;

    $auth.set({ ...state, isLoading: true, error: null });

    try {
      // TODO: Implement authService.updateProfile
      // const updatedUser = await authService.updateProfile(userData);
      const updatedUser = { ...state.user, ...userData }; // Placeholder

      $auth.set({
        ...state,
        user: updatedUser,
        isLoading: false,
      });

      // Update cookies if necessary
      const tokens = state.tokens;
      if (tokens) {
        clientCookies.setAuthCookies(tokens, updatedUser);
      }

      return true;
    } catch (error) {
      $auth.set({
        ...state,
        error: error instanceof Error ? error.message : "Profile update failed",
        isLoading: false,
      });
      return false;
    }
  },

  async refreshToken(): Promise<boolean> {
    const currentState = $auth.get();
    const tokens = currentState.tokens;
    const user = currentState.user;

    if (!tokens?.refreshToken || !user) return false;

    try {
      const response = await authService.refreshToken(tokens.refreshToken);
      saveAuth(user, {
        accessToken: response.accessToken,
        refreshToken: response.refreshToken,
        idToken: response.idToken,
        expiresIn: response.expiresIn,
        tokenType: response.tokenType,
      });
      return true;
    } catch (_error) {
      clearAuth();
      return false;
    }
  },
};
