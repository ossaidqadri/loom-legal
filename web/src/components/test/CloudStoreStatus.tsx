import { useState, useEffect } from 'react';
import { getCloudStore } from '@/lib/cloudstore';

export function CloudStoreStatus() {
  const [status, setStatus] = useState<{
    initialized: boolean;
    connected: boolean;
    error: string | null;
    connectionAttempts: number;
  }>({
    initialized: false,
    connected: false,
    error: null,
    connectionAttempts: 0
  });

  useEffect(() => {
    let attempts = 0;
    const maxAttempts = 5;

    const checkConnection = () => {
      attempts++;
      console.log(`CloudStore connection attempt ${attempts}/${maxAttempts}`);
      
      try {
        const cloudStore = getCloudStore();
        console.log('CloudStore instance:', cloudStore);
        console.log('CloudStore info:', cloudStore.info);
        
        const socket = cloudStore.info.socket;
        console.log('Socket:', socket);
        console.log('Socket connected:', socket?.connected);
        
        setStatus(prev => ({
          ...prev,
          initialized: true,
          connected: socket?.connected || false,
          connectionAttempts: attempts,
          error: socket ? null : 'Socket not initialized'
        }));

        if (socket) {
          socket.on('connect', () => {
            console.log('CloudStore connected!');
            setStatus(prev => ({ ...prev, connected: true, error: null }));
          });

          socket.on('disconnect', () => {
            console.log('CloudStore disconnected!');
            setStatus(prev => ({ ...prev, connected: false }));
          });

          socket.on('error', (error: any) => {
            console.error('CloudStore error:', error);
            setStatus(prev => ({ ...prev, error: error.message || 'Unknown error' }));
          });
        }

      } catch (error: any) {
        console.error('CloudStore initialization error:', error);
        setStatus(prev => ({
          ...prev,
          error: error.message,
          connectionAttempts: attempts
        }));
      }

      // Retry if not connected and haven't exceeded max attempts
      if (attempts < maxAttempts && !status.connected) {
        setTimeout(checkConnection, 2000);
      }
    };

    checkConnection();
  }, []);

  return (
    <div className="bg-gray-100 border border-gray-300 p-4 rounded-lg font-mono text-sm">
      <h3 className="font-bold mb-2">🔍 CloudStore Debug Status</h3>
      
      <div className="space-y-1">
        <div className={`flex items-center gap-2 ${status.initialized ? 'text-green-600' : 'text-red-600'}`}>
          <span>{status.initialized ? '✅' : '❌'}</span>
          <span>Initialized: {status.initialized ? 'YES' : 'NO'}</span>
        </div>

        <div className={`flex items-center gap-2 ${status.connected ? 'text-green-600' : 'text-red-600'}`}>
          <span>{status.connected ? '✅' : '❌'}</span>
          <span>Connected: {status.connected ? 'YES' : 'NO'}</span>
        </div>

        <div className="flex items-center gap-2 text-blue-600">
          <span>🔄</span>
          <span>Connection Attempts: {status.connectionAttempts}</span>
        </div>

        {status.error && (
          <div className="flex items-center gap-2 text-red-600">
            <span>💥</span>
            <span>Error: {status.error}</span>
          </div>
        )}
      </div>

      <div className="mt-3 text-xs text-gray-600">
        <p>Check browser console for detailed logs</p>
        <p>Expected server: localhost:8080</p>
      </div>
    </div>
  );
}