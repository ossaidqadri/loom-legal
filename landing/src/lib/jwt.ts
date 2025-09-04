import { getSecureConfig } from './env';

export interface JWTPayload {
  sub: string; // Subject (user ID)
  email?: string;
  displayName?: string;
  exp: number; // Expiration time
  iat: number; // Issued at
  iss: string; // Issuer
}

export class JWTError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'JWTError';
  }
}

// Server-side only JWT utilities
export const jwt = {
  // Sign a JWT token (server-side only)
  sign: async (payload: Omit<JWTPayload, 'exp' | 'iat' | 'iss'>): Promise<string> => {
    if (typeof window !== 'undefined') {
      throw new JWTError('JWT signing can only be performed on the server side');
    }

    const config = getSecureConfig();
    if (!config.JWT_SECRET) {
      throw new JWTError('JWT_SECRET is not configured');
    }

    // For demonstration - in production, use a proper JWT library like 'jose' or 'jsonwebtoken'
    const header = {
      alg: 'HS256',
      typ: 'JWT'
    };

    const now = Math.floor(Date.now() / 1000);
    const fullPayload: JWTPayload = {
      ...payload,
      iat: now,
      exp: now + (24 * 60 * 60), // 24 hours
      iss: 'lexa-ui'
    };

    // This is a simplified implementation
    // In production, use a proper JWT library
    const encodedHeader = btoa(JSON.stringify(header));
    const encodedPayload = btoa(JSON.stringify(fullPayload));
    const signature = await createSignature(`${encodedHeader}.${encodedPayload}`, config.JWT_SECRET);
    
    return `${encodedHeader}.${encodedPayload}.${signature}`;
  },

  // Verify a JWT token (server-side only)
  verify: async (token: string): Promise<JWTPayload> => {
    if (typeof window !== 'undefined') {
      throw new JWTError('JWT verification can only be performed on the server side');
    }

    const config = getSecureConfig();
    if (!config.JWT_SECRET) {
      throw new JWTError('JWT_SECRET is not configured');
    }

    const parts = token.split('.');
    if (parts.length !== 3) {
      throw new JWTError('Invalid JWT format');
    }

    const [encodedHeader, encodedPayload, signature] = parts;
    
    // Verify signature
    const expectedSignature = await createSignature(`${encodedHeader}.${encodedPayload}`, config.JWT_SECRET);
    if (signature !== expectedSignature) {
      throw new JWTError('Invalid JWT signature');
    }

    // Decode payload
    let payload: JWTPayload;
    try {
      payload = JSON.parse(atob(encodedPayload));
    } catch {
      throw new JWTError('Invalid JWT payload');
    }

    // Check expiration
    const now = Math.floor(Date.now() / 1000);
    if (payload.exp < now) {
      throw new JWTError('JWT has expired');
    }

    return payload;
  },

  // Decode JWT without verification (can be used client-side for non-sensitive data)
  decode: (token: string): JWTPayload | null => {
    try {
      const parts = token.split('.');
      if (parts.length !== 3) return null;
      
      const payload = JSON.parse(atob(parts[1]));
      return payload;
    } catch {
      return null;
    }
  }
};

// Simple HMAC SHA-256 implementation
async function createSignature(message: string, secret: string): Promise<string> {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  
  const signature = await crypto.subtle.sign('HMAC', key, encoder.encode(message));
  return btoa(String.fromCharCode(...new Uint8Array(signature)));
}

// Session management utilities
export const session = {
  // Create a session token with user data
  create: async (userId: string, userData: { email?: string; displayName?: string }): Promise<string> => {
    return jwt.sign({
      sub: userId,
      email: userData.email,
      displayName: userData.displayName
    });
  },

  // Validate and extract session data from token
  validate: async (token: string): Promise<JWTPayload | null> => {
    try {
      return await jwt.verify(token);
    } catch (error) {
      console.error('Session validation failed:', error);
      return null;
    }
  },

  // Generate a secure session secret for development
  generateSecret: (): string => {
    if (typeof window !== 'undefined') {
      throw new Error('Session secret generation must be done server-side');
    }
    
    // Generate a 64-character random hex string
    const array = new Uint8Array(32);
    crypto.getRandomValues(array);
    return Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('');
  }
};