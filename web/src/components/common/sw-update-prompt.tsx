"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";

export function ServiceWorkerUpdatePrompt() {
  const [showUpdate, setShowUpdate] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined" || !("serviceWorker" in navigator)) return;

    const handleUpdate = () => {
      setShowUpdate(true);
      toast.info("New version available!", {
        description: "The app will update automatically.",
        duration: 3000
      });
    };

    // Listen for updates
    navigator.serviceWorker.ready.then(registration => {
      registration.addEventListener("updatefound", handleUpdate);
    });

    // Since skipWaiting is true, updates apply immediately
    // Just notify user that update happened
  }, []);

  return null; // No UI needed with skipWaiting
}
