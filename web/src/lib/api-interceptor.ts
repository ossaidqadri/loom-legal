import { $authState, authActions } from '@/state/auth';
import { authService } from '@/services/auth.service';

/**
 * Add Authorization header to API requests
 */
export function addAuthHeader(headers: HeadersInit = {}): HeadersInit {
  const state = $authState.get();

  if (state.tokens?.accessToken) {
    return {
      ...headers,
      'Authorization': `${state.tokens.tokenType} ${state.tokens.accessToken}`
    };
  }

  return headers;
}

/**
 * Interceptor for API requests to handle auth automatically
 */
export async function authenticatedFetch(
  url: string | URL,
  options: RequestInit = {}
): Promise<Response> {
  // Add auth header
  const headers = addAuthHeader(options.headers);

  let response = await fetch(url, {
    ...options,
    headers,
  });

  // Handle 401 Unauthorized - try to refresh token
  if (response.status === 401) {
    const refreshSuccess = await authActions.refreshToken();

    if (refreshSuccess) {
      // Retry with new token
      const newHeaders = addAuthHeader(options.headers);
      response = await fetch(url, {
        ...options,
        headers: newHeaders,
      });
    } else {
      // Refresh failed, redirect to login
      if (typeof window !== 'undefined') {
        window.location.href = '/auth/login';
      }
    }
  }

  return response;
}

/**
 * Check if token is expired and refresh if needed
 */
export async function ensureValidToken(): Promise<boolean> {
  const state = $authState.get();

  if (!state.tokens) {
    return false;
  }

  // Check if token is expired or near expiry
  if (authService.isTokenExpired(state.tokens.accessToken) ||
      authService.isTokenNearExpiry(state.tokens)) {
    return await authActions.refreshToken();
  }

  return true;
}