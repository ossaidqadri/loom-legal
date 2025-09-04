'use client';
import { useStore } from '@nanostores/react';
import {
  PromptInput,
  PromptInputSubmit,
  PromptInputTextarea,
} from '@/components/ui/shadcn-io/ai/prompt-input';
import { MessageItem } from './message-item';
import { nanoid } from 'nanoid';
import { type FormEventHandler, useCallback, useEffect, useRef, useState } from 'react';
import {
  $messages,
  $inputValue,
  $isTyping,
  aiChatActions,
  type ChatMessage,
  $isStreaming
} from '@/state/ai-chat';
import { API_CONFIG } from '@/lib/api-config';
import { Sparkles, Paperclip } from 'lucide-react';
import { cn } from '@repo/shadcn-ui/lib/utils';

export type IMessageResponse = {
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
} | { command: string, new_message: string };

class AIAdapter {
  private uid: number | string;
  private chatId: string | number;
  private _streamingMessageId: string | null = null;
  private COMMANDS = {
    'OUTGOING_MESSAGE': 'new_message',
  }
  private _streamDataBuffer: string = '';
  private transport: WebSocket | null = null;

  // Proxy object to access Socket State, no need for abstractions
  public get state() {
    return {
      OPEN: this.transport?.OPEN,
      CLOSED: this.transport?.CLOSED,
      CLOSING: this.transport?.CLOSING,
      CONNECTING: this.transport?.CONNECTING
    };
  }

  // Contains event listeners to call
  private EVENT_LISTENER_MAP: {
    onmessage: Array<({ id, content, data }: { id: string, content: string, data: IMessageResponse }) => any>,
    onstreamdelta: Array<({ id, content }: { id: string, content: string }) => any>,
  } = {
      'onmessage': [],
      'onstreamdelta': []
    }

  constructor(uid: string | number, chatId: string | number) {
    this.uid = uid;
    this.chatId = chatId;
  }

  addEventListener(name: keyof typeof this.EVENT_LISTENER_MAP, callback: any) {
    if (!Object.keys(this.EVENT_LISTENER_MAP).includes(name)) {
      throw new Error('Unrecognised event name: ' + name);
    }
    this.EVENT_LISTENER_MAP[name].push(callback);
  }

  private _onTransportMessage = (e: MessageEvent<any>) => {
    // Log empty-message
    if (!e.data) return;

    try {
      const data: IMessageResponse = JSON.parse(e.data);

      // Streaming message ended, response generated.
      if (this._streamingMessageId && 'response' in data && data.response) {
        for (const listener of this.EVENT_LISTENER_MAP.onmessage) {
          // Data comes in markdown format.
          listener({
            id: this._streamingMessageId,
            content: data.response,
            data: data
          });
        }
        // Reset streaming message ID after completion
        this._streamingMessageId = null;
        this._streamDataBuffer = '';
      }

      // Streaming message ongoing, no response generated yet 
      if (this._streamingMessageId && 'command' in data && data.command === this.COMMANDS.OUTGOING_MESSAGE) {
        for (const listener of this.EVENT_LISTENER_MAP.onstreamdelta) {
          this._streamDataBuffer = this._streamDataBuffer.concat(data.new_message ?? '');
          // Data comes in markdown format.
          listener({
            id: this._streamingMessageId,
            content: this._streamDataBuffer
          });
        }
      }
    } catch (error) {
      console.error('Error parsing WebSocket message:', error);
    }
  }

  async connect() {
    return new Promise<AIAdapter>((resolve, reject) => {
      this.transport = new WebSocket(API_CONFIG.AI.WEBSOCKET_URL);

      this.transport.addEventListener('open', (e) => {
        this.transport?.addEventListener('message', this._onTransportMessage);
        resolve(this);
      });

      this.transport.addEventListener('error', (e) => {
        reject(new Error('WebSocket connection failed'));
      });
    });
  }

  message({ id, content }: { id: string, content: string }) {
    if (!this.transport || this.transport.readyState !== WebSocket.OPEN) {
      throw new Error('WebSocket is not connected');
    }

    this.transport.send(JSON.stringify({
      "command": this.COMMANDS.OUTGOING_MESSAGE,
      "user_id": this.uid,
      "chat_id": this.chatId,
      "message": content,
    }));

    // Keep track of the current streaming message id
    this._streamingMessageId = id;
  }

  disconnect() {
    if (this.transport) {
      this.transport.close();
      this.transport = null;
    }
  }
}
// Transform the sources array from strings to the expected object format
const transformSources = (sources: string[] | undefined): Array<{ title: string; url: string }> | undefined => {
  if (!sources || sources.length === 0) {
    return undefined;
  }
  
  return sources.map(source => ({
    title: source,
    url: `#${source}` // Using hash URL since these appear to be local documents
  }));
};
const transformMessageContent = (content: string): string => {
  // Removes un-used "```" character which is triggering CodeBlock in client
  return content.slice(0, -"```".length);
}
const AI = ({ id: chatId }: { id: string | number }) => {
  const messages = useStore($messages);
  const inputValue = useStore($inputValue);
  const isTyping = useStore($isTyping);
  const isStreaming = useStore($isStreaming);
  const [adapter, setAdapter] = useState<AIAdapter | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [currentAssistantMessageId, setCurrentAssistantMessageId] = useState<string | null>(null);

  // Initialize AI WebSocket connection on component mount
  useEffect(() => {
    let adapterInstance: AIAdapter | null = null;

    const initializeAdapter = async () => {
      try {
        adapterInstance = new AIAdapter(123, chatId);
        await adapterInstance.connect();

        // Set up streaming delta handler
        adapterInstance.addEventListener('onstreamdelta', ({ id, content }) => {
          // Find the assistant message being streamed and update it
          aiChatActions.updateMessage(currentAssistantMessageId || id, {
            content: content,
            isThinking: false,
          });
        });

        // Set up final message handler
        adapterInstance.addEventListener('onmessage', ({ id, content, data }) => {
          // Update the assistant message with final content
          aiChatActions.updateMessage(currentAssistantMessageId || id, {
            content: transformMessageContent(content),
            isThinking: false,
            sources: 'first_doc' in data ? transformSources(data.first_doc?.sources) : undefined,
          });

          // Reset states
          aiChatActions.setIsTyping(false);
          aiChatActions.setIsStreaming(false);
          setCurrentAssistantMessageId(null);
        });

        setAdapter(adapterInstance);
      } catch (error) {
        console.error('Failed to initialize AI adapter:', error);
        aiChatActions.setIsTyping(false);
        aiChatActions.setIsStreaming(false);
      }
    };

    initializeAdapter();

    // Cleanup on unmount
    return () => {
      if (adapterInstance) {
        adapterInstance.disconnect();
      }
    };
  }, [chatId]); // Re-initialize if chatId changes

  const handleSubmit: FormEventHandler<HTMLFormElement> = useCallback(async (event) => {
    event.preventDefault();

    if (isStreaming || !inputValue.trim() || isTyping || !API_CONFIG.FEATURES.AI_CHAT_ENABLED || !adapter) {
      return;
    }

    const userMessage: ChatMessage = {
      id: nanoid(),
      content: inputValue.trim(),
      role: 'user',
      timestamp: new Date(),
    };

    const messageContent = inputValue.trim();
    aiChatActions.addMessage(userMessage);
    aiChatActions.setInputValue('');
    aiChatActions.setIsTyping(true);

    // Create assistant message placeholder
    const assistantMessageId = nanoid();
    const assistantMessage: ChatMessage = {
      id: assistantMessageId,
      content: '',
      role: 'assistant',
      timestamp: new Date(),
      isThinking: true,
    };

    setCurrentAssistantMessageId(assistantMessageId);
    aiChatActions.addMessage(assistantMessage);

    try {
      // adapter.message({id: assistantMessage.id}) to keep track of streaming message 
      await adapter.message({ id: assistantMessage.id, content: messageContent });
      aiChatActions.setIsStreaming(true);
    } catch (error) {
      console.error('Failed to send message to AI:', error);

      // Update message with error
      aiChatActions.updateMessage(assistantMessageId, {
        content: 'Sorry, I encountered an error. Please try again.',
        isThinking: false,
      });
      aiChatActions.setIsTyping(false);
      aiChatActions.setIsStreaming(false);
      setCurrentAssistantMessageId(null);
    }
  }, [inputValue, isTyping, isStreaming, adapter, currentAssistantMessageId]);

  return (
    <div className="flex relative overflow-y-auto flex-col max-h-[calc(100vh-var(--header-height))] h-[calc(100vh-var(--header-height))] bg-background relative">
      <div className={messages.length ? 'h-full' : ''}>
        <div className="pb-[5rem] max-w-7xl mx-auto px-4">
          {messages.map((message) => (
            <MessageItem key={message.id} message={message} />
          ))}
          {!messages.length && (
            <div className='w-full flex-1 h-full mt-[25%] items-center justify-center flex flex-col gap-y-4'>
              <div className="w-8 h-8 bg-gradient-to-br from-primary to-green-600 rounded-full flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-white" />
              </div>
              <div className="text-center mb-6">
                <h3 className="text-lg font-semibold mb-2 text-gray-900">Try These Demo Conversations</h3>
                <p className="text-gray-600 text-sm">
                  Explore how Lexa can help with common legal matters
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Sticky Bottom Input - ChatGPT Style */}
      <div className={cn(`bottom-0 left-0 right-0 bg-gradient-to-b from-transparent to-neutral-100`, messages.length ? 'fixed' : 'sticky')}>
        <div className="max-w-3xl mx-auto p-2 pb-1 group">
          <PromptInput onSubmit={handleSubmit} className="relative shadow-lg rounded-sm group-hover:rounded-xl duration-150">
            <PromptInputTextarea
              value={inputValue}
              onChange={(e) => aiChatActions.setInputValue(e.target.value)}
              placeholder="Message Lexa AI..."
              disabled={isTyping || isStreaming}
              className="min-h-[52px] resize-none pr-20"
            />
            <div className="absolute right-2 bottom-2 flex items-center gap-1">
              <PromptInputSubmit
                className='rounded-full aspect-square'
                disabled={!inputValue.trim() || isTyping || isStreaming}
                variant={'ghost'}
                status={isTyping || isStreaming ? 'streaming' : 'ready'}
                size="sm"
              />
            </div>
          </PromptInput>
          <div className="flex items-center justify-center mt-2 text-xs text-muted-foreground">
            Lexa AI can make mistakes. Check important info.
          </div>
        </div>
      </div>
    </div>
  );
};

export default AI;