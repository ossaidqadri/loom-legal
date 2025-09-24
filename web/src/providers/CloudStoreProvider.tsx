import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import CloudStore, { Adapters } from '@kabeersnetwork/cloudstore';
import { env } from '@/lib/env';

// CloudStore context
const CloudStoreContext = createContext<CloudStore | null>(null);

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

// CloudStore instance with hardcoded tenant "12"
const cloudStore = new CloudStore({
  server: {
    uri: env.PUBLIC_CLOUDSTORE_SERVER_URL,
    access: { key: getAuthToken(), tenant_id: "12" },
    config: { upgradeToBackgroundSync: true }
  },
  cache: {
    active: "IF_NO_NETWORK",
    storage: { adapter: new Adapters.IndexedDB("lexa_folders") }
  },
  database: { name: "lexa_documents" }
});

interface CloudStoreProviderProps {
  children: ReactNode;
}

export function CloudStoreProvider({ children }: CloudStoreProviderProps) {
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    // Connect to CloudStore
    try {
      cloudStore.connect();
      setIsConnected(true);
    } catch (error) {
      console.error('CloudStore connection failed:', error);
      setIsConnected(false);
    }

    // Monitor connection status
    const socket = cloudStore.info.socket;
    if (socket) {
      const onConnect = () => setIsConnected(true);
      const onDisconnect = () => setIsConnected(false);
      const onError = (error: any) => {
        console.error('CloudStore socket error:', error);
        setIsConnected(false);
      };

      socket.on('connect', onConnect);
      socket.on('disconnect', onDisconnect);
      socket.on('error', onError);

      return () => {
        socket.off('connect', onConnect);
        socket.off('disconnect', onDisconnect);
        socket.off('error', onError);
      };
    }
  }, []);

  return (
    <CloudStoreContext.Provider value={cloudStore}>
      {children}
    </CloudStoreContext.Provider>
  );
}

// Hook to use CloudStore
export function useCloudStore() {
  const cloudStore = useContext(CloudStoreContext);
  if (!cloudStore) {
    throw new Error('useCloudStore must be used within CloudStoreProvider');
  }
  return cloudStore;
}

// Connection status hook
export function useCloudStoreConnection() {
  const cloudStore = useCloudStore();
  const [isConnected, setIsConnected] = useState(false);
  const [connectionError, setConnectionError] = useState<string | null>(null);

  useEffect(() => {
    const socket = cloudStore.info.socket;
    if (socket) {
      const onConnect = () => {
        setIsConnected(true);
        setConnectionError(null);
      };
      const onDisconnect = () => setIsConnected(false);
      const onError = (error: any) => {
        setConnectionError(error.message || 'Connection error');
        setIsConnected(false);
      };

      socket.on('connect', onConnect);
      socket.on('disconnect', onDisconnect);
      socket.on('error', onError);

      return () => {
        socket.off('connect', onConnect);
        socket.off('disconnect', onDisconnect);
        socket.off('error', onError);
      };
    }
  }, [cloudStore]);

  return { isConnected, connectionError };
}