import { expect, afterEach, beforeAll } from 'vitest';
import { cleanup } from '@testing-library/react';
import * as matchers from '@testing-library/jest-dom/matchers';

// Extend Vitest's expect with jest-dom matchers
expect.extend(matchers);

// Cleanup after each test
afterEach(() => {
  cleanup();
});

// Mock environment variables for testing
beforeAll(() => {
  // Mock window.localStorage
  Object.defineProperty(window, 'localStorage', {
    value: {
      getItem: vi.fn(() => null),
      setItem: vi.fn(),
      removeItem: vi.fn(),
      clear: vi.fn(),
    },
    writable: true,
  });

  // Mock WebSocket for WebSocket tests
  global.WebSocket = vi.fn().mockImplementation(() => ({
    close: vi.fn(),
    send: vi.fn(),
    readyState: WebSocket.CONNECTING,
    onopen: null,
    onclose: null,
    onmessage: null,
    onerror: null,
  }));

  // Mock fetch for API tests
  global.fetch = vi.fn();
  
  // Mock performance for timing tests
  global.performance = {
    ...global.performance,
    now: vi.fn(() => Date.now()),
  };
});

// Environment-specific test utilities
export const testUtils = {
  // Mock API responses based on environment
  mockApiResponse: <T>(data: T, success = true) => ({
    success,
    data,
    ...(success ? {} : { error: 'Mock error' })
  }),
  
  // Environment detection helpers
  isTestEnvironment: () => process.env.NODE_ENV === 'test',
  isProductionTest: () => process.env.PUBLIC_ENVIRONMENT === 'production',
  isDevelopmentTest: () => process.env.PUBLIC_ENVIRONMENT === 'development',
  
  // Feature flag helpers for testing
  mockFeatureFlags: (overrides: Record<string, boolean> = {}) => {
    const originalEnv = { ...import.meta.env };
    Object.assign(import.meta.env, {
      PUBLIC_ENABLE_AI_CHAT: String(overrides.aiChat ?? true),
      PUBLIC_ENABLE_COLLABORATION: String(overrides.collaboration ?? true),
      PUBLIC_ENABLE_FILE_UPLOAD: String(overrides.fileUpload ?? true),
      PUBLIC_DEBUG_MODE: String(overrides.debug ?? false),
    });
    
    return () => {
      Object.assign(import.meta.env, originalEnv);
    };
  },
  
  // API endpoint helpers
  getMockApiUrls: () => ({
    backend: process.env.PUBLIC_BACKEND_BASE_URL || 'http://localhost:5000',
    ai: process.env.PUBLIC_AI_BASE_URL || 'https://lexa-ai-983624625569.europe-west1.run.app',
  }),
};

// Global test configuration based on environment
export const testConfig = {
  // Timeout configurations
  timeouts: {
    unit: 5000,
    integration: 15000,
    e2e: 30000,
  },
  
  // Skip certain tests based on environment
  shouldSkipSlowTests: process.env.PUBLIC_ENVIRONMENT === 'development',
  shouldSkipE2ETests: process.env.PUBLIC_ENVIRONMENT !== 'production',
  
  // API endpoints for testing
  endpoints: {
    backend: {
      base: process.env.PUBLIC_BACKEND_BASE_URL || 'http://localhost:5000',
      health: '/health',
    },
    ai: {
      base: process.env.PUBLIC_AI_BASE_URL || 'https://lexa-ai-983624625569.europe-west1.run.app',
      health: '/health',
      chats: '/chat/chats',
      messages: '/chat/messages',
    },
  },
};