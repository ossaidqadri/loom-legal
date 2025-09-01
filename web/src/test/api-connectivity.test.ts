import { describe, it, expect, beforeEach, vi } from 'vitest';
import { testConfig, testUtils } from './setup';
import { apiValidator } from '@/lib/api-validator';
import { API_CONFIG } from '@/lib/api-config';

describe('API Connectivity Tests', () => {
  beforeEach(() => {
    // Reset fetch mock before each test
    vi.resetAllMocks();
  });

  describe('AI API Health Check', () => {
    it('should successfully connect to AI API health endpoint', async () => {
      // Mock successful health check response
      global.fetch = vi.fn().mockResolvedValueOnce({
        ok: true,
        status: 200,
        statusText: 'OK',
        json: async () => ({
          status: 'healthy',
          service: 'LEXA AI API',
          version: '1.0.0'
        })
      });

      const result = await apiValidator.validateEndpoint({
        name: 'AI Health',
        url: `${API_CONFIG.AI.BASE_URL}/health`,
        method: 'GET',
        expectedStatus: 200,
        timeout: 5000
      });

      expect(result.status).toBe('success');
      expect(result.endpoint).toBe('AI Health');
      expect(result.responseTime).toBeDefined();
      expect(global.fetch).toHaveBeenCalledWith(
        `${API_CONFIG.AI.BASE_URL}/health`,
        expect.objectContaining({
          method: 'GET',
          headers: expect.objectContaining({
            'Content-Type': 'application/json',
            'User-Agent': 'Lexa-UI-Validator/1.0'
          })
        })
      );
    });

    it('should handle AI API timeout', async () => {
      // Mock timeout
      global.fetch = vi.fn().mockImplementationOnce(() => {
        return new Promise((_, reject) => {
          setTimeout(() => reject(new DOMException('AbortError', 'AbortError')), 100);
        });
      });

      const result = await apiValidator.validateEndpoint({
        name: 'AI Health',
        url: `${API_CONFIG.AI.BASE_URL}/health`,
        method: 'GET',
        expectedStatus: 200,
        timeout: 50
      });

      expect(result.status).toBe('timeout');
      expect(result.message).toContain('timed out');
    });

    it('should handle AI API error response', async () => {
      // Mock error response
      global.fetch = vi.fn().mockResolvedValueOnce({
        ok: false,
        status: 500,
        statusText: 'Internal Server Error'
      });

      const result = await apiValidator.validateEndpoint({
        name: 'AI Health',
        url: `${API_CONFIG.AI.BASE_URL}/health`,
        method: 'GET',
        expectedStatus: 200,
        timeout: 5000
      });

      expect(result.status).toBe('error');
      expect(result.message).toContain('500');
    });
  });

  describe('Backend API Health Check', () => {
    it('should handle backend API unavailable', async () => {
      // Mock network error
      global.fetch = vi.fn().mockRejectedValueOnce(new Error('Network error'));

      const result = await apiValidator.validateEndpoint({
        name: 'Backend Health',
        url: `${API_CONFIG.BACKEND.BASE_URL}/health`,
        method: 'GET',
        expectedStatus: 200,
        timeout: 5000
      });

      expect(result.status).toBe('error');
      expect(result.message).toContain('Network error');
    });
  });

  describe('Full Environment Validation', () => {
    it('should validate all critical endpoints', async () => {
      // Mock all API responses
      global.fetch = vi.fn()
        .mockResolvedValueOnce({
          ok: false,
          status: 404,
          statusText: 'Not Found'
        }) // Backend health (might not exist)
        .mockResolvedValueOnce({
          ok: false,
          status: 401,
          statusText: 'Unauthorized'
        }) // Backend users (expected 401)
        .mockResolvedValueOnce({
          ok: true,
          status: 200,
          statusText: 'OK'
        }) // AI health
        .mockResolvedValueOnce({
          ok: false,
          status: 401,
          statusText: 'Unauthorized'
        }); // AI chats (expected 401)

      const validation = await apiValidator.validateEnvironment();

      expect(validation.environment).toBe(API_CONFIG.ENVIRONMENT);
      expect(validation.overall).toMatch(/healthy|degraded|unhealthy/);
      expect(validation.results).toHaveLength(4);
      expect(validation.timestamp).toBeInstanceOf(Date);

      // Check that AI health endpoint passed
      const aiHealthResult = validation.results.find(r => r.endpoint === 'AI Health');
      expect(aiHealthResult?.status).toBe('success');
    });

    it('should determine overall health correctly', async () => {
      // Mock mixed responses
      global.fetch = vi.fn()
        .mockResolvedValueOnce({
          ok: true,
          status: 200,
          statusText: 'OK'
        })
        .mockResolvedValueOnce({
          ok: false,
          status: 401,
          statusText: 'Unauthorized'
        })
        .mockResolvedValueOnce({
          ok: true,
          status: 200,
          statusText: 'OK'
        })
        .mockResolvedValueOnce({
          ok: false,
          status: 401,
          statusText: 'Unauthorized'
        });

      const validation = await apiValidator.validateEnvironment();

      // With successful health checks and expected 401s, should be healthy or degraded
      expect(['healthy', 'degraded']).toContain(validation.overall);
    });
  });

  describe('WebSocket Connectivity', () => {
    it('should validate WebSocket connections', async () => {
      // Mock WebSocket constructor
      const mockWS = {
        close: vi.fn(),
        readyState: WebSocket.CONNECTING,
        onopen: null,
        onerror: null,
      };
      
      global.WebSocket = vi.fn().mockImplementation(() => mockWS);

      // Simulate successful connection
      setTimeout(() => {
        mockWS.readyState = WebSocket.OPEN;
        if (mockWS.onopen) mockWS.onopen({} as Event);
      }, 10);

      const wsValidation = await apiValidator.validateWebSockets();

      expect(wsValidation.backend).toBeDefined();
      expect(wsValidation.backend.endpoint).toBe('Backend WebSocket');

      if (API_CONFIG.FEATURES.AI_CHAT_ENABLED) {
        expect(wsValidation.ai).toBeDefined();
        expect(wsValidation.ai?.endpoint).toBe('AI WebSocket');
      }
    });

    it('should handle WebSocket connection failure', async () => {
      const mockWS = {
        close: vi.fn(),
        readyState: WebSocket.CONNECTING,
        onopen: null,
        onerror: null,
      };
      
      global.WebSocket = vi.fn().mockImplementation(() => mockWS);

      // Simulate connection error
      setTimeout(() => {
        if (mockWS.onerror) mockWS.onerror({} as Event);
      }, 10);

      const wsValidation = await apiValidator.validateWebSockets();

      expect(wsValidation.backend.status).toBe('error');
    });
  });

  describe('Environment-specific Tests', () => {
    it('should skip slow tests in development', () => {
      if (testConfig.shouldSkipSlowTests) {
        expect(testUtils.isDevelopmentTest()).toBe(true);
      }
    });

    it('should run all tests in production', () => {
      if (testUtils.isProductionTest()) {
        expect(testConfig.shouldSkipE2ETests).toBe(false);
      }
    });

    it('should use correct API URLs for environment', () => {
      const urls = testUtils.getMockApiUrls();
      
      expect(urls.ai).toBe('https://lexa-ai-983624625569.europe-west1.run.app');
      expect(urls.backend).toBe(process.env.PUBLIC_BACKEND_BASE_URL || 'http://localhost:5000');
    });
  });

  describe('Performance Tests', () => {
    it('should complete API validation within timeout', async () => {
      const startTime = performance.now();
      
      // Mock fast responses
      global.fetch = vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        statusText: 'OK'
      });

      await apiValidator.validateEnvironment();
      
      const duration = performance.now() - startTime;
      expect(duration).toBeLessThan(testConfig.timeouts.integration);
    }, testConfig.timeouts.integration);

    it('should track response times accurately', async () => {
      global.fetch = vi.fn().mockImplementation(() => 
        new Promise(resolve => {
          setTimeout(() => resolve({
            ok: true,
            status: 200,
            statusText: 'OK'
          }), 100);
        })
      );

      const result = await apiValidator.validateEndpoint({
        name: 'Test Endpoint',
        url: `${API_CONFIG.AI.BASE_URL}/health`,
        method: 'GET',
        expectedStatus: 200,
        timeout: 5000
      });

      expect(result.responseTime).toBeGreaterThan(90);
      expect(result.responseTime).toBeLessThan(200);
    });
  });
});