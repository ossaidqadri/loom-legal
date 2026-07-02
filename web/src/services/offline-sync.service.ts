import { offlineQueue } from "@/lib/offline-queue";
import { documentAPI } from "./document-api";
import { fileManagementAPI } from "./file-management-api";
import { toast } from "sonner";

interface QueuedOperation {
  id: string;
  type: "document_update" | "file_upload" | "ai_message";
  payload: any;
  timestamp: number;
  retryCount: number;
}

export const offlineSyncService = {
  async processQueue(): Promise<void> {
    const operations = await offlineQueue.getAll();

    if (operations.length === 0) return;

    toast.info(`Syncing ${operations.length} offline changes...`);

    let successCount = 0;
    let failureCount = 0;

    for (const operation of operations) {
      try {
        switch (operation.type) {
          case "document_update":
            await this.syncDocumentUpdate(operation);
            successCount++;
            break;
          case "file_upload":
            await this.syncFileUpload(operation);
            successCount++;
            break;
          case "ai_message":
            await this.syncAiMessage(operation);
            successCount++;
            break;
        }
        await offlineQueue.remove(operation.id);
      } catch (error) {
        console.error(`Failed to sync operation ${operation.id}:`, error);
        const shouldRetry = await offlineQueue.incrementRetry(operation.id);
        if (!shouldRetry) {
          failureCount++;
          toast.error(`Failed to sync after ${operation.retryCount} attempts`);
        }
      }
    }

    if (successCount > 0) {
      toast.success(`Successfully synced ${successCount} changes`);
    }
    if (failureCount > 0) {
      toast.error(`${failureCount} changes failed to sync`);
    }
  },

  async syncDocumentUpdate(operation: QueuedOperation) {
    const { documentId, updates } = operation.payload;
    await documentAPI.update(documentId, updates);
  },

  async syncFileUpload(operation: QueuedOperation) {
    const { file, documentId } = operation.payload;
    await fileManagementAPI.upload(file, documentId);
  },

  async syncAiMessage(operation: QueuedOperation) {
    // AI SDK handles chat via HTTP streaming — offline queuing for streaming
    // responses needs redesign. For now, drop the operation.
    console.warn("AI offline sync not supported with AI SDK streaming:", operation);
  }
};
