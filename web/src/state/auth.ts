import { atom, computed } from 'nanostores';
import type { IUser, IAuthTokens, ILoginCredentials, ISignUpData, IAuthState } from '@shared-types';
import { AUTH_ENDPOINTS } from '@/lib/endpoints';
import { authService } from '@/services/auth.service';
import { clientCookies } from '@/lib/auth/cookies';

export type LoginFormData = ILoginCredentials;

export type SignUpFormData = ISignUpData;

export type AuthTokens = IAuthTokens;

export type AuthState = IAuthState;

const initialState: AuthState = {
  isAuthenticated: false,
  user: null,
  tokens: null,
  isLoading: false,
  error: null,
};

// =============================================================================
// ATOMS
// =============================================================================
export const $authState = atom<AuthState>(initialState);
export const $loginFormData = atom<LoginFormData>({ email: '', password: '' });
export const $signUpFormData = atom<SignUpFormData>({ 
  displayName: '', 
  email: '', 
  password: '', 
  confirmPassword: '' 
});

// =============================================================================
// COMPUTED VALUES
// =============================================================================
export const $isAuthenticated = computed($authState, (state) => state.isAuthenticated);
export const $currentUser = computed($authState, (state) => state.user);
export const $authTokens = computed($authState, (state) => state.tokens);
export const $authLoading = computed($authState, (state) => state.isLoading);
export const $authError = computed($authState, (state) => state.error);

export const $userInitials = computed($currentUser, (user) => {
  if (!user?.displayName) return null;
  return user.displayName
    .split(' ')
    .map(n => n[0])
    .join('')
    .toUpperCase();
});

// =============================================================================
// COOKIE FUNCTIONS
// =============================================================================

function saveAuthToCookies(tokens: AuthTokens, user: IUser): void {
  try {
    clientCookies.setAuthCookies(tokens, user);
  } catch (error) {
    console.error('Failed to save auth to cookies:', error);
  }
}

function loadAuthFromCookies(): { tokens: AuthTokens | null; user: IUser | null } {
  try {
    return clientCookies.getAuthFromCookies();
  } catch (error) {
    console.error('Failed to load auth from cookies:', error);
    return { tokens: null, user: null };
  }
}

function clearAuthCookies(): void {
  try {
    clientCookies.clearAuthCookies();
  } catch (error) {
    console.error('Failed to clear auth cookies:', error);
  }
}

// =============================================================================
// API HELPERS
// =============================================================================
async function makeAuthRequest(url: string, options: RequestInit = {}): Promise<any> {
  try {
    const response = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || `HTTP ${response.status}`);
    }

    return data;
  } catch (error) {
    throw error instanceof Error ? error : new Error('Network error');
  }
}

function getAuthHeader(): string | null {
  const state = $authState.get();
  return state.tokens ? `${state.tokens.tokenType} ${state.tokens.accessToken}` : null;
}

// This function is now replaced by the shared transform utility

// =============================================================================
// ACTIONS
// =============================================================================
export const authActions = {
  setLoading: (loading: boolean) => {
    $authState.set({ ...$authState.get(), isLoading: loading });
  },

  setError: (error: string | null) => {
    $authState.set({ ...$authState.get(), error });
  },

  setAuthSuccess: (user: IUser, tokens: AuthTokens) => {
    $authState.set({
      user,
      tokens,
      isAuthenticated: true,
      isLoading: false,
      error: null,
    });

    // Save to cookies
    saveAuthToCookies(tokens, user);
  },

  clearAuth: () => {
    $authState.set(initialState);
    clearAuthCookies();
  },

  updateLoginForm: (field: keyof LoginFormData, value: string) => {
    $loginFormData.set({ ...$loginFormData.get(), [field]: value });
  },

  updateSignUpForm: (field: keyof SignUpFormData, value: string) => {
    $signUpFormData.set({ ...$signUpFormData.get(), [field]: value });
  },

  resetLoginForm: () => {
    $loginFormData.set({ email: '', password: '' });
  },

  resetSignUpForm: () => {
    $signUpFormData.set({ 
      displayName: '', 
      email: '', 
      password: '', 
      confirmPassword: '' 
    });
  },

  login: async (credentials: LoginFormData): Promise<boolean> => {
    authActions.setLoading(true);
    authActions.setError(null);

    try {
      const response = await authService.login(credentials);

      // User data is already transformed by the auth service
      const user = response.user;
      const tokens: AuthTokens = {
        accessToken: response.accessToken,
        refreshToken: response.refreshToken,
        idToken: response.idToken,
        expiresIn: response.expiresIn,
        tokenType: response.tokenType,
      };

      authActions.setAuthSuccess(user, tokens);
      authActions.resetLoginForm();
      return true;
    } catch (error) {
      authActions.setError(error instanceof Error ? error.message : 'Login failed');
      return false;
    } finally {
      authActions.setLoading(false);
    }
  },

  signUp: async (userData: SignUpFormData): Promise<boolean> => {
    authActions.setLoading(true);
    authActions.setError(null);

    try {
      if (userData.password !== userData.confirmPassword) {
        throw new Error('Passwords do not match');
      }

      const response = await authService.register({
        name: userData.displayName,
        email: userData.email,
        password: userData.password,
      });

      // User data is already transformed by the auth service
      const user = response.user;
      const tokens: AuthTokens = {
        accessToken: response.accessToken,
        refreshToken: response.refreshToken,
        idToken: response.idToken,
        expiresIn: response.expiresIn,
        tokenType: response.tokenType,
      };

      authActions.setAuthSuccess(user, tokens);
      authActions.resetSignUpForm();
      return true;
    } catch (error) {
      authActions.setError(error instanceof Error ? error.message : 'Sign up failed');
      return false;
    } finally {
      authActions.setLoading(false);
    }
  },

  logout: async (): Promise<void> => {
    try {
      // Try to call logout endpoint to invalidate server-side session
      const tokens = $authState.get().tokens;
      if (tokens) {
        await authService.logout(tokens.accessToken);
      }
    } catch (error) {
      // Even if logout fails on server, clear local state
      console.error('Logout request failed:', error);
    } finally {
      authActions.clearAuth();
    }
  },

  refreshToken: async (): Promise<boolean> => {
    const currentTokens = $authState.get().tokens;
    if (!currentTokens?.refreshToken) return false;

    try {
      const response = await authService.refreshToken(currentTokens.refreshToken);

      // Update tokens from backend response
      const tokens: AuthTokens = {
        accessToken: response.accessToken,
        refreshToken: response.refreshToken,
        idToken: response.idToken,
        expiresIn: response.expiresIn,
        tokenType: response.tokenType,
      };

      $authState.set({
        ...$authState.get(),
        tokens,
      });

      saveAuthToCookies(tokens, $authState.get().user!);
      return true;
    } catch (error) {
      // Refresh failed, clear auth state
      authActions.clearAuth();
      return false;
    }
  },

  initializeFromCookies: () => {
    try {
      const { tokens, user } = loadAuthFromCookies();

      if (tokens && user) {
        // Check if tokens are expired
        const now = Date.now() / 1000;
        try {
          const tokenPayload = JSON.parse(atob(tokens.accessToken.split('.')[1]));

          if (tokenPayload.exp > now) {
            // Tokens are still valid
            authActions.setAuthSuccess(user, tokens);
          } else {
            // Tokens are expired, clear them
            clearAuthCookies();
          }
        } catch (tokenError) {
          // Invalid token format, clear cookies
          if (process.env.NODE_ENV === 'development') {
            console.error('Invalid token format:', tokenError);
          }
          clearAuthCookies();
        }
      }
    } catch (error) {
      if (process.env.NODE_ENV === 'development') {
        console.error('Failed to initialize auth from cookies:', error);
      }
      clearAuthCookies();
    }
  },


  // Legacy method for backward compatibility
  initializeFromStorage: () => {
    console.warn('initializeFromStorage is deprecated, use initializeFromCookies instead');
    authActions.initializeFromCookies();
  },

  clearError: () => {
    authActions.setError(null);
  },
};

// =============================================================================
// UTILITY EXPORTS
// =============================================================================
export { getAuthHeader };