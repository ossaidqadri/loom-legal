/**
 * Environment Variables Configuration
 * Direct access to process.env with defaults - no wrappers!
 * See .claude/claude.md for optimization patterns
 */

export const API = {
  // Backend API
  BACKEND_URL:
    process.env.NEXT_PUBLIC_BACKEND_BASE_URL ?? "http://localhost:5000",
  BACKEND_WS:
    process.env.NEXT_PUBLIC_BACKEND_WEBSOCKET_URL ?? "ws://localhost:1235",

  // AI Service
  AI_URL: process.env.NEXT_PUBLIC_AI_BASE_URL ?? "http://localhost:8000",
  AI_WS:
    process.env.NEXT_PUBLIC_AI_WEBSOCKET_URL ?? "ws://localhost:8000/ws/chat",
  AI_UPLIFT_ASSISTANT_ID: process.env.NEXT_PUBLIC_UPLIFT_ASSISTANT_ID ?? "",

  // CloudStore
  CLOUDSTORE_URL:
    process.env.NEXT_PUBLIC_CLOUDSTORE_SERVER_URL ?? "http://localhost:8080",

  // Auth Service
  AUTH_URL:
    process.env.NEXT_PUBLIC_AUTH_BASE_URL ??
    "https://lxauthentication.deployments.otherdev.com",

  // TipTap Conversion Service
  TIPTAP_CONVERSION_URL: process.env.TIPTAP_CONVERSION_URL ?? "https://api.tiptap.dev",
  TIPTAP_APP_ID: process.env.TIPTAP_APP_ID ?? "",
  TIPTAP_SECRET_KEY: process.env.TIPTAP_SECRET_KEY ?? "",

  // Extend AI Service (PDF Conversion)
  EXTEND_AI_TOKEN: process.env.EXTEND_AI_TOKEN ?? "",
} as const;

export const SECURITY = {
  ALLOWED_ORIGINS:
    process.env.NEXT_PUBLIC_ALLOWED_ORIGINS ??
    "http://localhost:4321,http://localhost:3000",
} as const;

export const FEATURES = {
  AI_CHAT: (process.env.NEXT_PUBLIC_ENABLE_AI_CHAT ?? "true") === "true",
  COLLABORATION:
    (process.env.NEXT_PUBLIC_ENABLE_COLLABORATION ?? "true") === "true",
  FILE_UPLOAD:
    (process.env.NEXT_PUBLIC_ENABLE_FILE_UPLOAD ?? "true") === "true",
  DEBUG_MODE: (process.env.NEXT_PUBLIC_DEBUG_MODE ?? "false") === "true",
  REACT_SCAN: (process.env.NEXT_PUBLIC_ENABLE_REACT_SCAN ?? "false") === "true",
  PWA: (process.env.NEXT_PUBLIC_ENABLE_PWA ?? "false") === "true",
} as const;

export const ENV_CONFIG = {
  ENVIRONMENT: (process.env.NEXT_PUBLIC_ENVIRONMENT ?? "development") as
    | "development"
    | "staging"
    | "production",
  NODE_ENV: (process.env.NODE_ENV ?? "development") as
    | "development"
    | "staging"
    | "production",
  JWT_SECRET: process.env.JWT_SECRET ?? "",
  MONGODB_URI: process.env.MONGODB_URI ?? "",
  MONGODB_DB_NAME: process.env.MONGODB_DB_NAME ?? "",
} as const;

// Backward compatibility (if needed)
export const env = {
  NEXT_PUBLIC_BACKEND_BASE_URL: API.BACKEND_URL,
  NEXT_PUBLIC_BACKEND_WEBSOCKET_URL: API.BACKEND_WS,
  NEXT_PUBLIC_AI_BASE_URL: API.AI_URL,
  NEXT_PUBLIC_AI_WEBSOCKET_URL: API.AI_WS,
  NEXT_PUBLIC_UPLIFT_ASSISTANT_ID: API.AI_UPLIFT_ASSISTANT_ID,
  NEXT_PUBLIC_CLOUDSTORE_SERVER_URL: API.CLOUDSTORE_URL,
  NEXT_PUBLIC_AUTH_BASE_URL: API.AUTH_URL,
  TIPTAP_CONVERSION_URL: API.TIPTAP_CONVERSION_URL,
  TIPTAP_APP_ID: API.TIPTAP_APP_ID,
  TIPTAP_SECRET_KEY: API.TIPTAP_SECRET_KEY,
  EXTEND_AI_TOKEN: API.EXTEND_AI_TOKEN,
  NEXT_PUBLIC_ALLOWED_ORIGINS: SECURITY.ALLOWED_ORIGINS,
  NEXT_PUBLIC_ENABLE_AI_CHAT: FEATURES.AI_CHAT,
  NEXT_PUBLIC_ENABLE_COLLABORATION: FEATURES.COLLABORATION,
  NEXT_PUBLIC_ENABLE_FILE_UPLOAD: FEATURES.FILE_UPLOAD,
  NEXT_PUBLIC_DEBUG_MODE: FEATURES.DEBUG_MODE,
  NEXT_PUBLIC_ENABLE_REACT_SCAN: FEATURES.REACT_SCAN,
  NEXT_PUBLIC_ENABLE_PWA: FEATURES.PWA,
  NEXT_PUBLIC_ENVIRONMENT: ENV_CONFIG.ENVIRONMENT,
  JWT_SECRET: ENV_CONFIG.JWT_SECRET,
  MONGODB_URI: ENV_CONFIG.MONGODB_URI,
  MONGODB_DB_NAME: ENV_CONFIG.MONGODB_DB_NAME,
  NODE_ENV: ENV_CONFIG.NODE_ENV,
} as const;
