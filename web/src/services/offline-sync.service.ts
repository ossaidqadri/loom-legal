import { offlineQueue } from "@/lib/offline-queue";
import { documentApi } from "./document-api";
import { fileManagementApi } from "./file-management-api";
import { aiChatApi } from "./ai-chat-api";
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
    await documentApi.update(documentId, updates);
  },

  async syncFileUpload(operation: QueuedOperation) {
    const { file, documentId } = operation.payload;
    await fileManagementApi.upload(file, documentId);
  },

  async syncAiMessage(operation: QueuedOperation) {
    const { message, conversationId } = operation.payload;
    await aiChatApi.sendMessage(message, conversationId);
  }
};
