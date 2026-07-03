"use client";

import { useChat } from "@ai-sdk/react";
import { useAuth, useUser } from "@clerk/nextjs";
import { DefaultChatTransport } from "ai";
import { Upload } from "lucide-react";
import { nanoid } from "nanoid";
import { useCallback, useEffect, useRef, useState } from "react";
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
import { createChat, getChat, saveChatThread } from "@/lib/firestore-service";
import { cn } from "@/lib/utils";

// ============================================================================
// Helpers
// ============================================================================

const getTimeBasedGreeting = (): string => {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
};

const buildChatPreview = (text: string): string =>
  text.slice(0, 120) + (text.length > 120 ? "..." : "");

const buildChatTitle = (text: string): string => {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return "New Chat";
  return words.length <= 3 ? text.trim() : `${words.slice(0, 3).join(" ")}...`;
};

// ============================================================================
// AttachmentList — lives inside PromptInputProvider context
// ============================================================================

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

// ============================================================================
// Suggestions
// ============================================================================

const SUGGESTIONS = [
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

// ============================================================================
// Loading skeleton (used during initial Firestore hydration)
// ============================================================================

const MessagesSkeleton = () => (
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

// ============================================================================
// Main AI component
// ============================================================================

export default function AI({
  id: chatId,
}: {
  id: string | number | undefined;
}) {
  // useAuth gives us userId; useUser gives us the full user object for display name
  const { userId, isLoaded: authLoaded } = useAuth();
  const { user: clerkUser } = useUser();
  const initialChatId = typeof chatId === "string" ? chatId : undefined;
  const [createdChatId, setCreatedChatId] = useState<string | undefined>(
    initialChatId,
  );
  const effectiveChatId = typeof chatId === "string" ? chatId : createdChatId;

  // Track the active chat ID in a ref so onFinish always reads the latest value.
  const activeChatIdRef = useRef<string | undefined>(initialChatId);

  // Keep the ref in sync whenever the prop changes (e.g. after navigation)
  useEffect(() => {
    if (typeof chatId === "string") {
      activeChatIdRef.current = chatId;
      setCreatedChatId(chatId);
    }
  }, [chatId]);

  const {
    sendMessage: aiSdkSend,
    setMessages: setChatMessages,
    messages,
    status,
    stop,
  } = useChat({
    // Provide the id so the SDK scopes state per conversation
    id: initialChatId,
    transport: new DefaultChatTransport({ api: "/api/chat" }),
    onFinish: async ({ messages: finishedMessages }) => {
      // Use the ref — not the prop — to get the correct chatId at
      // finish time (the prop may still be undefined on new chats).
      const id = activeChatIdRef.current;
      if (!id) return;
      await saveChatThread(
        id,
        finishedMessages as Array<{
          id: string;
          role: "user" | "assistant";
          parts: Array<{ type: string; text?: string }>;
        }>,
      );
    },
  });

  const [isDragOver, setIsDragOver] = useState(false);
  const [, setDragCounter] = useState(0);
  const [isInitialLoading, setIsInitialLoading] = useState(false);

  // Resolve display name from Clerk user (useUser returns firstName/fullName, not displayName)
  const displayName =
    clerkUser?.firstName || clerkUser?.fullName?.split(" ")[0] || "there";

  // -------------------------------------------------------------------------
  // Load chat from Firestore on mount (for /chat/[id] route)
  // -------------------------------------------------------------------------

  useEffect(() => {
    if (!initialChatId || !userId) {
      setChatMessages([]);
      return;
    }

    let cancelled = false;
    setIsInitialLoading(true);

    getChat(initialChatId)
      .then((chat) => {
        if (cancelled) return;
        if (chat?.messages && chat.messages.length > 0) {
          const formatted = chat.messages.map((msg) => ({
            id: msg.id,
            role: msg.role as "user" | "assistant",
            parts: [{ type: "text" as const, text: msg.content }],
          }));
          setChatMessages(formatted);
        }
      })
      .catch(() => {
        if (!cancelled) setChatMessages([]);
      })
      .finally(() => {
        if (!cancelled) setIsInitialLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [initialChatId, userId, setChatMessages]);

  // -------------------------------------------------------------------------
  // Drag-and-drop handlers (file drop onto chat area)
  // -------------------------------------------------------------------------

  const handleDragEnter = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragCounter((prev) => {
      if (prev === 0) setIsDragOver(true);
      return prev + 1;
    });
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragCounter((prev) => {
      const next = prev - 1;
      if (next === 0) setIsDragOver(false);
      return next;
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
    // File drop is handled by PromptInput's own drop zone — no additional work needed
  }, []);

  // -------------------------------------------------------------------------
  // Submit handlers
  // -------------------------------------------------------------------------

  const handleSubmit = useCallback(
    async (message: PromptInputMessage) => {
      const { text } = message;
      if (!text.trim()) return;
      // Wait for Clerk auth to finish loading before allowing sends
      if (!authLoaded || !userId) return;

      if (!effectiveChatId) {
        // Brand-new chat — create a Firestore document first, then
        // update the ref so onFinish knows which chat to save to,
        // and update the URL without remounting the active stream.
        const newChatId = nanoid();
        const createdId = await createChat({
          id: newChatId,
          title: buildChatTitle(text),
          ownerId: userId,
          preview: buildChatPreview(text),
          starred: false,
          tags: [],
          sourceFileIds: [],
        });
        if (!createdId) {
          throw new Error("Failed to create chat before sending message.");
        }
        // Persist the new ID in the ref BEFORE sending the message so
        // that onFinish can save the thread to the correct document.
        activeChatIdRef.current = createdId;
        setCreatedChatId(createdId);
        window.history.pushState(null, "", `/chat/${createdId}`);
        await aiSdkSend({ text, files: message.files });
      } else {
        if (messages.length === 0) {
          // Existing chat shell with no messages — upsert the title.
          const createdId = await createChat({
            id: effectiveChatId,
            title: buildChatTitle(text),
            ownerId: userId,
            preview: buildChatPreview(text),
            starred: false,
            tags: [],
            sourceFileIds: [],
          });
          if (!createdId) {
            throw new Error("Failed to prepare chat before sending message.");
          }
        }
        activeChatIdRef.current = effectiveChatId;
        await aiSdkSend({ text, files: message.files });
      }
    },
    [aiSdkSend, userId, authLoaded, effectiveChatId, messages.length],
  );

  const handleSuggestionClick = useCallback(
    async (suggestion: string) => {
      if (!authLoaded || !userId) return;

      if (!effectiveChatId) {
        // Brand-new chat from a suggestion card
        const newId = nanoid();
        const createdId = await createChat({
          id: newId,
          title: buildChatTitle(suggestion),
          ownerId: userId,
          preview: buildChatPreview(suggestion),
          starred: false,
          tags: [],
          sourceFileIds: [],
        });
        if (!createdId) {
          throw new Error("Failed to create chat before sending suggestion.");
        }
        activeChatIdRef.current = createdId;
        setCreatedChatId(createdId);
        window.history.pushState(null, "", `/chat/${createdId}`);
        await aiSdkSend({ text: suggestion });
      } else {
        activeChatIdRef.current = effectiveChatId;
        await aiSdkSend({ text: suggestion });
      }
    },
    [aiSdkSend, userId, authLoaded, effectiveChatId],
  );

  // -------------------------------------------------------------------------
  // Derived state
  // -------------------------------------------------------------------------

  const isDisabled = status === "streaming" || status === "submitted";
  const hasMessages = messages.length > 0;

  // -------------------------------------------------------------------------
  // Render
  // -------------------------------------------------------------------------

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
      onDrop={handleDrop}
    >
      {/* Drag overlay */}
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

      {/* Conversation area */}
      <Conversation className="flex-1 min-h-0">
        <ConversationContent>
          {!hasMessages ? (
            <ConversationEmptyState>
              <PromptInputProvider>
                <div className="flex flex-col items-center justify-center gap-y-6 w-full max-w-2xl px-4">
                  {/* Greeting */}
                  <div className="text-center">
                    <h1 className="text-2xl md:text-3xl font-semibold text-foreground">
                      {getTimeBasedGreeting()}, {displayName}
                    </h1>
                  </div>

                  {/* Prompt input */}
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
                        variant="ghost"
                        status={status}
                        onStop={stop}
                      />
                    </div>
                  </PromptInput>

                  {/* Attachments inside same provider */}
                  <AttachmentList />

                  {/* Suggested prompts */}
                  <Suggestions>
                    {SUGGESTIONS.map((s) => (
                      <Suggestion
                        key={s.title}
                        suggestion={s.prompt}
                        onClick={handleSuggestionClick}
                      >
                        {s.title}
                      </Suggestion>
                    ))}
                  </Suggestions>

                  {/* Disclaimer */}
                  <div className="text-xs text-muted-foreground text-center">
                    Loom Legal AI can make mistakes. Check important info.
                  </div>
                </div>
              </PromptInputProvider>
            </ConversationEmptyState>
          ) : (
            <>
              {isInitialLoading && <MessagesSkeleton />}
              <div className="max-w-2xl mx-auto w-full">
                {messages.map((message, messageIndex) =>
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
                )}
              </div>
            </>
          )}
        </ConversationContent>
        <ConversationScrollButton />
      </Conversation>

      {/* Fixed bottom input when conversation has messages */}
      {hasMessages && (
        <PromptInputProvider>
          <div className="flex-shrink-0 absolute bottom-0 left-0 right-0 pointer-events-none">
            <div className="max-w-2xl mx-auto px-4 pb-6 group pointer-events-auto">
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
                    variant="ghost"
                    status={status}
                    onStop={stop}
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
}
