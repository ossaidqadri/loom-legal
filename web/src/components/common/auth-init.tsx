import { useEffect } from "react";
import { auth } from "@/state/auth";

/**
 * Component to initialize auth when the app starts
 * Should be included in the root layout or main app component
 */
export function AuthInitializer() {
  useEffect(() => {
    // Initialize auth once on mount (not on every route change)
    if (typeof window === "undefined") return;

    try {
      auth.init();
    } catch (error) {
      console.error("Failed to initialize auth:", error);
    }

    // Cleanup on unmount to prevent memory leaks
    return () => {
      auth.cleanup();
    };
  }, []); // Empty dependency array = run once on mount

  return null;
}
