# Authentication System Documentation

## Overview

The auth system has been completely simplified to eliminate confusion and make debugging easy. It uses a single state atom and a simple API with clear behaviors.

## Core Implementation

### State Structure

```typescript
interface AuthState {
  isAuthenticated: boolean;
  user: IUser | null;
  tokens: IAuthTokens | null;
  isLoading: boolean;
  error: string | null;
}
```

**Single source of truth**: `$auth` atom in `@/state/auth`

### API Surface

```typescript
// State access
const authState = useStore($auth) // Returns full AuthState

// Actions
auth.login(credentials)      // Returns Promise<boolean>
auth.signUp(userData)        // Returns Promise<boolean>
auth.logout()               // Returns Promise<void>
auth.init()                 // Initializes from cookies and starts refresh timer
auth.clearError()           // Clears error state
auth.refreshToken()         // Returns Promise<boolean>
auth.cleanup()              // Stops refresh timer (for cleanup)

// Utilities
getAuthHeader()             // Returns "Bearer token" | null
getUserInitials(user)       // Returns "JD" | null
```

## Usage Patterns

### 1. Using Auth in Components

```tsx
import { useStore } from '@nanostores/react'
import { $auth, auth } from '@/state/auth'

function MyComponent() {
  const { isAuthenticated, user, isLoading, error } = useStore($auth)

  // Access auth state directly
  if (isLoading) return <div>Loading...</div>
  if (!isAuthenticated) return <div>Please login</div>

  return <div>Welcome {user.displayName}</div>
}
```

### 2. Login Form Implementation

```tsx
function LoginForm() {
  const authState = useStore($auth)
  const [formData, setFormData] = useState({ email: '', password: '' })

  const handleSubmit = async (e) => {
    e.preventDefault()
    const success = await auth.login(formData)
    if (success) {
      window.location.href = '/home'
    }
    // Error automatically set in auth state
  }

  return (
    <form onSubmit={handleSubmit}>
      {authState.error && <div className="error">{authState.error}</div>}
      <input
        value={formData.email}
        onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
      />
      <input
        value={formData.password}
        onChange={(e) => setFormData(prev => ({ ...prev, password: e.target.value }))}
      />
      <button disabled={authState.isLoading}>
        {authState.isLoading ? 'Signing in...' : 'Login'}
      </button>
    </form>
  )
}
```

### 3. Sign Up Form Implementation

```tsx
function SignUpForm() {
  const authState = useStore($auth)
  const [formData, setFormData] = useState({
    displayName: '',
    email: '',
    password: '',
    confirmPassword: ''
  })

  const handleSubmit = async (e) => {
    e.preventDefault()
    const success = await auth.signUp(formData)
    if (success) {
      window.location.href = '/home'
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      {authState.error && <div className="error">{authState.error}</div>}
      {/* Form fields */}
    </form>
  )
}
```

### 4. Protected Routes

```tsx
import { useStore } from '@nanostores/react'
import { $auth } from '@/state/auth'

function ProtectedComponent() {
  const { isAuthenticated, isLoading } = useStore($auth)

  if (isLoading) return <div>Loading...</div>

  if (!isAuthenticated) {
    window.location.href = '/auth/login'
    return null
  }

  return <div>Protected content</div>
}
```

### 5. Logout Implementation

```tsx
function LogoutButton() {
  const handleLogout = async () => {
    await auth.logout()
    window.location.href = '/auth/login'
  }

  return <button onClick={handleLogout}>Sign Out</button>
}
```

### 6. Making API Calls

```tsx
import { getAuthHeader } from '@/state/auth'

// Manual API call
const response = await fetch('/api/data', {
  headers: {
    'Authorization': getAuthHeader(), // "Bearer eyJ..."
    'Content-Type': 'application/json'
  }
})

// Using the existing API client (automatically includes auth)
import { apiClient } from '@/services/api-client'
const data = await apiClient.get('/users/profile')
```

## Behaviors

### Authentication Flow

1. **App Initialization**
   ```typescript
   // Called once on app start
   auth.init() // Loads tokens from cookies, validates expiry
   ```

2. **Login Process**
   ```typescript
   const success = await auth.login({ email, password })
   // Sets: isLoading: true → false
   // On success: isAuthenticated: true, user: userData, tokens: tokenData
   // On failure: error: "error message"
   ```

3. **Token Refresh** (Automatic)
   ```typescript
   // Proactive refresh (every 2 minutes, checks if token expires within 5 minutes)
   // Automatic on page visibility change
   // Reactive refresh when API returns 401:
   const refreshed = await auth.refreshToken()
   // If successful: updates tokens and retries request
   // If failed: clears auth state (user logged out)
   ```

4. **Logout Process**
   ```typescript
   await auth.logout()
   // Calls server to invalidate session
   // Clears local state and cookies
   // Resets to initial state
   ```

### State Transitions

```
Initial State:
{ isAuthenticated: false, user: null, tokens: null, isLoading: false, error: null }

During Login:
{ isAuthenticated: false, user: null, tokens: null, isLoading: true, error: null }

Login Success:
{ isAuthenticated: true, user: {...}, tokens: {...}, isLoading: false, error: null }

Login Failure:
{ isAuthenticated: false, user: null, tokens: null, isLoading: false, error: "Invalid credentials" }

During Logout:
{ isAuthenticated: false, user: null, tokens: null, isLoading: false, error: null }
```

### Error Handling

**Automatic Error Setting:**
- Login failures → `error: "Invalid email or password"`
- Sign up failures → `error: "An account with this email already exists"`
- Network errors → `error: "Network error"`
- Token refresh failures → Automatic logout

**Manual Error Clearing:**
```typescript
auth.clearError() // Sets error: null
```

### Token Refresh Management

**Proactive Refresh:**
- Timer runs every 2 minutes when user is authenticated
- Checks if access token expires within 5 minutes
- Automatically refreshes tokens before expiry
- Pauses when page is hidden to save resources
- Triggers immediate refresh when page becomes visible and token is near expiry

**Reactive Refresh:**
- API client automatically handles 401 responses
- Attempts token refresh and retries failed request
- Clears auth state if refresh fails

**Cleanup:**
- Timer automatically started on login/signup/init
- Timer automatically stopped on logout/auth failure
- Manual cleanup available via `auth.cleanup()`

### Cookie Management

**Storage:**
- Access token: `lexa_access_token`
- Refresh token: `lexa_refresh_token`
- User data: `lexa_user_data` (JSON encoded)
- Token type: `lexa_token_type`
- Expires in: `lexa_expires_in`

**Behavior:**
- Automatically saved on login/signup success
- Automatically cleared on logout
- Validated on app initialization
- Expired tokens are automatically removed

## Migration from Old System

### Before (Complex)
```tsx
// Multiple imports needed
import { useStore } from '@nanostores/react'
import { $currentUser, $isAuthenticated, $authLoading, authActions } from '@/state/auth'

function Component() {
  const user = useStore($currentUser)
  const isAuthenticated = useStore($isAuthenticated)
  const loading = useStore($authLoading)

  const handleLogin = async () => {
    await authActions.login(credentials)
  }
}
```

### After (Simple)
```tsx
// Single import
import { useStore } from '@nanostores/react'
import { $auth, auth } from '@/state/auth'

function Component() {
  const { user, isAuthenticated, isLoading } = useStore($auth)

  const handleLogin = async () => {
    await auth.login(credentials)
  }
}
```

## File Structure

```
src/
├── state/
│   └── auth.ts              # Main auth state and actions
├── services/
│   ├── auth.service.ts      # HTTP client for auth APIs
│   └── api-client.ts        # Generic API client with auth
└── lib/
    └── auth/
        ├── cookies.ts       # Cookie utilities
        └── server.ts        # Server-side auth helpers
```

## Debugging Tips

### Check Auth State
```typescript
import { $auth } from '@/state/auth'

// In browser console or component:
console.log($auth.get()) // Shows current auth state
```

### Common Issues

1. **"User not authenticated" but should be**
   - Check: `$auth.get().tokens` - are tokens present?
   - Check: Browser cookies - are auth cookies set?
   - Check: Token expiry - is `isTokenExpired()` returning true?

2. **Login appears successful but state not updated**
   - Check: Network tab - did login API succeed?
   - Check: Response structure - does it match expected format?
   - Check: Console errors - any token parsing issues?

3. **Infinite loading state**
   - Check: `isLoading` flag stuck at true
   - Check: Auth initialization - did `auth.init()` complete?
   - Check: Error state - is there an unhandled error?

### Debug Helpers
```typescript
// Enable auth debugging
localStorage.setItem('debug', 'auth')

// Check token validity
import { authService } from '@/services/auth.service'
console.log(authService.isTokenExpired(token))
console.log(authService.decodeToken(token))
```

## Security Notes

- Tokens stored in cookies (not localStorage for security)
- Automatic token refresh on API 401 responses
- Server-side logout invalidates tokens
- Expired tokens automatically cleared
- HTTPS enforced in production
- SameSite=Lax cookie policy

## Performance Notes

- Single state atom reduces re-renders
- Local form state prevents unnecessary auth updates
- Lazy token refresh (only when needed)
- Minimal memory footprint
- No complex computed values or watchers