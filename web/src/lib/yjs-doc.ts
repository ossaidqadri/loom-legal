/**
 * Yjs Document Factory
 *
 * Manages the lifecycle of Yjs documents with two providers:
 * - y-websocket: real-time collaboration sync between editors
 * - y-indexeddb: local persistence (offline editing, survives page refresh)
 *
 * Usage:
 *   const { yDoc, provider, persistence } = getOrCreateYjsDoc(documentId, userId)
 *
 * Cleanup:
 *   destroyYjsDoc(documentId)  // call on editor unmount
 */

import { IndexeddbPersistence } from "y-indexeddb";
import { WebsocketProvider } from "y-websocket";
import * as Y from "yjs";

// ---------------------------------------------------------------------------
// State
// ---------------------------------------------------------------------------

/** Active WebSocket providers per document. */
const providers = new Map<string, WebsocketProvider>();

/** Active IndexedDB persistence instances per document. */
const persistences = new Map<string, IndexeddbPersistence>();

/** Active Y.Doc instances per document. */
const ydocs = new Map<string, Y.Doc>();

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

export interface YjsDocHandle {
  yDoc: Y.Doc;
  provider: WebsocketProvider | null;
  persistence: IndexeddbPersistence;
}

/**
 * Get or create a Yjs document with WebSocket and IndexedDB providers.
 *
 * @param documentId  - Used as the y-websocket room name and IndexedDB key
 * @param userId     - Passed as a query param to the y-websocket server for auth
 * @param wsUrl      - Override NEXT_PUBLIC_Y_WEBSOCKET_URL (useful for testing)
 */
export function getOrCreateYjsDoc(
  documentId: string,
  userId: string,
  wsUrl?: string,
): YjsDocHandle {
  // Return existing instances if already created
  if (
    providers.has(documentId) &&
    ydocs.has(documentId) &&
    persistences.has(documentId)
  ) {
    return {
      yDoc: ydocs.get(documentId)!,
      provider: providers.get(documentId)!,
      persistence: persistences.get(documentId)!,
    };
  }

  // Create new Y.Doc
  const yDoc = new Y.Doc();
  ydocs.set(documentId, yDoc);

  // Create IndexedDB persistence (survives refresh, offline editing)
  if (!persistences.has(documentId)) {
    const persistence = new IndexeddbPersistence(documentId, yDoc);
    persistences.set(documentId, persistence);

    persistence.on("synced", () => {
      console.log("[YjsDoc] IndexedDB synced for document:", documentId);
    });
  }

  // Create y-websocket provider (real-time collaboration)
  const websocketUrl = wsUrl ?? process.env.NEXT_PUBLIC_Y_WEBSOCKET_URL;
  if (websocketUrl && !providers.has(documentId)) {
    const provider = new WebsocketProvider(websocketUrl, documentId, yDoc, {
      params: {
        userId,
      },
      // Automatically reconnect on disconnect
      connect: true,
      // Max time between reconnection attempts (ms)
      maxBackoffTime: 10000,
    });

    provider.on("status", ({ status }: { status: string }) => {
      console.log(`[YjsDoc] WebSocket ${documentId} status:`, status);
    });

    provider.on("sync", (synced: boolean) => {
      console.log(`[YjsDoc] WebSocket ${documentId} synced:`, synced);
    });

    providers.set(documentId, provider);
  }

  return {
    yDoc,
    provider: providers.get(documentId) ?? null,
    persistence: persistences.get(documentId)!,
  };
}

/**
 * Destroy all providers, persistence, and Y.Doc for a document.
 * Call this when the editor unmounts or the document is closed.
 */
export function destroyYjsDoc(documentId: string): void {
  if (providers.has(documentId)) {
    providers.get(documentId)!.destroy();
    providers.delete(documentId);
  }

  if (persistences.has(documentId)) {
    persistences.get(documentId)!.destroy();
    persistences.delete(documentId);
  }

  if (ydocs.has(documentId)) {
    ydocs.get(documentId)!.destroy();
    ydocs.delete(documentId);
  }

  console.log("[YjsDoc] Destroyed all resources for document:", documentId);
}

/**
 * Get the current awareness instance for a document.
 * Returns undefined if no provider exists yet.
 */
export function getAwareness(documentId: string) {
  return providers.get(documentId)?.awareness;
}

/**
 * Check if a provider is connected for a document.
 */
export function isConnected(documentId: string): boolean {
  const provider = providers.get(documentId);
  return provider?.wsconnected ?? false;
}
