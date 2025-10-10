import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { initializeAuth, cleanupAuth } from '@/lib/auth-init';

/**
 * Component to initialize auth when the app starts
 * Should be included in the root layout or main app component
 */
export function AuthInitializer() {
  const pathname = usePathname();

  useEffect(() => {
    // Initialize auth on mount and route changes
    initializeAuth();

    // Cleanup on unmount to prevent memory leaks
    return () => {
      cleanupAuth();
    };
  }, [pathname]);

  return null;
}