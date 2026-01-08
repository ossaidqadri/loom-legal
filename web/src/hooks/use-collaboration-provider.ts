import { useState, useEffect, useRef } from "react";
import type { HocuspocusProvider } from "@hocuspocus/provider";
import * as Y from "yjs";
import { editorUIState } from "@/state/editor";

/**
 * Options for collaboration provider hook
 */
interface UseCollaborationProviderOptions {
  /** Document ID for collaboration session */
  documentId: string;
  /** Hocuspocus server URL */
  hocusPocusHost: string;
  /** Skip provider initialization (e.g., preview mode) */
  skipProvider?: boolean;
}

/**
 * Return type for collaboration provider hook
 */
interface UseCollaborationProviderReturn {
  /** HocuspocusProvider instance */
  provider: HocuspocusProvider | null;
  /** Y.Doc instance for collaborative editing */
  yDoc: Y.Doc;
  /** Connection status */
  isConnected: boolean;
}

/**
 * useCollaborationProvider - Hook to manage Hocuspocus collaboration provider
 *
 * Handles:
 * - Y.Doc creation and cleanup
 * - HocuspocusProvider initialization
 * - Connection state management
 * - Proper cleanup on unmount
 *
 * @example
 * ```tsx
 * const { provider, yDoc, isConnected } = useCollaborationProvider({
 *   documentId: "doc-123",
 *   hocusPocusHost: "ws://localhost:4321",
 * });
 * ```
 */
export function useCollaborationProvider(
  options: UseCollaborationProviderOptions,
): UseCollaborationProviderReturn {
  const { documentId, hocusPocusHost, skipProvider = false } = options;

  const [provider, setProvider] = useState<HocuspocusProvider | null>(null);
  const [isConnected, setIsConnected] = useState(false);

  // Create YJS document once per component lifecycle
  const yDocRef = useRef<Y.Doc | null>(null);
  if (!yDocRef.current) {
    yDocRef.current = new Y.Doc();
  }

  // Initialize provider
  useEffect(() => {
    // Skip provider initialization if requested (e.g., preview mode)
    if (skipProvider) {
      return;
    }

    let hp: HocuspocusProvider | null = null;
    let mounted = true;

    const initProvider = async () => {
      try {
        // Dynamic import to avoid SSR issues
        const { HocuspocusProvider } = await import("@hocuspocus/provider");

        if (!mounted) return;

        hp = new HocuspocusProvider({
          url: hocusPocusHost,
          name: documentId,
          document: yDocRef.current ?? undefined,
          onConnect: () => {
            if (!mounted) return;
            setProvider(hp);
            setIsConnected(true);
            editorUIState.set({ ...editorUIState.get(), isConnected: true });
            console.log("[Collaboration] Provider connected");
          },
          onDisconnect: () => {
            if (!mounted) return;
            setIsConnected(false);
            editorUIState.set({ ...editorUIState.get(), isConnected: false });
            console.log("[Collaboration] Provider disconnected");
          },
          onSynced: () => {
            if (!mounted) return;
            setIsConnected(true);
            editorUIState.set({ ...editorUIState.get(), isConnected: true });
            console.log("[Collaboration] Provider synced");
          },
        });
      } catch (error) {
        console.error("[Collaboration] Failed to initialize provider:", error);
      }
    };

    initProvider();

    // Cleanup
    return () => {
      mounted = false;
      if (hp) {
        try {
          // Update state before destroying
          setIsConnected(false);
          editorUIState.set({ ...editorUIState.get(), isConnected: false });
          hp.destroy();
        } catch (error) {
          console.error("[Collaboration] Error destroying provider:", error);
        } finally {
          setProvider(null);
        }
      }
    };
  }, [documentId, hocusPocusHost, skipProvider]);

  // Cleanup Y.Doc on unmount
  useEffect(() => {
    return () => {
      if (yDocRef.current) {
        yDocRef.current.destroy();
        yDocRef.current = null;
      }
    };
  }, []);

  return {
    provider,
    yDoc: yDocRef.current,
    isConnected,
  };
}
