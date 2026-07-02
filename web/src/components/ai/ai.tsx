"use client";
import { useStore } from "@nanostores/react";
import {
  Conversation,
  ConversationContent,
  ConversationEmptyState,
  ConversationScrollButton,
} from "@/components/ai-elements/conversation";
import {
  Message,
  MessageContent,
  MessageResponse,
} from "@/components/ai-elements/message";
import {
  Suggestions,
  Suggestion,
} from "@/components/ai-elements/suggestion";
import {
  PromptInput,
  PromptInputSubmit,
  PromptInputTextarea,
  PromptInputActionAddAttachments,
  PromptInputActionMenu,
  PromptInputActionMenuTrigger,
  PromptInputActionMenuContent,
  PromptInputBody,
  PromptInputHeader,
  usePromptInputAttachments,
  type PromptInputMessage,
} from "@/components/ai-elements/prompt-input";
import {
  Attachments,
  Attachment,
  AttachmentPreview,
  AttachmentRemove,
} from "@/components/ai-elements/attachments";
import { Skeleton } from "@/components/ui/skeleton";
import { Upload } from "lucide-react";
import { nanoid } from "nanoid";
import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { updateChat, getChat, createChat } from "@/lib/firestore-service";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import { API_CONFIG } from "@/lib/api-config";
import { cn } from "@/lib/utils";
import {
  $currentChatId,
  $isLoadingChat,
  $isStreaming,
  $isTyping,
  aiChatActions,
} from "@/state/ai-chat";
import { $auth } from "@/state/auth";

// Get time-based greeting
const getTimeBasedGreeting = (): string => {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
};

// Loading skeleton for messages
const _MessagesSkeleton = () => (
  <div className="max-w-3xl mx-auto px-4 py-4 pb-2 space-y-6 animate-in fade-in duration-300">
    {[1, 2, 3].map((i) => (
      <div key={i} className="space-y-4">
        {/* User message skeleton */}
        <div className="flex justify-end">
          <div className="max-w-xs lg:max-w-md">
            <Skeleton className="h-4 w-20 mb-2" />
            <Skeleton className="h-16 w-full rounded-lg" />
          </div>
        </div>
        {/* AI message skeleton */}
        <div className="flex justify-start">
          <div className="max-w-xs lg:max-w-md w-full">
            <Skeleton className="h-4 w-16 mb-2" />
            <div className="space-y-2">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
            </div>
          </div>
        </div>
      </div>
    ))}
  </div>
);

// Attachment list rendered inside the PromptInput area
const AttachmentList = () => {
  const { files, remove } = usePromptInputAttachments();
  if (!files.length) return null;
  return (
    <Attachments variant="inline">
      {files.map((file) => (
        <Attachment
          key={file.id}
          data={file}
          onRemove={() => remove(file.id)}
        >
          <AttachmentPreview />
          <AttachmentRemove />
        </Attachment>
      ))}
    </Attachments>
  );
};

const AI = ({ id: chatId }: { id: string | number | undefined }) => {
  const isTyping = useStore($isTyping);
  const isStreaming = useStore($isStreaming);
  const { user: currentUser } = useStore($auth);
  const isLoadingChat = useStore($isLoadingChat);
  const { sendMessage: aiSdkSend, setMessages, messages } = useChat({
    transport: new DefaultChatTransport({ api: "/api/chat" }),
  });
  const [isDragOver, setIsDragOver] = useState(false);
  const [dragCounter, setDragCounter] = useState(0);
  const [inputValue, setInputValue] = useState("");

  // Set currentChatId atom when chatId prop changes
  useEffect(() => {
    if (typeof chatId === "string") {
      aiChatActions.setCurrentChatId(chatId);
    }
  }, [chatId]);

  // Load chat data from Firestore and set into useChat
  useEffect(() => {
    let mounted = true;

    const loadChatData = async () => {
      if (!chatId || typeof chatId !== "string" || !currentUser) return;

      try {
        const chat = await getChat(chatId);
        if (!mounted) return;

        if (chat?.messages && chat.messages.length > 0) {
          const formattedMessages = chat.messages.map((msg) => ({
            id: msg.id,
            role: msg.role as "user" | "assistant",
            parts: [{ type: "text" as const, text: msg.content }],
          }));
          setMessages(formattedMessages);
        }
      } catch (_error) {
        // Silent fail
      }
    };

    loadChatData();

    return () => {
      mounted = false;
    };
  }, [chatId, currentUser, setMessages]);

  // Update chat title and preview when messages change
  const updateChatMetadata = useCallback(
    async (userMessage: string) => {
      const currentChatId = $currentChatId.get();
      if (!currentChatId || typeof currentChatId !== "string") return;

      try {
        const words = userMessage.trim().split(/\s+/);
        const title =
          words.length <= 3
            ? userMessage.trim()
            : `${words.slice(0, 3).join(" ")}...`;
        const preview =
          userMessage.slice(0, 120) + (userMessage.length > 120 ? "..." : "");

        await updateChat(currentChatId, {
          title,
          preview,
          lastMessageAt: new Date().toISOString(),
        });
      } catch (_error) {
        // Silent fail
      }
    },
    [updateChat],
  );

  const handleSubmit = useCallback(
    async (message: PromptInputMessage) => {
      if (!API_CONFIG.FEATURES.AI_CHAT_ENABLED) return;
      const { text } = message;
      if (!text.trim()) return;

      let currentChatId = $currentChatId.get();
      if (!currentChatId) {
        currentChatId = nanoid();
        aiChatActions.setCurrentChatId(currentChatId);
        await createChat({
          id: currentChatId,
          title: "New Chat",
          messages: [],
          owner: currentUser.id,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        });
      }

      if (messages.length === 0) {
        updateChatMetadata(text);
      }

      // Clear local input state after form reset captures the value
      setInputValue("");

      aiSdkSend({ text });
    },
    [aiSdkSend, createChat, currentUser, updateChatMetadata, messages.length],
  );

  const handleRetry = useCallback(
    (messageIndex: number) => {
      const userMessage = messages[messageIndex - 1];
      if (userMessage && userMessage.role === "user") {
        const trimmedMessages = messages.slice(0, messageIndex);
        setMessages(trimmedMessages);
        const textPart = userMessage.parts?.find((p) => p.type === "text");
        if (textPart && "text" in textPart) {
          aiSdkSend({ text: textPart.text });
        }
      }
    },
    [messages, setMessages, aiSdkSend],
  );

  const handleDragEnter = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragCounter((prev) => prev + 1);
    if (e.dataTransfer.items && e.dataTransfer.items.length > 0) {
      setIsDragOver(true);
    }
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragCounter((prev) => {
      const newCount = prev - 1;
      if (newCount === 0) setIsDragOver(false);
      return newCount;
    });
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleSuggestionClick = useCallback(
    (suggestion: string) => {
      if (!API_CONFIG.FEATURES.AI_CHAT_ENABLED) return;

      let currentChatId = $currentChatId.get();
      if (!currentChatId) {
        currentChatId = nanoid();
        aiChatActions.setCurrentChatId(currentChatId);
        createChat({
          id: currentChatId,
          title: "New Chat",
          messages: [],
          owner: currentUser.id,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        });
      }

      updateChatMetadata(suggestion);
      aiSdkSend({ text: suggestion });
    },
    [aiSdkSend, createChat, currentUser, updateChatMetadata],
  );

  const suggestions = [
    {
      title: "Contract Review",
      prompt: "Help me review this employment contract and identify key terms",
    },
    {
      title: "Legal Compliance",
      prompt: "What are the compliance requirements for GDPR in my business?",
    },
    {
      title: "Business Formation",
      prompt: "Guide me through incorporating a business in my state",
    },
    {
      title: "Risk Assessment",
      prompt: "Analyze potential legal risks in this business partnership",
    },
  ];

  const isDisabled = isTyping || isStreaming || isLoadingChat;

  return (
    <div
      className={cn(
        "h-screen flex flex-col relative overflow-hidden",
        isDragOver && "bg-green-700 border-2 border-dashed border-green-600",
      )}
      onDragEnter={handleDragEnter}
      onDragLeave={handleDragLeave}
      onDragOver={handleDragOver}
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

      {/* Conversation with AI Elements */}
      <Conversation className="flex-1 min-h-0">
        <ConversationContent>
          {messages.length === 0 ? (
            <ConversationEmptyState>
              <div className="flex flex-col items-center justify-center gap-y-6 w-full max-w-2xl px-4">
                <div className="text-center">
                  <h1 className="text-2xl md:text-3xl font-semibold text-foreground">
                    {getTimeBasedGreeting()},{" "}
                    {currentUser?.displayName?.split(" ")[0] || "there"}
                  </h1>
                </div>

                <PromptInput
                  onSubmit={handleSubmit}
                  className="relative flex justify-between border border-border shadow-sm hover:shadow-md transition-all duration-150 w-full max-w-2xl"
                >
                  <PromptInputHeader>
                    <AttachmentList />
                  </PromptInputHeader>
                  <PromptInputBody>
                    <PromptInputTextarea
                      value={inputValue}
                      onChange={(e) => setInputValue(e.target.value)}
                      placeholder="Message Loom Legal AI..."
                      disabled={isDisabled}
                      className="transition-colors duration-200"
                    />
                  </PromptInputBody>
                  <div className="flex items-center gap-x-2 pr-1">
                    <PromptInputActionMenu>
                      <PromptInputActionMenuTrigger />
                      <PromptInputActionMenuContent>
                        <PromptInputActionAddAttachments
                          accept=".pdf,.doc,.docx,.txt,.md,.jpg,.jpeg,.png"
                          multiple
                        />
                      </PromptInputActionMenuContent>
                    </PromptInputActionMenu>
                    <PromptInputSubmit
                      disabled={!inputValue.trim() || isDisabled}
                      variant={"ghost"}
                      status={isTyping || isStreaming ? "streaming" : "ready"}
                    />
                  </div>
                </PromptInput>

                {/* Suggested Prompts */}
                {/* // TODO: apply glass-button-primitive */}
                <Suggestions>
                  {suggestions.map((s, index) => (
                    <Suggestion
                      key={index}
                      suggestion={s.prompt}
                      onClick={handleSuggestionClick}
                    >
                      {s.title}
                    </Suggestion>
                  ))}
                </Suggestions>

                {/* Disclaimer text */}
                <div className="text-xs text-muted-foreground text-center">
                  Loom Legal AI can make mistakes. Check important info.
                </div>
              </div>
            </ConversationEmptyState>
          ) : (
            messages.map((message, messageIndex) =>
              message.parts.map((part, partIndex) => {
                if (part.type !== "text") return null;
                return (
                  <Message key={`${message.id}-${partIndex}`} from={message.role}>
                    <MessageContent>
                      <MessageResponse>{part.text}</MessageResponse>
                    </MessageContent>
                  </Message>
                );
              }),
            )
          )}
        </ConversationContent>
        <ConversationScrollButton />
      </Conversation>

      {/* Fixed bottom input when messages exist */}
      {messages.length > 0 && (
        <div className="flex-shrink-0 absolute bottom-0 left-0 right-0 pointer-events-none">
          <div className="max-w-3xl mx-auto px-4 pb-6 group pointer-events-auto">
            <PromptInput
              onSubmit={handleSubmit}
              className="relative flex justify-between border border-border shadow-sm hover:shadow-md transition-all duration-150"
            >
              <PromptInputHeader>
                <AttachmentList />
              </PromptInputHeader>
              <PromptInputBody>
                <PromptInputTextarea
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  placeholder="Message Loom Legal AI..."
                  disabled={isDisabled}
                  className="transition-colors duration-200"
                />
              </PromptInputBody>
              <div className="flex items-center gap-x-1 pr-4">
                <PromptInputActionMenu>
                  <PromptInputActionMenuTrigger />
                  <PromptInputActionMenuContent>
                    <PromptInputActionAddAttachments
                      accept=".pdf,.doc,.docx,.txt,.md,.jpg,.jpeg,.png"
                      multiple
                    />
                  </PromptInputActionMenuContent>
                </PromptInputActionMenu>
                <PromptInputSubmit
                  disabled={!inputValue.trim() || isDisabled}
                  variant={"ghost"}
                  status={isTyping || isStreaming ? "streaming" : "ready"}
                />
              </div>
            </PromptInput>

            <div className="flex items-center justify-center mt-3 mb-2 text-xs text-muted-foreground transition-opacity duration-200 group-hover:opacity-80">
              Loom Legal AI can make mistakes. Check important info.
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AI;
