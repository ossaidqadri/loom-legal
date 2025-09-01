import { API_CONFIG, getCurrentUserId } from '../lib/api-config';
import type { ChatMessage } from '../state/ai-chat';

// WebSocket message types from AI API documentation
export interface WebSocketMessage {
  command: 'new_message' | 'prepare_message_with_file' | 'finish_upload';
  user_id: number;
  chat_id?: number;
  message?: string;
  file_info?: {
    filename: string;
    content_type: string;
    size: number;
  };
  upload_token?: string;
}

export interface AIResponse {
  response?: string;
  first_doc?: string;
  judgements?: string;
  user_id: number;
  chat_id: number;
  message_id: number;
  status?: 'waiting_for_file' | 'file_uploaded' | 'processing' | 'completed' | 'failed';
  file_upload?: {
    upload_url: string;
    upload_token: string;
    s3_key: string;
    expires_in: number;
  };
}

export interface ChatSession {
  id: number;
  name: string;
  created_at: string;
  updated_at: string;
  last_message?: {
    id: number;
    content: string;
    sender: 'USER' | 'AI';
    timestamp: string;
  };
}

// AI Chat API Service using WebSocket
export class AIChatAPIService {
  private websocket: WebSocket | null = null;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectInterval = 1000; // Start with 1 second
  private userId: number;
  private currentChatId: number | null = null;
  private messageCallbacks: Map<string, (response: AIResponse) => void> = new Map();
  private connectionPromise: Promise<void> | null = null;

  constructor() {
    this.userId = parseInt(getCurrentUserId().replace('user-', ''));
  }

  // Connect to WebSocket
  async connect(): Promise<void> {
    if (this.connectionPromise) {
      return this.connectionPromise;
    }

    this.connectionPromise = new Promise((resolve, reject) => {
      try {
        this.websocket = new WebSocket(API_CONFIG.AI.WEBSOCKET_URL);

        this.websocket.onopen = () => {
          console.log('🤖 Connected to AI WebSocket');
          this.reconnectAttempts = 0;
          this.reconnectInterval = 1000;
          resolve();
        };

        this.websocket.onmessage = (event) => {
          try {
            const data: AIResponse = JSON.parse(event.data);
            this.handleMessage(data);
          } catch (error) {
            console.error('Error parsing WebSocket message:', error);
          }
        };

        this.websocket.onclose = (event) => {
          console.log('🔌 AI WebSocket disconnected:', event.code, event.reason);
          this.connectionPromise = null;
          
          if (!event.wasClean && this.reconnectAttempts < this.maxReconnectAttempts) {
            this.scheduleReconnect();
          }
        };

        this.websocket.onerror = (error) => {
          console.error('❌ AI WebSocket error:', error);
          reject(new Error('Failed to connect to AI service'));
        };

      } catch (error) {
        reject(error);
      }
    });

    return this.connectionPromise;
  }

  // Handle incoming WebSocket messages
  private handleMessage(data: AIResponse) {
    // Notify any waiting callbacks
    const callbackKey = `${data.user_id}-${data.chat_id}-${data.message_id}`;
    const callback = this.messageCallbacks.get(callbackKey);
    
    if (callback) {
      callback(data);
      this.messageCallbacks.delete(callbackKey);
    }

    // Emit custom event for components to listen to
    window.dispatchEvent(new CustomEvent('ai-message', { detail: data }));
  }

  // Schedule reconnection with exponential backoff
  private scheduleReconnect() {
    this.reconnectAttempts++;
    console.log(`🔄 Attempting to reconnect to AI (${this.reconnectAttempts}/${this.maxReconnectAttempts})...`);
    
    setTimeout(() => {
      this.connect().catch(console.error);
    }, this.reconnectInterval);
    
    // Exponential backoff with max 30 seconds
    this.reconnectInterval = Math.min(this.reconnectInterval * 2, 30000);
  }

  // Send a regular message to AI
  async sendMessage(message: string, chatId?: number): Promise<AIResponse> {
    await this.connect();
    
    if (!this.websocket || this.websocket.readyState !== WebSocket.OPEN) {
      throw new Error('WebSocket connection not available');
    }

    const wsMessage: WebSocketMessage = {
      command: 'new_message',
      user_id: this.userId,
      chat_id: chatId || undefined,
      message
    };

    return new Promise((resolve, reject) => {
      // Set up callback for response
      const timeoutId = setTimeout(() => {
        reject(new Error('AI response timeout'));
      }, 30000); // 30 second timeout

      // Create unique callback key
      const callbackKey = `${this.userId}-${chatId || 'new'}-pending`;
      
      this.messageCallbacks.set(callbackKey, (response) => {
        clearTimeout(timeoutId);
        resolve(response);
      });

      // Send message
      this.websocket!.send(JSON.stringify(wsMessage));
    });
  }

  // Prepare file upload (Step 1 of file upload process)
  async prepareFileUpload(message: string, fileInfo: { filename: string; content_type: string; size: number }, chatId?: number): Promise<AIResponse> {
    await this.connect();
    
    if (!this.websocket || this.websocket.readyState !== WebSocket.OPEN) {
      throw new Error('WebSocket connection not available');
    }

    const wsMessage: WebSocketMessage = {
      command: 'prepare_message_with_file',
      user_id: this.userId,
      chat_id: chatId || undefined,
      message,
      file_info: fileInfo
    };

    return new Promise((resolve, reject) => {
      const timeoutId = setTimeout(() => {
        reject(new Error('File upload preparation timeout'));
      }, 10000);

      const callbackKey = `${this.userId}-${chatId || 'new'}-upload`;
      
      this.messageCallbacks.set(callbackKey, (response) => {
        clearTimeout(timeoutId);
        resolve(response);
      });

      this.websocket!.send(JSON.stringify(wsMessage));
    });
  }

  // Upload file to S3 using presigned URL
  async uploadFileToS3(file: File, uploadUrl: string): Promise<boolean> {
    try {
      const response = await fetch(uploadUrl, {
        method: 'PUT',
        headers: {
          'Content-Type': file.type,
        },
        body: file
      });

      return response.ok;
    } catch (error) {
      console.error('S3 upload failed:', error);
      return false;
    }
  }

  // Complete file upload (Step 3 of file upload process)
  async finishFileUpload(uploadToken: string): Promise<AIResponse> {
    await this.connect();
    
    if (!this.websocket || this.websocket.readyState !== WebSocket.OPEN) {
      throw new Error('WebSocket connection not available');
    }

    const wsMessage: WebSocketMessage = {
      command: 'finish_upload',
      upload_token: uploadToken
    };

    return new Promise((resolve, reject) => {
      const timeoutId = setTimeout(() => {
        reject(new Error('File upload completion timeout'));
      }, 15000);

      // Listen for any response after finish_upload
      const eventListener = (event: CustomEvent<AIResponse>) => {
        clearTimeout(timeoutId);
        window.removeEventListener('ai-message', eventListener as EventListener);
        resolve(event.detail);
      };

      window.addEventListener('ai-message', eventListener as EventListener);
      this.websocket!.send(JSON.stringify(wsMessage));
    });
  }

  // Full file upload workflow
  async uploadFileWithMessage(file: File, message: string, chatId?: number): Promise<void> {
    try {
      // Step 1: Prepare upload
      const prepareResponse = await this.prepareFileUpload(message, {
        filename: file.name,
        content_type: file.type,
        size: file.size
      }, chatId);

      if (!prepareResponse.file_upload) {
        throw new Error('Failed to prepare file upload');
      }

      // Step 2: Upload to S3
      const uploadSuccess = await this.uploadFileToS3(file, prepareResponse.file_upload.upload_url);
      
      if (!uploadSuccess) {
        throw new Error('Failed to upload file to S3');
      }

      // Step 3: Notify completion
      await this.finishFileUpload(prepareResponse.file_upload.upload_token);
      
      // Update current chat ID if new chat was created
      if (prepareResponse.chat_id) {
        this.currentChatId = prepareResponse.chat_id;
      }

    } catch (error) {
      console.error('File upload workflow failed:', error);
      throw error;
    }
  }

  // REST API methods for chat history
  async getChatHistory(userId?: number): Promise<{ user_id: number; chats: ChatSession[] }> {
    const targetUserId = userId || this.userId;
    const response = await fetch(`${API_CONFIG.AI.BASE_URL}${API_CONFIG.AI.ENDPOINTS.CHATS}/${targetUserId}`);
    return await response.json();
  }

  async getChatMessages(chatId: number, userId?: number): Promise<{ chat_id: number; user_id: number; messages: any[] }> {
    const targetUserId = userId || this.userId;
    const response = await fetch(`${API_CONFIG.AI.BASE_URL}${API_CONFIG.AI.ENDPOINTS.MESSAGES}/${targetUserId}/${chatId}`);
    return await response.json();
  }

  // Clean up WebSocket connection
  disconnect() {
    if (this.websocket) {
      this.websocket.close(1000, 'Client disconnect');
      this.websocket = null;
    }
    this.connectionPromise = null;
    this.messageCallbacks.clear();
  }

  // Set current chat ID
  setCurrentChatId(chatId: number | null) {
    this.currentChatId = chatId;
  }

  getCurrentChatId(): number | null {
    return this.currentChatId;
  }
}

// Singleton instance
export const aiChatAPI = new AIChatAPIService();