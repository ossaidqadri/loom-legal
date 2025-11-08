import * as cl from "cloudstore";
import { atom } from "nanostores";
import { $auth } from "@/state/auth";

const { default: CloudStore, Adapters } = cl;
let cloudStore: typeof CloudStore | null = null;
console.log("cl: ", CloudStore);
// console.log('Adapters:', CloudStore, Adapters);

// Track CloudStore connection readiness
export const $cloudStoreReady = atom<boolean>(false);

// Environment configuration
const CLOUDSTORE_CONFIG = {
  URI: "https://client5.otherdev.com",
  DATABASE_NAME: "cloudstore-demo-lexa",
};

async function createCloudStore(
  accessToken?: string,
  tenantId?: string,
): Promise<typeof CloudStore | null> {
  if (!accessToken || !tenantId) {
    console.log("CloudStore: Skipping initialization - missing credentials");
    $cloudStoreReady.set(false);
    return null;
  }

  try {
    const cl = new CloudStore({
      server: {
        uri: CLOUDSTORE_CONFIG.URI,
        access: {
          key: accessToken || "",
          tenant_id: tenantId || "default",
        },
        config: {
          upgradeToBackgroundSync: true,
        },
      },
      cache: {
        storage: {
          adapter: new Adapters.IndexedDB(`cloudstore.lexa.collection:1`),
        },
      },
      database: {
        name: CLOUDSTORE_CONFIG.DATABASE_NAME,
      },
    });

    await cl.connect();
    console.log("CloudStore: Connection successful");
    $cloudStoreReady.set(true);
    return cl;
  } catch (error) {
    console.error("CloudStore: Connection failed", error);
    $cloudStoreReady.set(false);
    return null;
  }
}

async function initializeCloudStore(): Promise<typeof CloudStore | null> {
  const authState = $auth.get();

  if (cloudStore) {
    $cloudStoreReady.set(false);
    cloudStore.destroy();
  }

  cloudStore = await createCloudStore(
    authState.tokens?.accessToken,
    authState.user?.tenant_id,
  );

  return cloudStore;
}

// Don't initialize immediately - wait for auth to be ready
cloudStore = null;

// Track previous auth state to avoid unnecessary reinitializations
let previousAuthState: { isAuthenticated: boolean; accessToken?: string } = {
  isAuthenticated: false,
  accessToken: undefined,
};

// Subscribe to auth changes
$auth.subscribe((authState) => {
  const currentAccessToken = authState.tokens?.accessToken;
  const isAuthStatusChanged =
    previousAuthState.isAuthenticated !== authState.isAuthenticated;
  const isTokenChanged = previousAuthState.accessToken !== currentAccessToken;

  console.log("CloudStore: Auth subscription triggered", {
    previous: {
      isAuthenticated: previousAuthState.isAuthenticated,
      hasToken: !!previousAuthState.accessToken,
      tokenPreview: previousAuthState.accessToken?.substring(0, 20),
    },
    current: {
      isAuthenticated: authState.isAuthenticated,
      hasTokens: !!authState.tokens,
      hasUser: !!authState.user,
      tokenPreview: currentAccessToken?.substring(0, 20),
      userId: authState.user?.id,
      userEmail: authState.user?.email,
    },
    changes: {
      statusChanged: isAuthStatusChanged,
      tokenChanged: isTokenChanged,
    },
  });

  // Only reinitialize if:
  // 1. User logged in/out (auth status changed), OR
  // 2. Access token changed (token refresh or new login)
  if (isAuthStatusChanged || isTokenChanged) {
    console.log("CloudStore: Reinitializing due to auth change");

    if (cloudStore) {
      console.log("CloudStore: Destroying previous instance");
      $cloudStoreReady.set(false);
      try {
        cloudStore.destroy();
      } catch (error) {
        console.warn("CloudStore: Error destroying instance", error);
      }
    }

    // Async initialization
    createCloudStore(
      authState.tokens?.accessToken,
      authState.user?.tenant_id,
    ).then((instance) => {
      cloudStore = instance;
      console.log(
        "CloudStore: New instance created",
        cloudStore ? "SUCCESS" : "NULL",
      );
    }).catch((error) => {
      console.error("CloudStore: Failed to create instance", error);
      cloudStore = null;
      $cloudStoreReady.set(false);
    });

    // Update tracking
    previousAuthState = {
      isAuthenticated: authState.isAuthenticated,
      accessToken: currentAccessToken,
    };
  } else {
    console.log("CloudStore: No changes detected, skipping reinit");
  }
});

// Create a proxy that always returns the current cloudStore
const cloudStoreProxy = new Proxy({} as typeof CloudStore, {
  get(_target, prop, _receiver) {
    if (!cloudStore) {
      return undefined;
    }
    const value = cloudStore[prop];
    // Bind methods to the current cloudStore instance
    return typeof value === "function" ? value.bind(cloudStore) : value;
  },

  has(_target, prop) {
    return cloudStore ? prop in cloudStore : false;
  },

  ownKeys(_target) {
    return cloudStore ? Reflect.ownKeys(cloudStore) : [];
  },

  getOwnPropertyDescriptor(_target, prop) {
    return cloudStore
      ? Reflect.getOwnPropertyDescriptor(cloudStore, prop)
      : undefined;
  },
});

export default cloudStoreProxy;
export { initializeCloudStore };
