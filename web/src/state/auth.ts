import { atom } from 'nanostores';
import type { IUser } from '@/types/Auth';
import { env } from '@/lib/env';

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

export type AuthState = {
  isAuthenticated: boolean;
  user: IUser | null;
  isLoading: boolean;
  error: string | null;
};

const hardcodedUser: IUser = {
  id: '123',
  displayName: 'Test User',
  email: 'testuser@example.com',
  photoURL: null,
  '@meta': { isPremium: false }
};

const initialState: AuthState = {
  isAuthenticated: true,
  user: hardcodedUser,
  isLoading: false,
  error: null,
};

// Atoms
export const $authState = atom<AuthState>(initialState);
export const $loginFormData = atom<LoginFormData>({ email: '', password: '' });
export const $signUpFormData = atom<SignUpFormData>({ 
  displayName: '', 
  email: '', 
  password: '', 
  confirmPassword: '' 
});

// Actions
export const authActions = {
  setLoading: (loading: boolean) => {
    $authState.set({ ...$authState.get(), isLoading: loading });
  },

  setError: (error: string | null) => {
    $authState.set({ ...$authState.get(), error });
  },

  setUser: (user: IUser | null) => {
    $authState.set({ 
      ...$authState.get(), 
      user, 
      isAuthenticated: !!user,
      error: null 
    });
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
      // TODO: Replace with actual API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Mock successful login
      const mockUser: IUser = {
        id: 'user-123',
        displayName: 'John Doe',
        email: credentials.email,
        photoURL: null,
        '@meta': { isPremium: false }
      };

      authActions.setUser(mockUser);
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

      // TODO: Replace with actual API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Mock successful signup
      const mockUser: IUser = {
        id: 'user-' + Date.now(),
        displayName: userData.displayName,
        email: userData.email,
        photoURL: null,
        '@meta': { isPremium: false }
      };

      authActions.setUser(mockUser);
      authActions.resetSignUpForm();
      return true;
    } catch (error) {
      authActions.setError(error instanceof Error ? error.message : 'Sign up failed');
      return false;
    } finally {
      authActions.setLoading(false);
    }
  },

  logout: () => {
    $authState.set(initialState);
  },

  clearError: () => {
    authActions.setError(null);
  },

  googleAuth: async (): Promise<boolean> => {
    authActions.setLoading(true);
    authActions.setError(null);

    try {
      // Open Google OAuth popup
      const popup = window.open(
        `${env.PUBLIC_API_URL || env.PUBLIC_BACKEND_BASE_URL}/auth/google`,
        'google-auth',
        'width=500,height=600,scrollbars=yes,resizable=yes'
      );

      if (!popup) {
        throw new Error('Could not open Google authentication popup');
      }

      // Wait for popup to complete authentication
      const authResult = await new Promise<{user: IUser} | {error: string}>((resolve, reject) => {
        const checkClosed = setInterval(() => {
          if (popup.closed) {
            clearInterval(checkClosed);
            reject(new Error('Authentication cancelled'));
          }
        }, 1000);

        // Listen for message from popup
        const handleMessage = (event: MessageEvent) => {
          if (event.origin !== (env.PUBLIC_API_URL || env.PUBLIC_BACKEND_BASE_URL)) {
            return;
          }

          clearInterval(checkClosed);
          window.removeEventListener('message', handleMessage);
          popup.close();

          if (event.data.success) {
            resolve({ user: event.data.user });
          } else {
            resolve({ error: event.data.error || 'Google authentication failed' });
          }
        };

        window.addEventListener('message', handleMessage);
      });

      if ('error' in authResult) {
        throw new Error(authResult.error);
      }

      authActions.setUser(authResult.user);
      return true;
    } catch (error) {
      authActions.setError(error instanceof Error ? error.message : 'Google authentication failed');
      return false;
    } finally {
      authActions.setLoading(false);
    }
  }
};