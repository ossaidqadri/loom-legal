import { atom } from 'nanostores';
import type { IUser, IAuthTokens } from '@shared-types';
import { authService } from '@/services/auth.service';
import { clientCookies } from '@/lib/auth/cookies';

interface AuthState {
  isAuthenticated: boolean;
  user: IUser | null;
  tokens: IAuthTokens | null;
  isLoading: boolean;
  error: string | null;
}

const initialState: AuthState = {
  isAuthenticated: false,
  user: null,
  tokens: null,
  isLoading: false,
  error: null,
};

export const $auth = atom<AuthState>(initialState);

function saveAuth(user: IUser, tokens: IAuthTokens): void {
  const currentState = $auth.get();

  // Avoid unnecessary state updates if nothing changed
  if (currentState.isAuthenticated &&
      currentState.user?.id === user.id &&
      currentState.tokens?.accessToken === tokens.accessToken) {
    console.log('Auth: State unchanged, skipping update');
    return;
  }

  console.log('Auth: Saving auth state for user:', user.email);

  $auth.set({
    user,
    tokens,
    isAuthenticated: true,
    isLoading: false,
    error: null,
  });
  clientCookies.setAuthCookies(tokens, user);
  startTokenRefreshTimer();
}

function clearAuth(): void {
  console.log('Auth: Clearing auth state');
  console.trace('Auth: clearAuth stack trace');
  $auth.set(initialState);
  clientCookies.clearAuthCookies();
  stopTokenRefreshTimer();
}

export function getAuthHeader(): string | null {
  const state = $auth.get();
  return state.tokens ? `${state.tokens.tokenType} ${state.tokens.accessToken}` : null;
}

export function getUserInitials(user: IUser | null): string | null {
  if (!user?.displayName) return null;
  return user.displayName
    .split(' ')
    .map(n => n[0])
    .join('')
    .toUpperCase();
}

function isTokenNearExpiry(tokens: IAuthTokens): boolean {
  const payload = authService.decodeToken(tokens.accessToken);
  if (!payload?.exp) return true;

  const now = Date.now() / 1000;
  const fiveMinutes = 5 * 60; // 5 minutes

  return (payload.exp - now) < fiveMinutes;
}

let tokenRefreshTimer: NodeJS.Timeout | null = null;
let visibilityChangeHandler: (() => Promise<void>) | null = null;

function startTokenRefreshTimer(): void {
  stopTokenRefreshTimer();

  // Check every 2 minutes
  tokenRefreshTimer = setInterval(async () => {
    const authState = $auth.get();

    // Skip if page is hidden to save resources
    if (typeof document !== 'undefined' && document.hidden) return;

    if (authState.isAuthenticated && authState.tokens && !authState.isLoading) {
      if (isTokenNearExpiry(authState.tokens)) {
        console.log('Token near expiry, refreshing proactively...');
        try {
          await auth.refreshToken();
        } catch (error) {
          console.warn('Proactive token refresh failed:', error);
        }
      }
    }
  }, 2 * 60 * 1000); // 2 minutes

  // Handle page visibility changes
  if (typeof document !== 'undefined') {
    visibilityChangeHandler = async () => {
      if (!document.hidden) {
        // Page became visible, check if we need immediate refresh
        const authState = $auth.get();
        if (authState.isAuthenticated && authState.tokens && isTokenNearExpiry(authState.tokens)) {
          console.log('Page visible and token near expiry, refreshing immediately...');
          try {
            await auth.refreshToken();
          } catch (error) {
            console.warn('Visibility-triggered token refresh failed:', error);
          }
        }
      }
    };

    document.addEventListener('visibilitychange', visibilityChangeHandler);
  }
}

function stopTokenRefreshTimer(): void {
  if (tokenRefreshTimer) {
    clearInterval(tokenRefreshTimer);
    tokenRefreshTimer = null;
  }

  if (visibilityChangeHandler && typeof document !== 'undefined') {
    document.removeEventListener('visibilitychange', visibilityChangeHandler);
    visibilityChangeHandler = null;
  }
}

export const auth = {
  async login(credentials: { email: string; password: string }): Promise<boolean> {
    $auth.set({ ...$auth.get(), isLoading: true, error: null });

    try {
      const response = await authService.login(credentials);
      saveAuth(response.user, {
        accessToken: response.accessToken,
        refreshToken: response.refreshToken,
        idToken: response.idToken,
        expiresIn: response.expiresIn,
        tokenType: response.tokenType,
      });
      return true;
    } catch (error) {
      $auth.set({ ...$auth.get(), error: error instanceof Error ? error.message : 'Login failed', isLoading: false });
      return false;
    }
  },

  async signUp(userData: { displayName: string; email: string; password: string; confirmPassword: string }): Promise<boolean> {
    if (userData.password !== userData.confirmPassword) {
      $auth.set({ ...$auth.get(), error: 'Passwords do not match' });
      return false;
    }

    $auth.set({ ...$auth.get(), isLoading: true, error: null });

    try {
      const response = await authService.register({
        name: userData.displayName,
        email: userData.email,
        password: userData.password,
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
      $auth.set({ ...$auth.get(), error: error instanceof Error ? error.message : 'Sign up failed', isLoading: false });
      return false;
    }
  },

  async logout(): Promise<void> {
    const tokens = $auth.get().tokens;
    if (tokens) {
      try {
        await authService.logout(tokens.accessToken);
      } catch (error) {
        console.error('Logout request failed:', error);
      }
    }
    clearAuth();
  },

  init(): void {
    try {
      const currentState = $auth.get();

      // If already loading, skip to prevent race conditions
      if (currentState.isLoading) {
        console.log('Auth: Already initializing, skipping');
        return;
      }

      const { tokens, user } = clientCookies.getAuthFromCookies();

      // If already authenticated with the same tokens, skip
      if (currentState.isAuthenticated &&
          currentState.user?.id === user?.id &&
          currentState.tokens?.accessToken === tokens?.accessToken) {
        console.log('Auth: Already initialized with same credentials, skipping');
        return;
      }

      // Set loading state during initialization
      $auth.set({ ...currentState, isLoading: true });

      if (tokens && user && !authService.isTokenExpired(tokens.accessToken)) {
        console.log('Auth: Initializing with valid tokens from cookies');
        saveAuth(user, tokens);
      } else {
        console.log('Auth: No valid tokens found, clearing cookies');
        clientCookies.clearAuthCookies();
        $auth.set({ ...initialState, isLoading: false });
      }
    } catch (error) {
      console.error('Failed to initialize auth:', error);
      clientCookies.clearAuthCookies();
      $auth.set({ ...initialState, isLoading: false });
    }
  },

  clearError(): void {
    $auth.set({ ...$auth.get(), error: null });
  },

  cleanup(): void {
    stopTokenRefreshTimer();
  },

  async refreshToken(): Promise<boolean> {
    const tokens = $auth.get().tokens;
    if (!tokens?.refreshToken) return false;

    try {
      const response = await authService.refreshToken(tokens.refreshToken);
      saveAuth($auth.get().user!, {
        accessToken: response.accessToken,
        refreshToken: response.refreshToken,
        idToken: response.idToken,
        expiresIn: response.expiresIn,
        tokenType: response.tokenType,
      });
      return true;
    } catch (error) {
      clearAuth();
      return false;
    }
  },
};