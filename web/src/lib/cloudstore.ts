import CloudStore, { Adapters } from "cloudstore";
import { $auth } from '@/state/auth';

let cloudStore: CloudStore | null = null;

// Environment configuration
const CLOUDSTORE_CONFIG = {
  URI: "http://localhost:8080",
  DATABASE_NAME: "cloudstore-demo-lexa",
};

function createCloudStore(accessToken?: string, tenantId?: string): CloudStore {
  return new CloudStore({
    server: {
      uri: CLOUDSTORE_CONFIG.URI,
      access: {
        key: accessToken || '',
        tenant_id: tenantId || 'default'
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
}

function initializeCloudStore(): CloudStore {
  const authState = $auth.get();

  if (cloudStore) {
    cloudStore.destroy();
  }

  cloudStore = createCloudStore(
    authState.tokens?.accessToken,
    authState.user?.tenant_id
  );

  return cloudStore;
}

// Initialize with current auth state
cloudStore = initializeCloudStore();

// Subscribe to auth changes
$auth.subscribe((authState) => {
  console.log('CloudStore: Auth state changed, reinitializing...', {
    isAuthenticated: authState.isAuthenticated,
    hasTokens: !!authState.tokens,
    hasUser: !!authState.user
  });

  if (cloudStore) {
    cloudStore.destroy();
  }

  cloudStore = createCloudStore(
    authState.tokens?.accessToken,
    authState.user?.tenant_id
  );
});

export default cloudStore;
export { initializeCloudStore };