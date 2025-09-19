import { useStore } from '@nanostores/react';
import { $isAuthenticated, $authLoading, $currentUser, $authError } from '@/state/auth';

/**
 * Hook for accessing auth state in components
 */
export function useAuth() {
  const isAuthenticated = useStore($isAuthenticated);
  const authLoading = useStore($authLoading);
  const currentUser = useStore($currentUser);
  const authError = useStore($authError);

  return {
    isAuthenticated,
    isLoading: authLoading,
    user: currentUser,
    error: authError,
  };
}