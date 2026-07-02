import { get, set, del, keys } from "idb-keyval";

interface QueuedOperation {
  id: string;
  type: "document_update" | "file_upload" | "ai_message";
  payload: unknown;
  timestamp: number;
  retryCount: number;
}

const QUEUE_PREFIX = "offline_queue_";
const MAX_RETRIES = 5;

export const offlineQueue = {
  async add(type: QueuedOperation["type"], payload: unknown): Promise<string> {
    const id = `${QUEUE_PREFIX}${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const operation: QueuedOperation = {
      id,
      type,
      payload,
      timestamp: Date.now(),
      retryCount: 0
    };
    await set(id, operation);
    return id;
  },

  async getAll(): Promise<QueuedOperation[]> {
    const allKeys = await keys();
    const queueKeys = allKeys.filter(k => String(k).startsWith(QUEUE_PREFIX));
    const operations = await Promise.all(queueKeys.map(k => get(k)));
    return operations.filter(Boolean) as QueuedOperation[];
  },

  async remove(id: string): Promise<void> {
    await del(id);
  },

  async incrementRetry(id: string): Promise<boolean> {
    const operation = await get<QueuedOperation>(id);
    if (!operation) return false;

    operation.retryCount++;
    if (operation.retryCount >= MAX_RETRIES) {
      await del(id);
      return false;
    }

    await set(id, operation);
    return true;
  },

  async clear(): Promise<void> {
    const allKeys = await keys();
    const queueKeys = allKeys.filter(k => String(k).startsWith(QUEUE_PREFIX));
    await Promise.all(queueKeys.map(k => del(k)));
  }
};
