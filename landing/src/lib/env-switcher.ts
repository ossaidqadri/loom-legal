import { API_CONFIG } from './api-config';

export type EnvironmentType = 'development' | 'staging' | 'production';

export interface EnvironmentOverride {
  environment: EnvironmentType;
  backendUrl?: string;
  aiUrl?: string;
  features?: {
    aiChat?: boolean;
    collaboration?: boolean;
    fileUpload?: boolean;
    debug?: boolean;
    reactScan?: boolean;
  };
}

const STORAGE_KEY = 'lexa-env-override';

export class EnvironmentSwitcher {
  private static instance: EnvironmentSwitcher;
  
  static getInstance(): EnvironmentSwitcher {
    if (!EnvironmentSwitcher.instance) {
      EnvironmentSwitcher.instance = new EnvironmentSwitcher();
    }
    return EnvironmentSwitcher.instance;
  }

  private constructor() {
    // Apply any stored override on initialization
    this.applyStoredOverride();
  }

  /**
   * Switch to a different environment (development only)
   */
  switchEnvironment(environment: EnvironmentType, options?: {
    backendUrl?: string;
    aiUrl?: string;
    reload?: boolean;
  }): void {
    // Only allow switching in development
    if (!API_CONFIG.IS_DEVELOPMENT) {
      console.warn('Environment switching is only available in development mode');
      return;
    }

    if (typeof window === 'undefined') {
      console.warn('Environment switching is only available on the client side');
      return;
    }

    const override: EnvironmentOverride = {
      environment,
      backendUrl: options?.backendUrl,
      aiUrl: options?.aiUrl,
    };

    // Store the override
    localStorage.setItem(STORAGE_KEY, JSON.stringify(override));

    // Reload if requested (default: true)
    if (options?.reload !== false) {
      window.location.reload();
    }
  }

  /**
   * Get current environment override from localStorage
   */
  getStoredOverride(): EnvironmentOverride | null {
    if (typeof window === 'undefined') {
      return null;
    }

    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      return stored ? JSON.parse(stored) : null;
    } catch (error) {
      console.error('Failed to parse stored environment override:', error);
      return null;
    }
  }

  /**
   * Clear environment override and return to normal
   */
  clearOverride(reload = true): void {
    if (typeof window === 'undefined') {
      return;
    }

    localStorage.removeItem(STORAGE_KEY);
    
    if (reload) {
      window.location.reload();
    }
  }

  /**
   * Apply stored environment override (called during initialization)
   */
  private applyStoredOverride(): void {
    if (typeof window === 'undefined' || !API_CONFIG.IS_DEVELOPMENT) {
      return;
    }

    const override = this.getStoredOverride();
    if (!override) {
      return;
    }

    // Log the override for debugging
    console.info(`Environment override active:`, override);
  }

  /**
   * Get available environment presets
   */
  getEnvironmentPresets(): Array<{
    name: string;
    environment: EnvironmentType;
    backendUrl: string;
    aiUrl: string;
    description: string;
  }> {
    return [
      {
        name: 'Development',
        environment: 'development',
        backendUrl: 'http://localhost:5000',
        aiUrl: 'http://localhost:8000',
        description: 'Local development servers'
      },
      {
        name: 'Staging',
        environment: 'staging',
        backendUrl: 'https://api-staging.lexa.com',
        aiUrl: 'https://ai-staging.lexa.com',
        description: 'Staging environment for testing'
      },
      {
        name: 'Production',
        environment: 'production',
        backendUrl: 'https://api.lexa.com',
        aiUrl: 'https://ai.lexa.com',
        description: 'Production environment (view only)'
      }
    ];
  }

  /**
   * Test API connectivity for a specific environment
   */
  async testConnectivity(environment: EnvironmentType, urls?: {
    backendUrl?: string;
    aiUrl?: string;
  }): Promise<{
    backend: { status: 'success' | 'error' | 'timeout'; message: string };
    ai: { status: 'success' | 'error' | 'timeout'; message: string };
  }> {
    const presets = this.getEnvironmentPresets();
    const preset = presets.find(p => p.environment === environment);
    
    const backendUrl = urls?.backendUrl || preset?.backendUrl || API_CONFIG.BACKEND.BASE_URL;
    const aiUrl = urls?.aiUrl || preset?.aiUrl || API_CONFIG.AI.BASE_URL;

    const testEndpoint = async (url: string, name: string) => {
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 5000);

        const response = await fetch(`${url}/health`, {
          method: 'GET',
          signal: controller.signal,
          headers: {
            'Content-Type': 'application/json',
          }
        });

        clearTimeout(timeoutId);

        if (response.ok) {
          return { status: 'success' as const, message: `${name} is reachable` };
        } else {
          return { status: 'error' as const, message: `${name} returned ${response.status}` };
        }
      } catch (error) {
        if (error instanceof Error && error.name === 'AbortError') {
          return { status: 'timeout' as const, message: `${name} request timed out` };
        }
        return { 
          status: 'error' as const, 
          message: `${name} connection failed: ${error instanceof Error ? error.message : 'Unknown error'}` 
        };
      }
    };

    const [backendResult, aiResult] = await Promise.all([
      testEndpoint(backendUrl, 'Backend API'),
      testEndpoint(aiUrl, 'AI API')
    ]);

    return {
      backend: backendResult,
      ai: aiResult
    };
  }
}

// Export singleton instance
export const environmentSwitcher = EnvironmentSwitcher.getInstance();

// Convenience functions
export const switchEnvironment = (environment: EnvironmentType, options?: {
  backendUrl?: string;
  aiUrl?: string;
  reload?: boolean;
}) => environmentSwitcher.switchEnvironment(environment, options);

export const clearEnvironmentOverride = (reload = true) => 
  environmentSwitcher.clearOverride(reload);

export const getEnvironmentOverride = () => 
  environmentSwitcher.getStoredOverride();

export const testEnvironmentConnectivity = (environment: EnvironmentType, urls?: {
  backendUrl?: string;
  aiUrl?: string;
}) => environmentSwitcher.testConnectivity(environment, urls);