import { useCallback } from "react";
import {
  getAIConnection,
  type AIMessageEvent,
  type AIStreamDeltaEvent,
} from "@/lib/ai/ai-connection";

type MessageHandler = (event: AIMessageEvent) => void;
type StreamDeltaHandler = (event: AIStreamDeltaEvent) => void;

export function useAIConnection() {
  const connection = getAIConnection();

  const sendMessage = useCallback(
    (chatId: string, messageId: string, content: string, fileIds?: string[]) => {
      if (!connection) {
        console.warn("AIConnection: Cannot send message - not initialized");
        return;
      }
      connection.sendMessage(chatId, messageId, content, fileIds);
    },
    [connection],
  );

  const subscribe = useCallback(
    (
      chatId: string,
      handlers: {
        onmessage?: MessageHandler;
        onstreamdelta?: StreamDeltaHandler;
      },
    ): (() => void) => {
      if (!connection) {
        console.warn("AIConnection: Cannot subscribe - not initialized");
        return () => {};
      }
      return connection.subscribe(chatId, handlers);
    },
    [connection],
  );

  const isConnected = connection?.isConnected ?? false;
  const state = connection?.state ?? {
    OPEN: 1,
    CLOSED: 3,
    CLOSING: 2,
    CONNECTING: 0,
    readyState: undefined,
    connectionState: "disconnected",
  };

  return {
    sendMessage,
    subscribe,
    isConnected,
    state,
  };
}
