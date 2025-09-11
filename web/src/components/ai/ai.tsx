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
  $isStreaming,
  type UploadedFile
} from '@/state/ai-chat';
import { API_CONFIG } from '@/lib/api-config';
import { Sparkles, Paperclip, Upload } from 'lucide-react';
import { PiFile, PiScales, PiBuildings, PiShield } from 'react-icons/pi';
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
  const [isDragOver, setIsDragOver] = useState(false);
  const [dragCounter, setDragCounter] = useState(0);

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

  const handleFileUpload = useCallback(async (files: FileList | File[]) => {
    if (!API_CONFIG.FEATURES.FILE_UPLOAD_ENABLED) {
      console.warn('File upload is not enabled');
      return;
    }

    const fileArray = Array.from(files);
    
    // Upload files to backend
    for (const file of fileArray) {
      const formData = new FormData();
      formData.append('file', file);
      
      try {
        const response = await fetch(`${API_CONFIG.AI.BASE_URL}${API_CONFIG.AI.ENDPOINTS.UPLOAD}/123?chat_id=${chatId}`, {
          method: 'POST',
          body: formData,
        });
        
        if (response.ok) {
          const result = await response.json();
          console.log('File uploaded successfully:', file.name);
          
          // Create uploaded file record
          const uploadedFile: UploadedFile = {
            id: nanoid(),
            name: file.name,
            size: file.size,
            type: file.type,
            uploadedAt: new Date(),
            url: result.file_url
          };

          // Add to uploaded files store
          aiChatActions.addUploadedFile(uploadedFile);
        } else {
          console.error('File upload failed:', file.name, response.status);
        }
      } catch (error) {
        console.error('Error uploading file:', file.name, error);
      }
    }
  }, [chatId]);

  const handleDragEnter = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragCounter(prev => prev + 1);
    
    if (e.dataTransfer.items && e.dataTransfer.items.length > 0) {
      setIsDragOver(true);
    }
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragCounter(prev => {
      const newCount = prev - 1;
      if (newCount === 0) {
        setIsDragOver(false);
      }
      return newCount;
    });
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    setIsDragOver(false);
    setDragCounter(0);
    
    const { files } = e.dataTransfer;
    if (files && files.length > 0) {
      handleFileUpload(files);
    }
  }, [handleFileUpload]);

  return (
    <div 
      className={cn(
        "h-full flex flex-col bg-background relative",
        isDragOver && "bg-blue-50 border-2 border-dashed border-blue-300"
      )}
      onDragEnter={handleDragEnter}
      onDragLeave={handleDragLeave}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
    >
      {/* Drag Overlay */}
      {isDragOver && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-blue-50/90 backdrop-blur-sm">
          <div className="text-center">
            <div className="w-16 h-16 mx-auto mb-4 bg-blue-100 rounded-full flex items-center justify-center">
              <Upload className="w-8 h-8 text-blue-600" />
            </div>
            <h3 className="text-lg font-semibold text-blue-900 mb-2">
              Drop files to upload
            </h3>
            <p className="text-blue-700 text-sm">
              Release to upload files to the chat
            </p>
          </div>
        </div>
      )}
      
      {/* Messages Area - takes remaining space */}
      <div className="flex-1 overflow-y-auto min-h-0">
        <div className="h-full flex flex-col">
          <div className="flex-1 max-w-3xl mx-auto px-4 py-4 w-full">
            {messages.map((message) => (
              <MessageItem key={message.id} message={message} />
            ))}
            {!messages.length && (
              <div className='w-full h-full flex items-center justify-center flex-col gap-y-6'>
                <div className="w-12 h-12 bg-gradient-to-br from-primary to-green-600 rounded-full flex items-center justify-center">
                  <Sparkles className="w-6 h-6 text-white" />
                </div>
                <div className="text-center mb-6">
                  <h3 className="text-xl font-semibold mb-3 text-neutral-900">Ask Lexa</h3>
                  <p className="text-neutral-600 text-sm max-w-md">
                    Get expert legal guidance on contracts, compliance, and business law
                  </p>
                </div>
                
                {/* Suggested Prompts */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 w-full max-w-2xl">
                  {[
                    {
                      icon: PiFile,
                      title: "Contract Review",
                      prompt: "Help me review this employment contract and identify key terms"
                    },
                    {
                      icon: PiScales,
                      title: "Legal Compliance",
                      prompt: "What are the compliance requirements for GDPR in my business?"
                    },
                    {
                      icon: PiBuildings,
                      title: "Business Formation",
                      prompt: "Guide me through incorporating a business in my state"
                    },
                    {
                      icon: PiShield,
                      title: "Risk Assessment",
                      prompt: "Analyze potential legal risks in this business partnership"
                    }
                  ].map((suggestion, index) => (
                    <button
                      key={index}
                      onClick={() => aiChatActions.setInputValue(suggestion.prompt)}
                      className="p-4 text-left border border-neutral-200 rounded-lg hover:border-primary/50 hover:bg-neutral-50/50 transition-all duration-200 hover:shadow-sm group"
                    >
                      <div className="flex items-start gap-3">
                        <suggestion.icon className="w-6 h-6 text-primary mt-0.5 font-medium" />
                        <div>
                          <h4 className="font-medium text-neutral-900 mb-1 group-hover:text-primary transition-colors">
                            {suggestion.title}
                          </h4>
                          <p className="text-sm text-neutral-600 leading-relaxed">
                            {suggestion.prompt}
                          </p>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Fixed bottom input */}
      <div className="flex-shrink-0 bg-gradient-to-b from-transparent to-neutral-100 border-t">
        <div className="max-w-3xl mx-auto p-4 group">
          <PromptInput onSubmit={handleSubmit} className="relative shadow-lg rounded-lg group-hover:shadow-xl hover:scale-[1.01] transition-all duration-200 group-focus-within:ring-2 group-focus-within:ring-primary/20">
            <PromptInputTextarea
              value={inputValue}
              onChange={(e) => aiChatActions.setInputValue(e.target.value)}
              placeholder="Message Lexa AI..."
              disabled={isTyping || isStreaming}
              className="min-h-[52px] resize-none pr-20 transition-colors duration-200"
            />
            <div className="absolute right-2 bottom-2 flex items-center gap-1">
              <PromptInputSubmit
                className='rounded-full aspect-square hover:scale-105 transition-transform duration-150'
                disabled={!inputValue.trim() || isTyping || isStreaming}
                variant={'ghost'}
                status={isTyping || isStreaming ? 'streaming' : 'ready'}
                size="sm"
              />
            </div>
          </PromptInput>
          <div className="flex items-center justify-center mt-3 text-xs text-muted-foreground transition-opacity duration-200 group-hover:opacity-80">
            Lexa AI can make mistakes. Check important info.
          </div>
        </div>
      </div>
    </div>
  );
};

export default AI; 