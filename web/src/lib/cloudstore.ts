import CloudStore, { Adapters } from '@kabeersnetwork/cloudstore';
import { env } from '@/lib/env';

// Get auth token from cookies (existing lexa auth)
const getAuthToken = (): string => {
  if (typeof document !== 'undefined') {
    const cookies = document.cookie.split(';');
    for (const cookie of cookies) {
      const trimmed = cookie.trim();
      if (trimmed.startsWith('lexa_access_token=')) {
        return trimmed.substring('lexa_access_token='.length);
      }
    }
  }
  // Fallback token for development
  return "eyJhbGciOiJFUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiYWRtaW4iOnRydWUsImlhdCI6MTUxNjIzOTAyMn0.tyh-VfuzIxCyGYDlkBA7DfyjrqmSHu6pQ2hoZuFqUSLPNY2N0mpHb3nk5K17HWP_3cYHBw7AhHale5wky6-sVA";
};

// Global CloudStore instance
let cloudStoreInstance: CloudStore | null = null;

// Initialize CloudStore
export function initCloudStore(): CloudStore {
  if (!cloudStoreInstance) {
    cloudStoreInstance = new CloudStore({
      server: {
        uri: env.PUBLIC_CLOUDSTORE_SERVER_URL,
        access: { 
          key: getAuthToken(),
          tenant_id: "12"
        },
        config: { upgradeToBackgroundSync: true }
      },
      cache: {
        active: "IF_NO_NETWORK",
        storage: { adapter: new Adapters.IndexedDB("lexa_folders") }
      },
      database: { name: "lexa_documents" }
    });

    // Auto-connect
    try {
      cloudStoreInstance.connect();
    } catch (error) {
      console.error('CloudStore connection failed:', error);
    }
  }
  
  return cloudStoreInstance;
}

const cloudStore = new CloudStore({ 
    server: {
        uri: `${CLOUDSTORE_CONFIG.URI}`,
        access: {
            key: CLOUDSTORE_CONFIG.ACCESS_KEY,
            tenant_id: CLOUDSTORE_CONFIG.TENANT_ID
        },
        config: {
            upgradeToBackgroundSync: true,
        }
    },
    cache: {
        storage: {
            adapter: new Adapters.IndexedDB(`cloudstore.lexa.collection:1`)
        }
    },
    database: {
        name: CLOUDSTORE_CONFIG.DATABASE_NAME
    },
});

// Default export for backward compatibility
export default cloudStore;