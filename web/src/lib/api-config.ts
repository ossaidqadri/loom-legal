// API Configuration for Lexa Backend and AI Services
import { env } from './env'

export const API_CONFIG = {
  // Lexa Backend (Document Management)
  BACKEND: {
    BASE_URL: env.PUBLIC_BACKEND_BASE_URL,
    WEBSOCKET_URL: env.PUBLIC_BACKEND_WEBSOCKET_URL,
    ENDPOINTS: {
      HEALTH: '/health',
      USERS: '/api/users',
      DOCUMENTS: '/api/documents',
      FOLDERS: '/api/folders',
    }
  },
  
  // AI Chat API (Legal Assistant)
  AI: {
    BASE_URL: env.PUBLIC_AI_BASE_URL,
    WEBSOCKET_URL: env.PUBLIC_AI_WEBSOCKET_URL,
    ENDPOINTS: {
      HEALTH: '/health',
      CHATS: '/chat/chats',
      MESSAGES: '/chat/messages',
      FILES: '/files',
      FILES_BY_MESSAGE: '/files/message',
      FILES_BY_CHAT: '/files/chat',
      DELETE_VECTOR: '/delete/vector-store',
      DELETE_FILES: '/delete/aws-userfiles',
      UPLOAD: '/upload/file'
    }
  },

  // Feature Flags
  FEATURES: {
    AI_CHAT_ENABLED: env.PUBLIC_ENABLE_AI_CHAT ?? true,
    COLLABORATION_ENABLED: env.PUBLIC_ENABLE_COLLABORATION ?? true,
    FILE_UPLOAD_ENABLED: env.PUBLIC_ENABLE_FILE_UPLOAD ?? true,
    DEBUG_MODE: env.PUBLIC_DEBUG_MODE,
    REACT_SCAN_ENABLED: env.PUBLIC_ENABLE_REACT_SCAN,
  },

  // Environment Info
  ENVIRONMENT: env.PUBLIC_ENVIRONMENT,
  IS_PRODUCTION: env.PUBLIC_ENVIRONMENT === 'production',
  IS_DEVELOPMENT: env.PUBLIC_ENVIRONMENT === 'development',
  IS_STAGING: env.PUBLIC_ENVIRONMENT === 'staging',
} as const;

// Default headers for API requests
export const DEFAULT_HEADERS = {
  'Content-Type': 'application/json',
  'Accept': 'application/json',
};

// User ID for API requests (in production, this would come from auth)
export const getCurrentUserId = (): string => {
  // Check if we're in browser environment
  if (typeof window !== 'undefined' && typeof localStorage !== 'undefined') {
    const userId = localStorage.getItem('lexa-user-id');
    if (userId) {
      return userId;
    }
  }
  
  // Server-side fallback or unauthenticated user
  return 'anonymous-user';
};

// Get auth token from localStorage
export const getAuthToken = (): string | null => {
  if (typeof window !== 'undefined' && typeof localStorage !== 'undefined') {
    return localStorage.getItem('lexa-auth-token');
  }
  return null;
};

// Set auth token in localStorage
export const setAuthToken = (token: string): void => {
  if (typeof window !== 'undefined' && typeof localStorage !== 'undefined') {
    localStorage.setItem('lexa-auth-token', token);
  }
};

// Remove auth token from localStorage
export const removeAuthToken = (): void => {
  if (typeof window !== 'undefined' && typeof localStorage !== 'undefined') {
    localStorage.removeItem('lexa-auth-token');
    localStorage.removeItem('lexa-user-id');
  }
};

// Get auth headers
export const getAuthHeaders = (): Record<string, string> => {
  const token = getAuthToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
};

// API Response types
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T = any> extends ApiResponse<T[]> {
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}