import * as cl from "cloudstore";
import { useAuth } from "@clerk/nextjs";
import { useEffect, useState } from "react";

const { default: CloudStore, Adapters } = cl;
let cloudStore: typeof CloudStore | null = null;

function createCloudStore(
  accessToken?: string,
  tenantId?: string,
): typeof CloudStore | null {
  if (!accessToken || !tenantId) {
    console.log("CloudStore: Skipping initialization - missing credentials");
    return null;
  }
  const cl = new CloudStore({
    server: {
      throttleDelay: 1,
      uri: process.env.NEXT_PUBLIC_CLOUDSTORE_SERVER_URL || "",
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
      name: process.env.NEXT_PUBLIC_CLOUDSTORE_DATABASE_NAME || "default",
    },
  });
  cl.connect();
  return cl;
}

// Don't initialize immediately - wait for auth to be ready
cloudStore = null;

// Track previous auth state to avoid unnecessary reinitializations
let previousAuthState: { isAuthenticated: boolean; accessToken?: string } = {
  isAuthenticated: false,
  accessToken: undefined,
};

// Hook to manage CloudStore lifecycle with Clerk auth
export function useCloudStoreAuth() {
  const { isSignedIn, getToken, userId } = useAuth();
  const [isInitializing, setIsInitializing] = useState(false);

  useEffect(() => {
    if (!isSignedIn) {
      if (cloudStore) {
        console.log("CloudStore: User signed out, destroying instance");
        try {
          cloudStore.destroy();
        } catch (error) {
          console.warn("CloudStore: Error destroying instance", error);
        }
        cloudStore = null;
        previousAuthState = { isAuthenticated: false, accessToken: undefined };
      }
      return;
    }

    const initializeStore = async () => {
      setIsInitializing(true);
      console.log("CloudStore: Initializing with Clerk auth", {
        userId,
        wasAuthenticated: previousAuthState.isAuthenticated,
        wasToken: previousAuthState.accessToken?.substring(0, 20),
      });

      try {
        const token = await getToken();
        const currentAccessToken = token || undefined;

        const isAuthStatusChanged =
          previousAuthState.isAuthenticated !== !!isSignedIn;
        const isTokenChanged =
          previousAuthState.accessToken !== currentAccessToken;

        if (isAuthStatusChanged || isTokenChanged) {
          console.log("CloudStore: Reinitializing due to auth change", {
            statusChanged: isAuthStatusChanged,
            tokenChanged: isTokenChanged,
          });

          if (cloudStore) {
            console.log("CloudStore: Destroying previous instance");
            try {
              cloudStore.destroy();
            } catch (error) {
              console.warn("CloudStore: Error destroying instance", error);
            }
          }

          // Get tenant_id from user metadata if available
          // Clerk doesn't provide tenant_id directly, using userId as fallback
          cloudStore = createCloudStore(currentAccessToken, userId || undefined);

          console.log(
            "CloudStore: New instance created",
            cloudStore ? "SUCCESS" : "NULL",
          );

          previousAuthState = {
            isAuthenticated: !!isSignedIn,
            accessToken: currentAccessToken,
          };
        } else {
          console.log("CloudStore: No changes detected, skipping reinit");
        }
      } catch (error) {
        console.error("CloudStore: Error initializing:", error);
      } finally {
        setIsInitializing(false);
      }
    };

    initializeStore();
  }, [isSignedIn, getToken, userId]);

  return { cloudStore, isInitializing };
}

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
