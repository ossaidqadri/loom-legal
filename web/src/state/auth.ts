import { atom, computed } from 'nanostores';
import type { IUser } from '@/types/Auth';
import { AUTH_ENDPOINTS } from '@/lib/endpoints';

export type LoginFormData = {
  email: string;
  password: string;
};

export type SignUpFormData = {
  displayName: string;
  email: string;
  password: string;
  confirmPassword: string;
};

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  idToken: string;
  expiresIn: number;
  tokenType: string;
}

export type AuthState = {
  isAuthenticated: boolean;
  user: IUser | null;
  tokens: AuthTokens | null;
  isLoading: boolean;
  error: string | null;
};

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
// STORAGE FUNCTIONS
// =============================================================================
const TOKEN_STORAGE_KEY = 'lexa_auth_tokens';
const USER_STORAGE_KEY = 'lexa_user_data';

function saveTokensToStorage(tokens: AuthTokens): void {
  try {
    localStorage.setItem(TOKEN_STORAGE_KEY, JSON.stringify(tokens));
  } catch (error) {
    console.error('Failed to save tokens to storage:', error);
  }
}

function loadTokensFromStorage(): AuthTokens | null {
  try {
    const stored = localStorage.getItem(TOKEN_STORAGE_KEY);
    return stored ? JSON.parse(stored) : null;
  } catch (error) {
    console.error('Failed to load tokens from storage:', error);
    return null;
  }
}

function saveUserToStorage(user: IUser): void {
  try {
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
  } catch (error) {
    console.error('Failed to save user to storage:', error);
  }
}

function loadUserFromStorage(): IUser | null {
  try {
    const stored = localStorage.getItem(USER_STORAGE_KEY);
    return stored ? JSON.parse(stored) : null;
  } catch (error) {
    console.error('Failed to load user from storage:', error);
    return null;
  }
}

function clearAuthStorage(): void {
  try {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    localStorage.removeItem(USER_STORAGE_KEY);
  } catch (error) {
    console.error('Failed to clear auth storage:', error);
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

function transformBackendUserToLocal(backendUser: any): IUser {
  return {
    id: backendUser.id || backendUser._id,
    displayName: backendUser.name,
    email: backendUser.email,
    photoURL: backendUser.avatar || null,
    '@meta': { 
      isPremium: backendUser.subscription?.plan === 'Pro' || backendUser.subscription?.plan === 'Enterprise'
    }
  };
}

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
    
    // Save to storage
    saveTokensToStorage(tokens);
    saveUserToStorage(user);
  },

  clearAuth: () => {
    $authState.set(initialState);
    clearAuthStorage();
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
      const { authService } = await import('@/services/auth.service');
      const response = await authService.login(credentials);

      // Transform backend user data to local format
      const user = transformBackendUserToLocal(response.user);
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

      const { authService } = await import('@/services/auth.service');
      const response = await authService.register({
        name: userData.displayName,
        email: userData.email,
        password: userData.password,
      });

      // Transform backend user data to local format
      const user = transformBackendUserToLocal(response.user);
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
        const { authService } = await import('@/services/auth.service');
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
      const { authService } = await import('@/services/auth.service');
      const response = await authService.refreshToken(currentTokens.refreshToken);

      // Update tokens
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

      saveTokensToStorage(tokens);
      return true;
    } catch (error) {
      // Refresh failed, clear auth state
      authActions.clearAuth();
      return false;
    }
  },

  initializeFromStorage: () => {
    try {
      const tokens = loadTokensFromStorage();
      const user = loadUserFromStorage();
      
      if (tokens && user) {
        // Check if tokens are expired
        const now = Date.now() / 1000;
        try {
          const tokenPayload = JSON.parse(atob(tokens.accessToken.split('.')[1]));
          
          if (tokenPayload.exp > now) {
            // Tokens are still valid
            authActions.setAuthSuccess(user, tokens);
          } else {
            // Tokens are expired, try to refresh
            authActions.refreshToken();
          }
        } catch {
          // Invalid token format, clear storage
          clearAuthStorage();
        }
      }
    } catch (error) {
      console.error('Failed to initialize auth from storage:', error);
      clearAuthStorage();
    }
  },

  clearError: () => {
    authActions.setError(null);
  },
};

// =============================================================================
// UTILITY EXPORTS
// =============================================================================
export { getAuthHeader };