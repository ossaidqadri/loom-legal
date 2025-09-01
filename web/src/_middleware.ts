import { defineMiddleware } from 'astro:middleware';
import { env } from './lib/env';

export const onRequest = defineMiddleware((context, next) => {
  // Handle CORS for API requests
  if (context.request.method === 'OPTIONS') {
    return new Response(null, {
      status: 200,
      headers: {
        'Access-Control-Allow-Origin': getAllowedOrigin(context.request),
        'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Requested-With',
        'Access-Control-Allow-Credentials': 'true',
        'Access-Control-Max-Age': '86400', // 24 hours
      }
    });
  }

  // Set CORS headers for actual requests
  const response = next();
  
  return response.then(res => {
    // Only set CORS headers if this is an API route or needs CORS
    if (context.url.pathname.startsWith('/api/') || shouldAllowCORS(context.request)) {
      res.headers.set('Access-Control-Allow-Origin', getAllowedOrigin(context.request));
      res.headers.set('Access-Control-Allow-Credentials', 'true');
      
      // Set security headers for production
      if (env.PUBLIC_ENVIRONMENT === 'production') {
        res.headers.set('X-Content-Type-Options', 'nosniff');
        res.headers.set('X-Frame-Options', 'DENY');
        res.headers.set('X-XSS-Protection', '1; mode=block');
        res.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
        
        // Basic CSP header - should be customized based on your needs
        res.headers.set(
          'Content-Security-Policy',
          "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; font-src 'self' https:; connect-src 'self' " + 
          `${env.PUBLIC_BACKEND_BASE_URL} ${env.PUBLIC_AI_BASE_URL} ${env.PUBLIC_BACKEND_WEBSOCKET_URL.replace('ws://', 'wss://').replace('ws:', 'wss:')} ${env.PUBLIC_AI_WEBSOCKET_URL.replace('ws://', 'wss://').replace('ws:', 'wss:')};`
        );
      }
    }
    
    return res;
  });
});

function getAllowedOrigin(request: Request): string {
  const origin = request.headers.get('origin');
  const allowedOrigins = env.PUBLIC_ALLOWED_ORIGINS?.split(',').map(o => o.trim()) || [];
  
  // For development, allow localhost origins
  if (env.PUBLIC_ENVIRONMENT === 'development') {
    if (origin && (
      origin.startsWith('http://localhost:') || 
      origin.startsWith('http://127.0.0.1:') ||
      allowedOrigins.includes(origin)
    )) {
      return origin;
    }
  }
  
  // For production/staging, only allow explicitly configured origins
  if (origin && allowedOrigins.includes(origin)) {
    return origin;
  }
  
  // Fallback to first allowed origin or '*' for development
  return allowedOrigins[0] || (env.PUBLIC_ENVIRONMENT === 'development' ? '*' : 'null');
}

function shouldAllowCORS(request: Request): boolean {
  // Add logic to determine if CORS headers should be set
  // For now, allow CORS for requests with Origin header
  return !!request.headers.get('origin');
}