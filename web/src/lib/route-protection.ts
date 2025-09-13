// Define which routes require authentication
export const PROTECTED_ROUTES = [
  '/home',
  '/documents',
  '/folders',
  '/settings',
  '/profile',
  '/ai-chat',
];

// Define which routes should redirect authenticated users
export const AUTH_ROUTES = [
  '/auth/login',
  '/auth/onboard',
  '/auth/register',
];

// Public routes that don't require auth but don't redirect authenticated users
export const PUBLIC_ROUTES = [
  '/',
  '/about',
  '/privacy',
  '/terms',
];

export function isProtectedRoute(pathname: string): boolean {
  return PROTECTED_ROUTES.some(route => 
    pathname === route || pathname.startsWith(route + '/')
  );
}

export function isAuthRoute(pathname: string): boolean {
  return AUTH_ROUTES.some(route => 
    pathname === route || pathname.startsWith(route + '/')
  );
}

export function isPublicRoute(pathname: string): boolean {
  return PUBLIC_ROUTES.includes(pathname);
}

export function getRedirectUrl(pathname: string, isAuthenticated: boolean): string | null {
  if (isProtectedRoute(pathname) && !isAuthenticated) {
    return `/auth/login?redirect=${encodeURIComponent(pathname)}`;
  }
  
  if (isAuthRoute(pathname) && isAuthenticated) {
    return '/home';
  }
  
  return null;
}