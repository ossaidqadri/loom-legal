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
} from "@/components/ui/shadcn-io/ai/prompt-input";
import { Skeleton } from "@/components/ui/skeleton";
import { File, Paperclip, Upload, X } from "lucide-react";
import { nanoid } from "nanoid";
import {
  type FormEventHandler,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { Button } from "@/components/ui/button";
import { updateChat, getChat, createChat } from "@/lib/firestore-service";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import { API_CONFIG } from "@/lib/api-config";
import { cn } from "@/lib/utils";
import {
  $currentChatId,
  $inputValue,
  $isLoadingChat,
  $isStreaming,
  $isTyping,
  $uploadedFiles,
  aiChatActions,
  type UploadedFile,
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

const AI = ({ id: chatId }: { id: string | number | undefined }) => {
  const inputValue = useStore($inputValue);
  const isTyping = useStore($isTyping);
  const isStreaming = useStore($isStreaming);
  const uploadedFiles = useStore($uploadedFiles);
  const { user: currentUser } = useStore($auth);
  const isLoadingChat = useStore($isLoadingChat);
  const { sendMessage: aiSdkSend, setMessages, messages } = useChat({
    transport: new DefaultChatTransport({ api: "/api/chat" }),
  });
  const fileInputRef = useRef<HTMLInputElement>(null);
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
      if (!chatId || typeof chatId !== "string" || !currentUser) return;

      try {
        const chat = await getChat(chatId);
        if (!mounted) return;

        if (chat?.messages && chat.messages.length > 0) {
          // Convert Firestore messages to UIMessage (useChat) format for hydration.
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

  const sendMessage = useCallback(
    async (messageContent: string, _skipUserMessage = false) => {
      if (!API_CONFIG.FEATURES.AI_CHAT_ENABLED) return;
      if (!messageContent.trim()) return;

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

      aiChatActions.setInputValue("");

      if (messages.length === 0) {
        updateChatMetadata(messageContent);
      }

      aiSdkSend({ text: messageContent });
    },
    [aiSdkSend, createChat, currentUser, updateChatMetadata, messages.length],
  );

  const handleSubmit: FormEventHandler<HTMLFormElement> = useCallback(
    async (event) => {
      event.preventDefault();
      const messageContent = $inputValue.get().trim();
      const isCurrentlyStreaming = $isStreaming.get();
      const isCurrentlyTyping = $isTyping.get();
      if (!messageContent || isCurrentlyStreaming || isCurrentlyTyping) return;
      await sendMessage(messageContent);
    },
    [sendMessage],
  );

  const handleRetry = useCallback(
    (messageIndex: number) => {
      const userMessage = messages[messageIndex - 1];
      if (userMessage && userMessage.role === "user") {
        // Remove messages after the user message (the failed assistant response)
        const trimmedMessages = messages.slice(0, messageIndex);
        setMessages(trimmedMessages);
        // Re-send the user message
        const textPart = userMessage.parts?.find((p) => p.type === "text");
        if (textPart && "text" in textPart) {
          aiSdkSend({ text: textPart.text });
        }
      }
    },
    [messages, setMessages, aiSdkSend],
  );

  const handleFileUpload = useCallback(async (files: FileList | File[]) => {
    if (!API_CONFIG.FEATURES.FILE_UPLOAD_ENABLED) {
      alert("File upload is currently disabled");
      return;
    }

    const MAX_FILE_SIZE = 10 * 1024 * 1024;
    const ALLOWED_TYPES = [
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "text/plain",
      "text/markdown",
      "image/jpeg",
      "image/png",
    ];

    for (const file of Array.from(files)) {
      if (file.size > MAX_FILE_SIZE) {
        alert(`File "${file.name}" is too large. Maximum size is 10MB.`);
        continue;
      }

      if (!ALLOWED_TYPES.includes(file.type)) {
        alert(
          `File type not supported: "${file.name}". Please upload PDF, DOC, DOCX, TXT, MD, JPG, or PNG files.`,
        );
        continue;
      }

      const tempFileId = nanoid();
      const tempFile: UploadedFile = {
        id: tempFileId,
        name: file.name,
        size: file.size,
        type: file.type,
        uploadedAt: new Date(),
        url: "uploading...",
      };
      aiChatActions.addUploadedFile(tempFile);

      const formData = new FormData();
      formData.append("file", file);

      try {
        const response = await fetch(
          `${API_CONFIG.AI.BASE_URL}${API_CONFIG.AI.ENDPOINTS.UPLOAD}`,
          { method: "POST", body: formData },
        );

        if (response.ok) {
          const result = await response.json();
          const fileUrl = result.s3_url || result.file_url || result.url;
          const fileId = result.file_id;

          if (!fileId) {
            aiChatActions.removeUploadedFile(tempFileId);
            alert(`Failed to upload "${file.name}": No file_id returned.`);
            return;
          }

          if (fileUrl) {
            aiChatActions.removeUploadedFile(tempFileId);
            const uploadedFile: UploadedFile = {
              id: fileId,
              name: file.name,
              size: file.size,
              type: file.type,
              uploadedAt: new Date(),
              url: fileUrl,
            };
            aiChatActions.addUploadedFile(uploadedFile);
          } else {
            aiChatActions.removeUploadedFile(tempFileId);
            alert(`Failed to upload "${file.name}": No file URL returned.`);
          }
        } else {
          aiChatActions.removeUploadedFile(tempFileId);
          alert(`Failed to upload "${file.name}": ${response.status}`);
        }
      } catch (error) {
        aiChatActions.removeUploadedFile(tempFileId);
        alert(`Error uploading "${file.name}": ${error instanceof Error ? error.message : "Unknown error"}`);
      }
    }
  }, []);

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

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDragOver(false);
      setDragCounter(0);
      const { files } = e.dataTransfer;
      if (files && files.length > 0) handleFileUpload(files);
    },
    [handleFileUpload],
  );

  const handleFileInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const { files } = e.target;
      if (files && files.length > 0) handleFileUpload(files);
      e.target.value = "";
    },
    [handleFileUpload],
  );

  const handleAttachmentClick = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  const handleSuggestionClick = useCallback(
    (suggestion: string) => {
      sendMessage(suggestion);
    },
    [sendMessage],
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

  return (
    <div
      className={cn(
        "h-screen flex flex-col relative overflow-hidden",
        isDragOver && "bg-green-700 border-2 border-dashed border-green-600",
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

                {/* Hidden file input */}
                <input
                  ref={fileInputRef}
                  type="file"
                  className="hidden"
                  accept=".pdf,.doc,.docx,.txt,.md,.jpg,.jpeg,.png"
                  onChange={handleFileInputChange}
                />

                {/* Uploaded files display */}
                {uploadedFiles.length > 0 && (
                  <div className="mb-2 flex flex-wrap gap-2">
                    {uploadedFiles.map((file) => (
                      <div
                        key={file.id}
                        className="flex items-center gap-2 px-3 py-2 bg-muted rounded-lg border border-border text-sm"
                      >
                        <File className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                        <span className="truncate max-w-[200px]">{file.name}</span>
                        <span className="text-xs text-muted-foreground">
                          ({(file.size / 1024).toFixed(1)} KB)
                        </span>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={() => aiChatActions.removeUploadedFile(file.id)}
                          className="h-5 w-5 rounded-full hover:bg-accent ml-1"
                        >
                          <X className="w-3 h-3" />
                        </Button>
                      </div>
                    ))}
                  </div>
                )}

                <PromptInput
                  onSubmit={handleSubmit}
                  className="relative flex justify-between border border-border shadow-sm hover:shadow-md transition-all duration-150 w-full max-w-2xl"
                >
                  <PromptInputTextarea
                    value={inputValue}
                    onChange={(e) => aiChatActions.setInputValue(e.target.value)}
                    placeholder="Message Loom Legal AI..."
                    disabled={isTyping || isStreaming || isLoadingChat}
                    className="transition-colors duration-200"
                  />
                  <div className="flex items-center gap-x-2 pr-1">
                    <Button
                      type="button"
                      onClick={handleAttachmentClick}
                      disabled={isTyping || isStreaming || isLoadingChat}
                      title="Attach file"
                    >
                      <Paperclip className="w-4 h-4" />
                    </Button>
                    <PromptInputSubmit
                      disabled={
                        !inputValue.trim() ||
                        isTyping ||
                        isStreaming ||
                        isLoadingChat
                      }
                      variant={"ghost"}
                      status={isTyping || isStreaming ? "streaming" : "ready"}
                    />
                  </div>
                </PromptInput>

                {/* Suggested Prompts */}
                <div className="flex flex-wrap items-center justify-center gap-2 w-full">
                  {suggestions.map((s, index) => (
                    <Button
                      key={index}
                      variant="ghost"
                      className="glass-button-primitive"
                      onClick={() => handleSuggestionClick(s.prompt)}
                    >
                      {s.title}
                    </Button>
                  ))}
                </div>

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
                const isLastMessage = messageIndex === messages.length - 1;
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
            {/* Hidden file input */}
            <input
              ref={fileInputRef}
              type="file"
              className="hidden"
              accept=".pdf,.doc,.docx,.txt,.md,.jpg,.jpeg,.png"
              onChange={handleFileInputChange}
            />

            {/* Uploaded files display */}
            {uploadedFiles.length > 0 && (
              <div className="mb-2 flex flex-wrap gap-2">
                {uploadedFiles.map((file) => (
                  <div
                    key={file.id}
                    className="flex items-center gap-2 px-3 py-2 bg-muted rounded-lg border border-border text-sm"
                  >
                    <File className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                    <span className="truncate max-w-[200px]">{file.name}</span>
                    <span className="text-xs text-muted-foreground">
                      ({(file.size / 1024).toFixed(1)} KB)
                    </span>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => aiChatActions.removeUploadedFile(file.id)}
                      className="h-5 w-5 rounded-full hover:bg-accent ml-1"
                    >
                      <X className="w-3 h-3" />
                    </Button>
                  </div>
                ))}
              </div>
            )}

            <PromptInput
              onSubmit={handleSubmit}
              className="relative flex justify-between border border-border shadow-sm hover:shadow-md transition-all duration-150"
            >
              <PromptInputTextarea
                value={inputValue}
                onChange={(e) => aiChatActions.setInputValue(e.target.value)}
                placeholder="Message Loom Legal AI..."
                disabled={isTyping || isStreaming || isLoadingChat}
                className="transition-colors duration-200"
              />
              <div className="flex items-center gap-x-1 pr-4">
                <Button
                  type="button"
                  onClick={handleAttachmentClick}
                  disabled={isTyping || isStreaming || isLoadingChat}
                  title="Attach file"
                >
                  <Paperclip className="w-4 h-4" />
                </Button>
                <PromptInputSubmit
                  disabled={
                    !inputValue.trim() ||
                    isTyping ||
                    isStreaming ||
                    isLoadingChat
                  }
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
