"use client";

import { useOnlineStatus } from "@/hooks/use-online-status";
import { WifiOff, Wifi } from "lucide-react";
import { useEffect, useState } from "react";
import { offlineSyncService } from "@/services/offline-sync.service";

export function OfflineBanner() {
  const isOnline = useOnlineStatus();
  const [showBanner, setShowBanner] = useState(false);
  const [wasPreviouslyOffline, setWasPreviouslyOffline] = useState(false);

  useEffect(() => {
    if (!isOnline) {
      setShowBanner(true);
      setWasPreviouslyOffline(true);
    } else if (wasPreviouslyOffline) {
      // Just came back online - sync queue
      offlineSyncService.processQueue();
      setTimeout(() => setShowBanner(false), 3000);
    }
  }, [isOnline, wasPreviouslyOffline]);

  if (!showBanner) return null;

  return (
    <div
      className={`fixed top-0 left-0 right-0 z-50 py-2 px-4 text-sm font-medium text-center transition-colors ${
        isOnline
          ? "bg-green-600 text-white"
          : "bg-yellow-600 text-white"
      }`}
    >
      {isOnline ? (
        <div className="flex items-center justify-center gap-2">
          <Wifi className="h-4 w-4" />
          Back online - syncing changes...
        </div>
      ) : (
        <div className="flex items-center justify-center gap-2">
          <WifiOff className="h-4 w-4" />
          You're offline - changes will sync when reconnected
        </div>
      )}
    </div>
  );
}
