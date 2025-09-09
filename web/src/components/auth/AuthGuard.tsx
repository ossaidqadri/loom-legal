import React, { useEffect, useState } from 'react';
import { useStore } from '@nanostores/react';
import { $authState, authActions } from '@/state/auth';

interface AuthGuardProps {
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

export const AuthGuard: React.FC<AuthGuardProps> = ({ children, fallback }) => {
  const authState = useStore($authState);
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    const initialize = async () => {
      await authActions.initializeAuth();
      setIsInitialized(true);
    };
    
    initialize();
  }, []);

  // Show loading while checking auth
  if (!isInitialized || authState.isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  // Show login prompt if not authenticated
  if (!authState.isAuthenticated) {
    if (fallback) {
      return <>{fallback}</>;
    }
    
    return (
      <div className="min-h-screen flex items-center justify-center bg-neutral-50">
        <div className="max-w-md w-full bg-white rounded-lg shadow-md p-8">
          <h2 className="text-2xl font-bold text-center mb-4">Authentication Required</h2>
          <p className="text-neutral-600 text-center mb-6">
            Please log in to access this page.
          </p>
          <div className="flex flex-col gap-4">
            <a
              href="/auth/login"
              className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 transition-colors text-center"
            >
              Login
            </a>
            <a
              href="/auth/onboard"
              className="w-full bg-neutral-100 text-neutral-700 py-2 px-4 rounded-md hover:bg-neutral-200 transition-colors text-center"
            >
              Create Account
            </a>
          </div>
        </div>
      </div>
    );
  }

  // User is authenticated, show content
  return <>{children}</>;
};