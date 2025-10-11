import { z } from 'zod'

const envSchema = z.object({
  // Public environment variables (accessible on client-side)
  PUBLIC_BACKEND_BASE_URL: z.string().url('Invalid backend base URL'),
  PUBLIC_BACKEND_WEBSOCKET_URL: z.string().url('Invalid backend WebSocket URL'),
  PUBLIC_AI_BASE_URL: z.string().url('Invalid AI base URL'),
  PUBLIC_AI_WEBSOCKET_URL: z.string().url('Invalid AI WebSocket URL'),
  PUBLIC_ENVIRONMENT: z.enum(['development', 'staging', 'production']).default('development'),
  PUBLIC_ENABLE_AI_CHAT: z.coerce.boolean().default(true),
  PUBLIC_ENABLE_COLLABORATION: z.coerce.boolean().default(true),
  PUBLIC_ENABLE_FILE_UPLOAD: z.coerce.boolean().default(true),
  PUBLIC_DEBUG_MODE: z.coerce.boolean().default(false),
  PUBLIC_ENABLE_REACT_SCAN: z.coerce.boolean().default(false),
  PUBLIC_AUTH_GOOGLE_CLIENT_ID: z.string().optional(),
  PUBLIC_API_URL: z.string().url().optional(),
  PUBLIC_ALLOWED_ORIGINS: z.string().optional(),
  PUBLIC_CDN_URL: z.string().url().optional().or(z.literal('')),
  PUBLIC_SENTRY_DSN: z.string().optional().or(z.literal('')),
  PUBLIC_CLOUDSTORE_SERVER_URL: z.string().url().default('http://localhost:8080'),
  PUBLIC_UPLIFT_ASSISTANT_ID: z.string().optional(),

  // Server-side only environment variables
  JWT_SECRET: z.string().min(32, 'JWT secret must be at least 32 characters').optional(),
  AUTH_GOOGLE_CLIENT_SECRET: z.string().optional(),
  SESSION_SECRET: z.string().min(32, 'Session secret must be at least 32 characters').optional(),
  MONGODB_URI: z.string().url().optional(),
  MONGODB_DB_NAME: z.string().optional(),
  NODE_ENV: z.enum(['development', 'staging', 'production']).default('development'),
})

let parsedEnv: z.infer<typeof envSchema>

try {
  parsedEnv = envSchema.parse(import.meta.env)
} catch (error) {
  if (error instanceof z.ZodError) {
    const missingVars = error.errors.map(err => `${err.path.join('.')}: ${err.message}`).join('\n')
    throw new Error(`Environment validation failed:\n${missingVars}`)
  }
  throw error
}

export const env = parsedEnv
export type Env = z.infer<typeof envSchema>

// Helper function to get server-side only config (throws on client-side)
export const getSecureConfig = () => {
  if (typeof window !== 'undefined') {
    throw new Error('Secure config cannot be accessed on client side')
  }
  
  return {
    JWT_SECRET: env.JWT_SECRET,
    SESSION_SECRET: env.SESSION_SECRET,
    AUTH_GOOGLE_CLIENT_SECRET: env.AUTH_GOOGLE_CLIENT_SECRET,
    MONGODB_URI: env.MONGODB_URI,
    MONGODB_DB_NAME: env.MONGODB_DB_NAME,
  }
}