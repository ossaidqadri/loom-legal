"use client";
import { useChat } from "@ai-sdk/react";
import { useStore } from "@nanostores/react";
import { DefaultChatTransport } from "ai";
import { Upload } from "lucide-react";
import { nanoid } from "nanoid";
import { useCallback, useEffect, useState } from "react";
import {
  Attachment,
  AttachmentPreview,
  AttachmentRemove,
  Attachments,
} from "@/components/ai-elements/attachments";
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
  PromptInput,
  PromptInputActionAddAttachments,
  PromptInputActionMenu,
  PromptInputActionMenuContent,
  PromptInputActionMenuTrigger,
  type PromptInputMessage,
  PromptInputProvider,
  PromptInputSubmit,
  PromptInputTextarea,
  usePromptInputAttachments,
} from "@/components/ai-elements/prompt-input";
import { Suggestion, Suggestions } from "@/components/ai-elements/suggestion";
import { Skeleton } from "@/components/ui/skeleton";
import { API_CONFIG } from "@/lib/api-config";
import { createChat, getChat, saveChatThread } from "@/lib/firestore-service";
import { cn } from "@/lib/utils";
import {
  $currentChatId,
  $isLoadingChat,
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
        <Attachment key={file.id} data={file} onRemove={() => remove(file.id)}>
          <AttachmentPreview />
          <AttachmentRemove />
        </Attachment>
      ))}
    </Attachments>
  );
};

const buildChatPreview = (text: string): string =>
  text.slice(0, 120) + (text.length > 120 ? "..." : "");

const buildChatTitle = (text: string): string => {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return "New Chat";
  return words.length <= 3 ? text.trim() : `${words.slice(0, 3).join(" ")}...`;
};

const AI = ({ id: chatId }: { id: string | number | undefined }) => {
  const { user: currentUser } = useStore($auth);
  const currentChatId = useStore($currentChatId);
  const isLoadingChat = useStore($isLoadingChat);
  const {
    sendMessage: aiSdkSend,
    setMessages,
    messages,
    status,
    stop,
  } = useChat({
    transport: new DefaultChatTransport({ api: "/api/chat" }),
    onFinish: async ({ messages: finishedMessages }) => {
      if (!currentChatId) return;
      await saveChatThread(
        currentChatId,
        finishedMessages as Array<{
          id: string;
          role: "user" | "assistant";
          parts: Array<{ type: string; text?: string }>;
        }>,
      );
    },
  });
  const [isDragOver, setIsDragOver] = useState(false);
  const [_dragCounter, setDragCounter] = useState(0);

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
      if (!chatId || typeof chatId !== "string" || !currentUser) {
        setMessages([]);
        return;
      }

      try {
        aiChatActions.setIsLoadingChat(true);
        setMessages([]);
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
        if (mounted) {
          setMessages([]);
        }
      } finally {
        if (mounted) {
          aiChatActions.setIsLoadingChat(false);
        }
      }
    };

    loadChatData();

    return () => {
      mounted = false;
    };
  }, [chatId, currentUser, setMessages]);

  const handleSubmit = useCallback(
    async (message: PromptInputMessage) => {
      if (!API_CONFIG.FEATURES.AI_CHAT_ENABLED) return;
      const { text } = message;
      if (!text.trim()) return;
      if (!currentUser) return;

      let currentChatId = $currentChatId.get();
      if (!currentChatId) {
        currentChatId = nanoid();
        aiChatActions.setCurrentChatId(currentChatId);
        await createChat({
          id: currentChatId,
          title: "New Chat",
          ownerId: currentUser.id,
          preview: buildChatPreview(text),
          starred: false,
          tags: [],
          sourceFileIds: [],
        });
      } else if (messages.length === 0) {
        await createChat({
          id: currentChatId,
          title: buildChatTitle(text),
          ownerId: currentUser.id,
          preview: buildChatPreview(text),
          starred: false,
          tags: [],
          sourceFileIds: [],
        });
      }

      aiSdkSend({ text });
    },
    [aiSdkSend, currentUser, messages.length],
  );

  const _handleRetry = useCallback(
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
    async (suggestion: string) => {
      if (!API_CONFIG.FEATURES.AI_CHAT_ENABLED) return;
      if (!currentUser) return;

      let currentChatId = $currentChatId.get();
      if (!currentChatId) {
        currentChatId = nanoid();
        aiChatActions.setCurrentChatId(currentChatId);
        await createChat({
          id: currentChatId,
          title: "New Chat",
          ownerId: currentUser.id,
          preview: buildChatPreview(suggestion),
          starred: false,
          tags: [],
          sourceFileIds: [],
        });
      }

      aiSdkSend({ text: suggestion });
    },
    [aiSdkSend, currentUser],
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

  const isDisabled = status === "streaming" || status === "submitted" || isLoadingChat;
  const isStreaming = status === "streaming" || status === "submitted";

  return (
    <section
      aria-label="Chat area"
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
              <PromptInputProvider>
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
                    <PromptInputTextarea
                      placeholder="Message Loom Legal AI..."
                      disabled={isDisabled}
                      className="transition-colors duration-200"
                    />
                    <div className="flex items-center gap-x-2 pr-1">
                      <PromptInputActionMenu>
                        <PromptInputActionMenuTrigger />
                        <PromptInputActionMenuContent>
                          <PromptInputActionAddAttachments />
                        </PromptInputActionMenuContent>
                      </PromptInputActionMenu>
                      <PromptInputSubmit
                        disabled={isDisabled}
                        variant={"ghost"}
                        status={status}
                        onStop={stop}
                      />
                    </div>
                  </PromptInput>

                  {/* Attachment list — sibling of PromptInput, inside same provider context */}
                  <AttachmentList />

                  {/* Suggested Prompts */}
                  {/* // TODO: apply glass-button-primitive */}
                  <Suggestions>
                    {suggestions.map((s) => (
                      <Suggestion
                        key={s.title}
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
              </PromptInputProvider>
            </ConversationEmptyState>
          ) : (
            messages.map((message, messageIndex) =>
              message.parts.map((part, partIndex) => {
                if (part.type !== "text") return null;
                const isLastAssistantMessage =
                  message.role === "assistant" &&
                  messageIndex === messages.length - 1;
                return (
                  <Message
                    key={`${message.id}-${partIndex}`}
                    from={message.role}
                  >
                    <MessageContent>
                      <MessageResponse
                        isAnimating={
                          isLastAssistantMessage &&
                          (status === "streaming" || status === "submitted")
                        }
                      >
                        {part.text}
                      </MessageResponse>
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
        <PromptInputProvider>
          <div className="flex-shrink-0 absolute bottom-0 left-0 right-0 pointer-events-none">
            <div className="max-w-3xl mx-auto px-4 pb-6 group pointer-events-auto">
              <PromptInput
                onSubmit={handleSubmit}
                className="relative flex justify-between border border-border shadow-sm hover:shadow-md transition-all duration-150"
              >
                <PromptInputTextarea
                  placeholder="Message Loom Legal AI..."
                  disabled={isDisabled}
                  className="transition-colors duration-200"
                />
                <div className="flex items-center gap-x-1 pr-4">
                  <PromptInputActionMenu>
                    <PromptInputActionMenuTrigger />
                    <PromptInputActionMenuContent>
                      <PromptInputActionAddAttachments />
                    </PromptInputActionMenuContent>
                  </PromptInputActionMenu>
                  <PromptInputSubmit
                    disabled={isDisabled}
                    variant={"ghost"}
                    status={status}
                  />
                </div>
              </PromptInput>
              <AttachmentList />

              <div className="flex items-center justify-center mt-3 mb-2 text-xs text-muted-foreground transition-opacity duration-200 group-hover:opacity-80">
                Loom Legal AI can make mistakes. Check important info.
              </div>
            </div>
          </div>
        </PromptInputProvider>
      )}
    </section>
  );
};

export default AI;
