import { $auth } from "@/state/auth";
import { API_CONFIG } from "@/lib/api-config";

function ensureSecureWebSocketURL(url: string): string {
  if (!url) return url;

  const isProduction =
    process.env.NEXT_PUBLIC_ENVIRONMENT === "production" ||
    process.env.NEXT_PUBLIC_ENVIRONMENT === "staging";
  const isLocalhost = url.includes("localhost") || url.includes("127.0.0.1");

  if (isProduction && !isLocalhost && url.startsWith("ws://")) {
    console.warn(
      "Security: Converting insecure ws:// to wss:// in production:",
      url,
    );
    return url.replace("ws://", "wss://");
  }

  if (!isProduction && !isLocalhost && url.startsWith("ws://")) {
    console.warn("Security: Non-localhost WebSocket should use wss://:", url);
    return url.replace("ws://", "wss://");
  }

  return url;
}

export interface IDocumentResponse {
  response: string;
  first_doc: {
    documents: Array<{
      content: string;
      metadata: {
        filename: string;
      };
      source: string;
      source_name: string;
    }>;
    sources: string[];
  };
  user_id: number;
  chat_id: number;
  message_id: number;
}

export interface IStreamResponse {
  command: string;
  new_message: string;
  chat_id: number;
}

export type IMessageResponse = IDocumentResponse | IStreamResponse;

export interface MessageEvent {
  id: string;
  content: string;
  data: IDocumentResponse;
}

export interface StreamDeltaEvent {
  id: string;
  content: string;
}

type MessageHandler = (event: MessageEvent) => void;
type StreamDeltaHandler = (event: StreamDeltaEvent) => void;

interface ChatHandlers {
  onmessage: MessageHandler[];
  onstreamdelta: StreamDeltaHandler[];
}

interface StreamState {
  messageId: string;
  buffer: string;
}

interface PendingMessage {
  chatId: string;
  messageId: string;
  content: string;
  fileIds?: string[];
}

class AIConnectionManager {
  private transport: WebSocket | null = null;
  private userId: string | null = null;
  private connectionState: "disconnected" | "connecting" | "connected" =
    "disconnected";
  private chatHandlers: Map<string, ChatHandlers> = new Map();
  private streamingState: Map<string, StreamState> = new Map();
  private messageIdToChatId: Map<string, string> = new Map();
  private pendingMessages: PendingMessage[] = [];
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 10;
  private reconnectTimeout: ReturnType<typeof setTimeout> | null = null;

  private COMMANDS = {
    OUTGOING_MESSAGE: "new_message",
    INCOMING_STREAM_CHUNK: "new_message",
    INCOMING_FINAL_RESPONSE: "ai_response",
  };

  get isConnected(): boolean {
    return this.connectionState === "connected";
  }

  get state() {
    return {
      OPEN: WebSocket.OPEN,
      CLOSED: WebSocket.CLOSED,
      CLOSING: WebSocket.CLOSING,
      CONNECTING: WebSocket.CONNECTING,
      readyState: this.transport?.readyState,
      connectionState: this.connectionState,
    };
  }

  private _onTransportMessage = (e: MessageEvent) => {
    if (!e.data) return;

    try {
      const data: IMessageResponse = JSON.parse(e.data as string);

      let chatId: string | undefined;

      if ("chat_id" in data && data.chat_id) {
        chatId = String(data.chat_id);
      }

      if (!chatId) {
        const activeChatIds = Array.from(this.streamingState.keys());
        if (activeChatIds.length === 1) {
          chatId = activeChatIds[0];
          console.log(`AIConnection: Routing message to active chat ${chatId}`);
        } else if (activeChatIds.length > 1) {
          console.error(
            `AIConnection: Multiple active chats, cannot route message without chat_id`,
            data,
          );
          return;
        } else {
          console.error("AIConnection: No active chats to route message", data);
          return;
        }
      }

      const handlers = this.chatHandlers.get(chatId);
      if (!handlers) {
        console.warn(`AIConnection: No handlers for chatId ${chatId}`);
        return;
      }

      const streamState = this.streamingState.get(chatId);

      if (streamState && "new_message" in data) {
        const streamData = data as IStreamResponse;

        if (
          streamData.new_message === "<SOF>" ||
          streamData.new_message === "<EOF>"
        ) {
          return;
        }

        streamState.buffer += streamData.new_message || "";

        for (const listener of handlers.onstreamdelta) {
          listener({
            id: streamState.messageId,
            content: streamState.buffer,
          });
        }
        return;
      }

      if (streamState && "response" in data && data.response) {
        const documentData = data as IDocumentResponse;

        for (const listener of handlers.onmessage) {
          listener({
            id: streamState.messageId,
            content: documentData.response,
            data: documentData,
          });
        }

        this.messageIdToChatId.delete(streamState.messageId);
        this.streamingState.delete(chatId);
      }
    } catch (_error) {
      console.error("Error processing WebSocket message:", _error);
    }
  };

  private _onTransportOpen = () => {
    console.log("AIConnection: WebSocket connected");
    this.connectionState = "connected";
    this.reconnectAttempts = 0;

    this.flushPendingMessages();
  };

  private _onTransportClose = () => {
    console.log("AIConnection: WebSocket closed");
    this.connectionState = "disconnected";
    this.transport = null;

    this.reconnect();
  };

  private _onTransportError = (error: Event) => {
    console.error("AIConnection: WebSocket error", error);
  };

  private reconnect(): void {
    if (this.reconnectTimeout) {
      clearTimeout(this.reconnectTimeout);
      this.reconnectTimeout = null;
    }

    if (this.reconnectAttempts >= this.maxReconnectAttempts) {
      console.error(
        "AIConnection: Max reconnect attempts reached",
        this.maxReconnectAttempts,
      );
      return;
    }

    const delay = Math.min(1000 * Math.pow(2, this.reconnectAttempts), 30000);
    this.reconnectAttempts++;

    console.log(
      `AIConnection: Reconnecting in ${delay}ms (attempt ${this.reconnectAttempts}/${this.maxReconnectAttempts})`,
    );

    this.reconnectTimeout = setTimeout(() => {
      if (this.userId) {
        this.connect(this.userId);
      }
    }, delay);
  }

  private flushPendingMessages(): void {
    if (this.pendingMessages.length === 0) return;

    console.log(
      `AIConnection: Flushing ${this.pendingMessages.length} pending messages`,
    );

    const messages = [...this.pendingMessages];
    this.pendingMessages = [];

    for (const msg of messages) {
      this.sendMessage(msg.chatId, msg.messageId, msg.content, msg.fileIds);
    }
  }

  async connect(userId: string): Promise<void> {
    if (this.connectionState === "connecting" || this.connectionState === "connected") {
      console.log("AIConnection: Already connecting or connected");
      return;
    }

    this.userId = userId;
    this.connectionState = "connecting";

    return new Promise<void>((resolve, reject) => {
      try {
        const wsUrl = ensureSecureWebSocketURL(
          `${API_CONFIG.AI.WEBSOCKET_URL}`,
        );
        this.transport = new WebSocket(wsUrl);

        this.transport.addEventListener("open", () => {
          this._onTransportOpen();
          resolve();
        });

        this.transport.addEventListener("message", this._onTransportMessage);
        this.transport.addEventListener("close", this._onTransportClose);
        this.transport.addEventListener("error", (error) => {
          this._onTransportError(error);
          reject(new Error("WebSocket connection failed"));
        });
      } catch (error) {
        this.connectionState = "disconnected";
        reject(error);
      }
    });
  }

  sendMessage(
    chatId: string,
    messageId: string,
    content: string,
    fileIds?: string[],
  ): void {
    if (!this.transport || this.transport.readyState !== WebSocket.OPEN) {
      console.log("AIConnection: Queueing message (not connected)");
      this.pendingMessages.push({ chatId, messageId, content, fileIds });
      return;
    }

    if (!this.userId) {
      console.error("AIConnection: Cannot send message without userId");
      return;
    }

    const payload: Record<string, unknown> = {
      command: this.COMMANDS.OUTGOING_MESSAGE,
      user_id: this.userId,
      chat_id: chatId,
      message: content,
    };

    if (fileIds && fileIds.length > 0) {
      payload.file_id = fileIds[0];
    }

    console.log("AIConnection: Sending payload", JSON.stringify(payload, null, 2));
    this.transport.send(JSON.stringify(payload));

    this.messageIdToChatId.set(messageId, chatId);
    this.streamingState.set(chatId, {
      messageId,
      buffer: "",
    });
  }

  subscribe(
    chatId: string,
    handlers: {
      onmessage?: MessageHandler;
      onstreamdelta?: StreamDeltaHandler;
    },
  ): () => void {
    if (!this.chatHandlers.has(chatId)) {
      this.chatHandlers.set(chatId, {
        onmessage: [],
        onstreamdelta: [],
      });
    }

    const chatHandlers = this.chatHandlers.get(chatId)!;

    if (handlers.onmessage) {
      chatHandlers.onmessage.push(handlers.onmessage);
    }

    if (handlers.onstreamdelta) {
      chatHandlers.onstreamdelta.push(handlers.onstreamdelta);
    }

    return () => {
      if (handlers.onmessage) {
        const index = chatHandlers.onmessage.indexOf(handlers.onmessage);
        if (index > -1) {
          chatHandlers.onmessage.splice(index, 1);
        }
      }

      if (handlers.onstreamdelta) {
        const index = chatHandlers.onstreamdelta.indexOf(handlers.onstreamdelta);
        if (index > -1) {
          chatHandlers.onstreamdelta.splice(index, 1);
        }
      }

      if (
        chatHandlers.onmessage.length === 0 &&
        chatHandlers.onstreamdelta.length === 0
      ) {
        this.chatHandlers.delete(chatId);
        this.streamingState.delete(chatId);
      }
    };
  }

  disconnect(): void {
    if (this.reconnectTimeout) {
      clearTimeout(this.reconnectTimeout);
      this.reconnectTimeout = null;
    }

    if (this.transport) {
      this.transport.removeEventListener("message", this._onTransportMessage);
      this.transport.removeEventListener("close", this._onTransportClose);
      this.transport.close();
      this.transport = null;
    }

    this.connectionState = "disconnected";
    console.log("AIConnection: Disconnected");
  }

  reset(): void {
    this.disconnect();
    this.userId = null;
    this.chatHandlers.clear();
    this.streamingState.clear();
    this.messageIdToChatId.clear();
    this.pendingMessages = [];
    this.reconnectAttempts = 0;
    console.log("AIConnection: Reset complete");
  }
}

let aiConnection: AIConnectionManager | null = null;

let previousAuthState: { isAuthenticated: boolean; userId?: string } = {
  isAuthenticated: false,
  userId: undefined,
};

$auth.subscribe((authState) => {
  const currentUserId = authState.user?.id;
  const isAuthStatusChanged =
    previousAuthState.isAuthenticated !== authState.isAuthenticated;
  const isUserIdChanged = previousAuthState.userId !== currentUserId;

  console.log("AIConnection: Auth subscription triggered", {
    previous: {
      isAuthenticated: previousAuthState.isAuthenticated,
      userId: previousAuthState.userId,
    },
    current: {
      isAuthenticated: authState.isAuthenticated,
      userId: currentUserId,
    },
    changes: {
      statusChanged: isAuthStatusChanged,
      userIdChanged: isUserIdChanged,
    },
  });

  if (isAuthStatusChanged || isUserIdChanged) {
    console.log("AIConnection: Auth change detected");

    if (aiConnection) {
      console.log("AIConnection: Resetting previous instance");
      aiConnection.reset();
    }

    if (authState.isAuthenticated && currentUserId) {
      console.log("AIConnection: Creating new instance for user", currentUserId);
      aiConnection = new AIConnectionManager();
      aiConnection.connect(currentUserId).catch((error) => {
        console.error("AIConnection: Failed to connect", error);
      });
    } else {
      aiConnection = null;
    }

    previousAuthState = {
      isAuthenticated: authState.isAuthenticated,
      userId: currentUserId,
    };
  } else {
    console.log("AIConnection: No auth changes, skipping reinit");
  }
});

export function getAIConnection(): AIConnectionManager | null {
  return aiConnection;
}
