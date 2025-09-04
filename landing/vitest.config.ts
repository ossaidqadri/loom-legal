import { defineConfig } from 'vitest/config';
import { loadEnv } from 'vite';
import path from 'path';

export default defineConfig(({ mode }) => {
  // Load environment variables based on mode
  const env = loadEnv(mode, process.cwd(), '');
  
  return {
    test: {
      globals: true,
      environment: 'jsdom',
      setupFiles: ['./src/test/setup.ts'],
      
      // Environment-specific configuration
      env: {
        // Pass through environment variables for testing
        PUBLIC_ENVIRONMENT: env.PUBLIC_ENVIRONMENT || 'test',
        PUBLIC_BACKEND_BASE_URL: env.PUBLIC_BACKEND_BASE_URL || 'http://localhost:5000',
        PUBLIC_AI_BASE_URL: env.PUBLIC_AI_BASE_URL || 'https://lexa-ai-983624625569.europe-west1.run.app',
        PUBLIC_ENABLE_AI_CHAT: env.PUBLIC_ENABLE_AI_CHAT || 'true',
        PUBLIC_ENABLE_COLLABORATION: env.PUBLIC_ENABLE_COLLABORATION || 'true',
        PUBLIC_ENABLE_FILE_UPLOAD: env.PUBLIC_ENABLE_FILE_UPLOAD || 'true',
        PUBLIC_DEBUG_MODE: env.PUBLIC_DEBUG_MODE || 'false',
        PUBLIC_ENABLE_REACT_SCAN: env.PUBLIC_ENABLE_REACT_SCAN || 'false',
      },
      
      // Coverage configuration
      coverage: {
        provider: 'v8',
        reporter: ['text', 'json', 'html'],
        exclude: [
          'node_modules/',
          'src/test/',
          '**/*.d.ts',
          '**/*.config.*',
          'dist/',
          'coverage/',
        ],
      },
      
      // Test timeout based on environment
      testTimeout: env.PUBLIC_ENVIRONMENT === 'production' ? 30000 : 10000,
      
      // Include/exclude patterns based on environment
      include: [
        'src/**/*.{test,spec}.{js,ts,jsx,tsx}',
        ...(env.PUBLIC_ENVIRONMENT !== 'production' ? ['src/**/*.integration.{test,spec}.{js,ts,jsx,tsx}'] : [])
      ],
      
      exclude: [
        'node_modules/',
        'dist/',
        '.git/',
        // Exclude slow tests in development
        ...(env.PUBLIC_ENVIRONMENT === 'development' ? ['src/**/*.e2e.{test,spec}.{js,ts,jsx,tsx}'] : [])
      ],
    },
    
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
        '@/test': path.resolve(__dirname, './src/test'),
      },
    },
  };
});