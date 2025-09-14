import { useEffect } from 'react';
import { initializeAuth } from '@/lib/auth-init';

/**
 * Component to initialize auth when the app starts
 * Should be included in the root layout or main app component
 */
export function AuthInitializer() {
  useEffect(() => {
    initializeAuth();
  }, []);

  return null;
}