import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { testConfig, testUtils } from './setup';

// Skip E2E tests in non-production environments unless explicitly enabled
const shouldRunE2E = !testConfig.shouldSkipE2ETests || process.env.FORCE_E2E_TESTS === 'true';

describe.skipIf(!shouldRunE2E)('End-to-End Environment Tests', () => {
  beforeAll(async () => {
    // Setup for E2E tests
    console.log('🚀 Starting E2E environment tests...');
  });

  afterAll(async () => {
    // Cleanup after E2E tests
    console.log('✅ E2E environment tests completed');
  });

  describe('Live API Integration', () => {
    it('should connect to live AI API', async () => {
      const response = await fetch(`${testConfig.endpoints.ai.base}/health`);
      
      expect(response.ok).toBe(true);
      
      const data = await response.json();
      expect(data).toHaveProperty('status');
      expect(data.status).toBe('healthy');
    }, testConfig.timeouts.e2e);

    it('should handle AI API endpoints correctly', async () => {
      const userId = 'test-user-e2e';
      
      // Test chats endpoint (should return 401 without auth)
      const chatsResponse = await fetch(`${testConfig.endpoints.ai.base}/chat/chats/${userId}`);
      expect([401, 403]).toContain(chatsResponse.status);
      
      // Test messages endpoint (should return 401 without auth)
      const messagesResponse = await fetch(`${testConfig.endpoints.ai.base}/chat/messages/${userId}/test-chat`);
      expect([401, 403]).toContain(messagesResponse.status);
    }, testConfig.timeouts.e2e);

    it('should validate file upload endpoint structure', async () => {
      const userId = 'test-user-e2e';
      const chatId = 'test-chat-e2e';
      
      // Test upload endpoint (should return 401/405 without proper auth/method)
      const uploadResponse = await fetch(`${testConfig.endpoints.ai.base}/upload/file/${userId}?chat_id=${chatId}`, {
        method: 'GET' // Wrong method, should be POST
      });
      
      // Should return method not allowed or unauthorized
      expect([401, 403, 405]).toContain(uploadResponse.status);
    }, testConfig.timeouts.e2e);
  });

  describe('Environment Configuration Validation', () => {
    it('should have all required environment variables', () => {
      const requiredVars = [
        'PUBLIC_ENVIRONMENT',
        'PUBLIC_AI_BASE_URL',
        'PUBLIC_ENABLE_AI_CHAT',
        'PUBLIC_ENABLE_COLLABORATION',
        'PUBLIC_ENABLE_FILE_UPLOAD'
      ];
      
      requiredVars.forEach(varName => {
        expect(process.env[varName]).toBeDefined();
        expect(process.env[varName]).not.toBe('');
      });
    });

    it('should have valid API URLs', () => {
      const aiBaseUrl = process.env.PUBLIC_AI_BASE_URL;
      const backendBaseUrl = process.env.PUBLIC_BACKEND_BASE_URL;
      
      expect(aiBaseUrl).toMatch(/^https?:\/\/.+/);
      if (backendBaseUrl) {
        expect(backendBaseUrl).toMatch(/^https?:\/\/.+/);
      }
    });

    it('should have consistent environment configuration', () => {
      const environment = process.env.PUBLIC_ENVIRONMENT;
      const nodeEnv = process.env.NODE_ENV;
      
      if (environment === 'production') {
        expect(process.env.PUBLIC_DEBUG_MODE).toBe('false');
        expect(process.env.PUBLIC_ENABLE_REACT_SCAN).toBe('false');
      }
      
      if (environment === 'development') {
        expect(process.env.PUBLIC_DEBUG_MODE).toBe('true');
      }
    });
  });

  describe('Feature Flag Integration', () => {
    it('should respect AI chat feature flag', () => {
      const aiChatEnabled = process.env.PUBLIC_ENABLE_AI_CHAT === 'true';
      
      if (aiChatEnabled) {
        expect(testConfig.endpoints.ai.base).toBeDefined();
        expect(testConfig.endpoints.ai.chats).toBeDefined();
      }
    });

    it('should handle feature combinations correctly', () => {
      const features = {
        aiChat: process.env.PUBLIC_ENABLE_AI_CHAT === 'true',
        collaboration: process.env.PUBLIC_ENABLE_COLLABORATION === 'true',
        fileUpload: process.env.PUBLIC_ENABLE_FILE_UPLOAD === 'true'
      };
      
      // At least one feature should be enabled
      expect(Object.values(features).some(enabled => enabled)).toBe(true);
      
      // File upload requires AI chat to be meaningful
      if (features.fileUpload) {
        expect(features.aiChat).toBe(true);
      }
    });
  });

  describe('WebSocket Connectivity', () => {
    it('should establish WebSocket connection to AI service', async () => {
      const wsUrl = process.env.PUBLIC_AI_WEBSOCKET_URL;
      
      if (!wsUrl) {
        console.warn('WebSocket URL not configured, skipping WebSocket test');
        return;
      }

      return new Promise<void>((resolve, reject) => {
        const timeout = setTimeout(() => {
          ws.close();
          reject(new Error('WebSocket connection timeout'));
        }, testConfig.timeouts.e2e);

        const ws = new WebSocket(wsUrl);
        
        ws.onopen = () => {
          clearTimeout(timeout);
          ws.close();
          resolve();
        };
        
        ws.onerror = (error) => {
          clearTimeout(timeout);
          reject(new Error(`WebSocket connection failed: ${error}`));
        };
      });
    }, testConfig.timeouts.e2e);
  });

  describe('Performance Benchmarks', () => {
    it('should meet API response time requirements', async () => {
      const startTime = performance.now();
      
      const response = await fetch(`${testConfig.endpoints.ai.base}/health`);
      
      const endTime = performance.now();
      const responseTime = endTime - startTime;
      
      expect(response.ok).toBe(true);
      expect(responseTime).toBeLessThan(5000); // 5 second max for health check
    }, testConfig.timeouts.e2e);

    it('should handle concurrent requests efficiently', async () => {
      const concurrentRequests = 5;
      const startTime = performance.now();
      
      const requests = Array.from({ length: concurrentRequests }, () =>
        fetch(`${testConfig.endpoints.ai.base}/health`)
      );
      
      const responses = await Promise.all(requests);
      
      const endTime = performance.now();
      const totalTime = endTime - startTime;
      
      // All requests should succeed
      responses.forEach(response => {
        expect(response.ok).toBe(true);
      });
      
      // Concurrent requests shouldn't take much longer than single request
      expect(totalTime).toBeLessThan(10000);
    }, testConfig.timeouts.e2e);
  });

  describe('Error Handling', () => {
    it('should handle non-existent endpoints gracefully', async () => {
      const response = await fetch(`${testConfig.endpoints.ai.base}/nonexistent-endpoint`);
      
      expect([404, 405]).toContain(response.status);
    });

    it('should provide meaningful error messages', async () => {
      // Test with invalid user ID format
      const response = await fetch(`${testConfig.endpoints.ai.base}/chat/chats/invalid-user-id-format`);
      
      // Should return client error (4xx)
      expect(response.status).toBeGreaterThanOrEqual(400);
      expect(response.status).toBeLessThan(500);
    });
  });

  describe('Security Validation', () => {
    it('should enforce authentication on protected endpoints', async () => {
      const protectedEndpoints = [
        '/chat/chats/test-user',
        '/chat/messages/test-user/test-chat',
        '/files/chat/test-chat'
      ];
      
      for (const endpoint of protectedEndpoints) {
        const response = await fetch(`${testConfig.endpoints.ai.base}${endpoint}`);
        
        // Should require authentication
        expect([401, 403]).toContain(response.status);
      }
    });

    it('should have proper CORS headers', async () => {
      const response = await fetch(`${testConfig.endpoints.ai.base}/health`);
      
      const corsHeader = response.headers.get('Access-Control-Allow-Origin');
      // CORS should be configured (either * or specific origins)
      expect(corsHeader).toBeTruthy();
    });
  });
});