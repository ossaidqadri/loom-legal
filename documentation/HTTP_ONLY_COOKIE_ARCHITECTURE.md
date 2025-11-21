# HTTP-Only Cookie Architecture for Lexa Authentication System

## Overview
This document outlines the architecture for implementing HTTP-only cookies in the Lexa authentication system to enhance security and address XSS vulnerabilities while maintaining the existing microservices architecture.

## Current System Context
- **Frontend**: lexa.deployments.otherdev.com
- **Auth Service**: client5.otherdev.com/authentication/v1/
- **CloudStore Service**: client5.otherdev.com/
- **Current Issue**: JWT tokens accessible to JavaScript, vulnerable to XSS attacks

## New Architecture - HTTP-Only Cookie Implementation

### 1. Authentication Flow Changes
- Auth service directly sets HTTP-only cookies instead of returning tokens to frontend
- Frontend receives only user information, not tokens
- Cookie domain set to `.otherdev.com` to allow cross-subdomain access
- Tokens are completely inaccessible to frontend JavaScript

### 2. Token Management Architecture
- **Server-side token refresh**: Auth service handles all token operations
- **Automatic cookie injection**: Nginx extracts access token from HTTP-only cookie and injects Authorization header for CloudStore requests
- **Path-based routing**: Nginx injects tokens only for specific CloudStore API paths
- **Session validation**: Frontend validates sessions via dedicated endpoints

### 3. HTTP-Only Cookie Configuration
- lexa_access_token: 25-minute expiry (matches access token lifetime)
- lexa_refresh_token: 7-day expiry (matches refresh token lifetime)
- Domain: `.otherdev.com` for cross-subdomain access
- Secure: true (HTTPS only)
- HttpOnly: true (inaccessible to JavaScript)
- SameSite: Lax mode

### 4. Nginx Reverse Proxy Configuration
- Path-based routing for different services on client5.otherdev.com
- Cookie extraction and Authorization header injection for CloudStore paths
- Only injects tokens for CloudStore API routes (documents, folders, chats, etc.)
- Maintains direct routing for auth service endpoints

### 5. API Client Integration
- All API requests automatically include cookies via `credentials: 'include'`
- 401 handling triggers server-side token refresh
- Automatic retry of failed requests after successful refresh
- No direct token management in frontend code

### 6. CloudStore Integration
- CloudStore requests automatically include HTTP-only cookies
- Nginx extracts access token and injects as Authorization header
- Real-time WebSocket connections also benefit from this setup
- No token access needed in frontend CloudStore library

### 7. Security Improvements
- Complete protection against XSS token theft
- Server-side token validation and refresh logic
- No sensitive tokens stored in browser memory
- Enhanced session management capabilities

## Deployment Architecture

### 1. Nginx Configuration Updates
- Update main nginx.conf on client5.otherdev.com server
- Add location blocks for cookie extraction and header injection
- Configure path-based routing for different services
- Implement security headers and rate limiting

### 2. Auth Service Updates
- Modify login/registration endpoints to set HTTP-only cookies
- Create refresh token endpoint that updates cookies server-side
- Add session validation endpoints for frontend
- Implement proper error handling for invalid sessions

### 3. Frontend Updates
- Modify auth state management to not store tokens
- Update API client to work without direct token access
- Adjust user info retrieval to separate endpoint
- Update initialization flow to validate sessions via cookies

### 4. Testing Strategy
- Cookie setting validation across different browsers
- Token refresh flow verification
- API retry mechanisms after refresh
- CloudStore integration functionality verification
- XSS security testing to ensure tokens are not accessible

### 5. Rollout Plan
1. Deploy updated auth service with cookie-only response
2. Update nginx configuration with header injection rules
3. Deploy updated frontend without token storage
4. Monitor and validate all functionality
5. Deprecate old token-handling code paths

### 6. Infrastructure Requirements
- Nginx with lua module for advanced cookie extraction (if needed)
- SSL certificates for all domains
- Load balancer configuration updates if applicable
- Monitoring for cookie-based session health

## Benefits of New Architecture

### 1. Security Enhancement
- Complete protection against XSS token theft
- Server-side token validation
- Reduced attack surface

### 2. Simplified Frontend Logic
- No token management in frontend state
- Cleaner authentication code
- Reduced error handling complexity

### 3. Better User Experience
- Seamless token refresh without user intervention
- Consistent session management
- Improved error handling

### 4. Maintainable Architecture
- Clear separation of concerns
- Server-side token logic
- Standardized authentication flow

## Considerations and Risks

### 1. CSRF Vulnerability
- HTTP-only cookies protect against XSS but may be susceptible to CSRF
- Implement proper CSRF tokens as additional security measure
- Consider double-submit cookie pattern for sensitive operations

### 2. Cross-Domain Requests
- Cookie domain configuration must be precise
- Ensure same-origin policy is maintained where required
- Validate cross-domain security implications

### 3. Debugging Complexity
- More difficult to debug token issues
- Additional network layer for Nginx processing
- Need enhanced server-side logging

### 4. Performance Impact
- Additional processing in Nginx for header injection
- Slight overhead in token validation
- Monitor for performance degradation

## Monitoring and Observability
- Track token refresh success/failure rates
- Monitor 401 error patterns and retry logic
- Log session validation failures
- Monitor Nginx header injection performance
- Track CloudStore connection success rates