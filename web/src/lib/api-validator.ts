import { API_CONFIG } from './api-config';

export interface ApiEndpoint {
  name: string;
  url: string;
  method: 'GET' | 'POST' | 'PUT' | 'DELETE';
  expectedStatus?: number;
  timeout?: number;
}

export interface ValidationResult {
  endpoint: string;
  status: 'success' | 'error' | 'timeout' | 'warning';
  message: string;
  responseTime?: number;
  details?: any;
}

export interface EnvironmentValidation {
  environment: string;
  timestamp: Date;
  overall: 'healthy' | 'degraded' | 'unhealthy';
  results: ValidationResult[];
}

export class ApiValidator {
  private static instance: ApiValidator;
  
  static getInstance(): ApiValidator {
    if (!ApiValidator.instance) {
      ApiValidator.instance = new ApiValidator();
    }
    return ApiValidator.instance;
  }

  /**
   * Validate all critical API endpoints for the current environment
   */
  async validateEnvironment(): Promise<EnvironmentValidation> {
    const endpoints = this.getEndpointsToValidate();
    const startTime = Date.now();
    
    const results = await Promise.all(
      endpoints.map(endpoint => this.validateEndpoint(endpoint))
    );

    const endTime = Date.now();
    const overall = this.determineOverallHealth(results);

    return {
      environment: API_CONFIG.ENVIRONMENT,
      timestamp: new Date(),
      overall,
      results: results.map(result => ({
        ...result,
        responseTime: result.responseTime || (endTime - startTime) / endpoints.length
      }))
    };
  }

  /**
   * Validate a specific API endpoint
   */
  async validateEndpoint(endpoint: ApiEndpoint): Promise<ValidationResult> {
    const startTime = performance.now();

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), endpoint.timeout || 10000);

      const response = await fetch(endpoint.url, {
        method: endpoint.method,
        signal: controller.signal,
        headers: {
          'Content-Type': 'application/json',
          'User-Agent': 'Lexa-UI-Validator/1.0',
        },
      });

      clearTimeout(timeoutId);
      const responseTime = performance.now() - startTime;
      const expectedStatus = endpoint.expectedStatus || 200;

      if (response.status === expectedStatus) {
        return {
          endpoint: endpoint.name,
          status: 'success',
          message: `${endpoint.name} is healthy (${response.status})`,
          responseTime,
          details: {
            status: response.status,
            statusText: response.statusText,
          }
        };
      } else if (response.status >= 200 && response.status < 300) {
        return {
          endpoint: endpoint.name,
          status: 'warning',
          message: `${endpoint.name} returned ${response.status} (expected ${expectedStatus})`,
          responseTime,
          details: {
            status: response.status,
            statusText: response.statusText,
          }
        };
      } else {
        return {
          endpoint: endpoint.name,
          status: 'error',
          message: `${endpoint.name} returned ${response.status}: ${response.statusText}`,
          responseTime,
          details: {
            status: response.status,
            statusText: response.statusText,
          }
        };
      }
    } catch (error) {
      const responseTime = performance.now() - startTime;

      if (error instanceof Error && error.name === 'AbortError') {
        return {
          endpoint: endpoint.name,
          status: 'timeout',
          message: `${endpoint.name} request timed out after ${endpoint.timeout || 10000}ms`,
          responseTime,
        };
      }

      return {
        endpoint: endpoint.name,
        status: 'error',
        message: `${endpoint.name} validation failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
        responseTime,
        details: {
          error: error instanceof Error ? error.message : 'Unknown error',
        }
      };
    }
  }

  /**
   * Get endpoints to validate based on current environment configuration
   */
  private getEndpointsToValidate(): ApiEndpoint[] {
    const endpoints: ApiEndpoint[] = [];

    // Backend API endpoints
    if (API_CONFIG.BACKEND.BASE_URL) {
      endpoints.push({
        name: 'Backend Health',
        url: `${API_CONFIG.BACKEND.BASE_URL}${API_CONFIG.BACKEND.ENDPOINTS.HEALTH}`,
        method: 'GET',
        expectedStatus: 200,
        timeout: 5000,
      });

      endpoints.push({
        name: 'Backend Users API',
        url: `${API_CONFIG.BACKEND.BASE_URL}${API_CONFIG.BACKEND.ENDPOINTS.USERS}`,
        method: 'GET',
        expectedStatus: 401, // Expect unauthorized without auth
        timeout: 5000,
      });
    }

    // AI API endpoints
    if (API_CONFIG.AI.BASE_URL) {
      endpoints.push({
        name: 'AI Health',
        url: `${API_CONFIG.AI.BASE_URL}/health`,
        method: 'GET',
        expectedStatus: 200,
        timeout: 5000,
      });

      if (API_CONFIG.FEATURES.AI_CHAT_ENABLED) {
        endpoints.push({
          name: 'AI Chat API',
          url: `${API_CONFIG.AI.BASE_URL}${API_CONFIG.AI.ENDPOINTS.CHATS}`,
          method: 'GET',
          expectedStatus: 401, // Expect unauthorized without auth
          timeout: 5000,
        });
      }
    }

    return endpoints;
  }

  /**
   * Determine overall health based on individual results
   */
  private determineOverallHealth(results: ValidationResult[]): 'healthy' | 'degraded' | 'unhealthy' {
    const successCount = results.filter(r => r.status === 'success').length;
    const errorCount = results.filter(r => r.status === 'error' || r.status === 'timeout').length;
    const warningCount = results.filter(r => r.status === 'warning').length;

    if (errorCount === 0 && warningCount === 0) {
      return 'healthy';
    } else if (errorCount === 0 && warningCount > 0) {
      return 'degraded';
    } else if (successCount > errorCount) {
      return 'degraded';
    } else {
      return 'unhealthy';
    }
  }

  /**
   * Run validation and log results (useful for debugging)
   */
  async validateAndLog(): Promise<EnvironmentValidation> {
    console.info('🔍 Starting API endpoint validation...');
    
    const validation = await this.validateEnvironment();
    
    console.group(`📊 Environment Validation Results - ${validation.environment.toUpperCase()}`);
    console.info(`Overall Status: ${validation.overall.toUpperCase()}`);
    console.info(`Timestamp: ${validation.timestamp.toISOString()}`);
    
    validation.results.forEach(result => {
      const emoji = {
        success: '✅',
        warning: '⚠️',
        error: '❌',
        timeout: '⏱️'
      }[result.status];
      
      console.info(`${emoji} ${result.endpoint}: ${result.message}${result.responseTime ? ` (${Math.round(result.responseTime)}ms)` : ''}`);
      
      if (result.details) {
        console.debug(`   Details:`, result.details);
      }
    });
    
    console.groupEnd();
    
    return validation;
  }

  /**
   * Check if WebSocket endpoints are reachable
   */
  async validateWebSockets(): Promise<{
    backend: ValidationResult;
    ai?: ValidationResult;
  }> {
    const results: {
      backend: ValidationResult;
      ai?: ValidationResult;
    } = {
      backend: await this.validateWebSocket('Backend WebSocket', API_CONFIG.BACKEND.WEBSOCKET_URL),
    };

    if (API_CONFIG.AI.WEBSOCKET_URL && API_CONFIG.FEATURES.AI_CHAT_ENABLED) {
      results.ai = await this.validateWebSocket('AI WebSocket', API_CONFIG.AI.WEBSOCKET_URL);
    }

    return results;
  }

  /**
   * Validate WebSocket connection
   */
  private async validateWebSocket(name: string, url: string): Promise<ValidationResult> {
    return new Promise((resolve) => {
      const startTime = performance.now();
      const timeout = 5000;

      try {
        const ws = new WebSocket(url);
        
        const timeoutId = setTimeout(() => {
          ws.close();
          resolve({
            endpoint: name,
            status: 'timeout',
            message: `${name} connection timed out`,
            responseTime: performance.now() - startTime,
          });
        }, timeout);

        ws.onopen = () => {
          clearTimeout(timeoutId);
          ws.close();
          resolve({
            endpoint: name,
            status: 'success',
            message: `${name} connection successful`,
            responseTime: performance.now() - startTime,
          });
        };

        ws.onerror = (error) => {
          clearTimeout(timeoutId);
          resolve({
            endpoint: name,
            status: 'error',
            message: `${name} connection failed`,
            responseTime: performance.now() - startTime,
            details: { error }
          });
        };
      } catch (error) {
        resolve({
          endpoint: name,
          status: 'error',
          message: `${name} validation failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
          responseTime: performance.now() - startTime,
        });
      }
    });
  }
}

// Export singleton instance
export const apiValidator = ApiValidator.getInstance();

// Convenience functions
export const validateEnvironment = () => apiValidator.validateEnvironment();
export const validateAndLog = () => apiValidator.validateAndLog();
export const validateWebSockets = () => apiValidator.validateWebSockets();