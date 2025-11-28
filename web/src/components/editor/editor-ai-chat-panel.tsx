"use client";
import { useStore } from "@nanostores/react";
import {
  editorActions,
  editorInstance,
  editorUIState,
} from "@repo/shadcn-ui/state/editor";
import { MessageSquare, Send, Sparkles, X } from "lucide-react";
import { nanoid } from "nanoid";
import { computed } from "nanostores";
import {
  type FormEventHandler,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { MessageItem } from "@/components/ai/message-item";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { AIAdapter } from "@/lib/ai/ai-adapter";
import { API_CONFIG } from "@/lib/api-config";
import { cn } from "@/lib/utils";
import {
  $inputValue,
  $isStreaming,
  $isTyping,
  $messages,
  $uploadedFiles,
  aiChatActions,
  type ChatMessage,
} from "@/state/ai-chat";
import { $auth } from "@/state/auth";

const transformSources = (sources: string[] | undefined) => {
  if (!sources?.length) return undefined;
  return sources.map((source) => ({ title: source, url: `#${source}` }));
};

// Simple hash with better distribution - still possible collisions but much lower
const hashString = (str: string): string => {
  let hash1 = 5381;
  let hash2 = 0;

  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash1 = (hash1 << 5) + hash1 + char; // hash1 * 33 + char
    hash2 = char + (hash2 << 6) + (hash2 << 16) - hash2;
  }

  // Combine both hashes for better distribution
  const combined = Math.abs(hash1) + Math.abs(hash2);
  return combined.toString(16);
};

const hex2dec = (hex: string): number => {
  return parseInt(hex, 16);
};

interface EditorAIChatPanelProps {
  chatId?: string | number;
  /** Whether the current user can edit the document */
  canEdit?: boolean;
  /** Whether the document is locked */
  isDocumentLocked?: boolean;
}

export function EditorAIChatPanel({
  chatId = "editor-chat",
  canEdit = false,
  isDocumentLocked = false,
}: EditorAIChatPanelProps) {
  const messages = useStore($messages);
  const isOpen = useStore(
    computed(editorUIState, (state) => state.isAIPanelOpen),
  );
  const inputValue = useStore($inputValue);
  const isTyping = useStore($isTyping);
  const isStreaming = useStore($isStreaming);
  const { user: currentUser } = useStore($auth);
  const [adapter, setAdapter] = useState<AIAdapter | null>(null);
  const [currentAssistantMessageId, setCurrentAssistantMessageId] = useState<
    string | null
  >(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // User can only access AI chat if they have edit permissions and document is not locked
  const canAccessAI = canEdit && !isDocumentLocked;

  const handleCloseAIPanel = () => editorActions.setAIPanelOpen(false);

  // Initialize AI WebSocket connection on component mount
  useEffect(() => {
    let adapterInstance: AIAdapter | null = null;
    let mounted = true;

    const initializeAdapter = async () => {
      try {
        // Use currentUser from hook
        // TODO: Use real user ID when API is ready - for now using hash-based numeric ID
        const userIdString = currentUser?.id || "anonymous";
        const userId = hex2dec(hashString(userIdString));

        if (!mounted) return;

        adapterInstance = new AIAdapter(userId, chatId);
        await adapterInstance.connect();

        if (mounted) {
          setAdapter(adapterInstance);
        } else {
          adapterInstance.disconnect();
        }
      } catch (_error) {
        if (mounted) {
          aiChatActions.setIsTyping(false);
          aiChatActions.setIsStreaming(false);
        }
      }
    };

    initializeAdapter();

    return () => {
      mounted = false;
      if (adapterInstance) {
        try {
          adapterInstance.disconnect();
        } catch (_error) {
          // Silent fail
        } finally {
          setAdapter(null);
        }
      }
    };
  }, [chatId, currentUser?.id]);

  // Set up event listeners when adapter changes
  useEffect(() => {
    if (!adapter) return;

    const handleStreamDelta = ({ id, content }: any) => {
      const messageId = currentAssistantMessageId || id;
      if (messageId) {
        aiChatActions.updateMessage(messageId, {
          content: content,
          isThinking: false,
        });
      }
    };

    const handleMessage = ({ id, content, data }: any) => {
      const messageId = currentAssistantMessageId || id;
      if (messageId) {
        const finalContent = content?.endsWith("```")
          ? content.slice(0, -3)
          : content;

        aiChatActions.updateMessage(messageId, {
          content: finalContent,
          isThinking: false,
          sources: data?.first_doc?.sources
            ? transformSources(data.first_doc.sources)
            : undefined,
        });
      }

      // Reset streaming states
      aiChatActions.setIsTyping(false);
      aiChatActions.setIsStreaming(false);
      setCurrentAssistantMessageId(null);
    };

    adapter.addEventListener("onstreamdelta", handleStreamDelta);
    adapter.addEventListener("onmessage", handleMessage);

    return () => {
      adapter.removeEventListener("onstreamdelta", handleStreamDelta);
      adapter.removeEventListener("onmessage", handleMessage);
    };
  }, [adapter, currentAssistantMessageId]);

  const handleSubmit = useCallback(
    async (e: FormEventHandler<HTMLFormElement> | React.FormEvent) => {
      if ("preventDefault" in e) e.preventDefault();

      if (
        !adapter ||
        !API_CONFIG.FEATURES.AI_CHAT_ENABLED ||
        isStreaming ||
        isTyping
      ) {
        return;
      }

      const messageContent = inputValue.trim();
      if (!messageContent) return;

      // Get uploaded files to send with message
      const currentUploadedFiles = $uploadedFiles.get();
      const fileIds = currentUploadedFiles.map((f) => f.id).filter(Boolean);

      // Convert uploaded files to attachments for display
      const attachments = currentUploadedFiles.map((file) => ({
        name: file.name,
        size: file.size,
        type: file.type,
      }));

      // Create user message
      const userMessage: ChatMessage = {
        id: nanoid(),
        content: messageContent,
        role: "user",
        timestamp: new Date(),
        attachments: attachments.length > 0 ? attachments : undefined,
      };

      // Create assistant message placeholder
      const assistantMessageId = nanoid();
      const assistantMessage: ChatMessage = {
        id: assistantMessageId,
        content: "",
        role: "assistant",
        timestamp: new Date(),
        isThinking: true,
      };

      // Update state
      aiChatActions.addMessage(userMessage);
      aiChatActions.addMessage(assistantMessage);
      aiChatActions.setInputValue("");
      aiChatActions.setIsTyping(true);
      setCurrentAssistantMessageId(assistantMessageId);

      try {
        // Send message with file IDs if any files are uploaded
        await adapter.message({
          id: assistantMessageId,
          content: messageContent,
          fileIds: fileIds.length > 0 ? fileIds : undefined,
        });
        aiChatActions.setIsStreaming(true);

        // Clear uploaded files after sending
        if (fileIds.length > 0) {
          fileIds.forEach((fileId) => aiChatActions.removeUploadedFile(fileId));
        }
      } catch (_error) {
        // Reset states and show error
        aiChatActions.updateMessage(assistantMessageId, {
          content: "Sorry, I encountered an error. Please try again.",
          isThinking: false,
        });
        aiChatActions.setIsTyping(false);
        aiChatActions.setIsStreaming(false);
        setCurrentAssistantMessageId(null);
      }
    },
    [inputValue, isTyping, isStreaming, adapter],
  );

  const handleInsert = useCallback((content: string) => {
    const editor = editorInstance.get();
    if (editor) {
      // Convert markdown to HTML for proper formatting
      const html = content
        // Bold: **text** or __text__
        .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
        .replace(/__(.+?)__/g, "<strong>$1</strong>")
        // Italic: *text* or _text_
        .replace(/\*(.+?)\*/g, "<em>$1</em>")
        .replace(/_(.+?)_/g, "<em>$1</em>")
        // Code: `text`
        .replace(/`(.+?)`/g, "<code>$1</code>")
        // Line breaks
        .replace(/\n/g, "<br>");

      editor.chain().focus().insertContent(html).run();
    }
  }, []);

  const handleSuggestedQuestion = useCallback((question: string) => {
    aiChatActions.setInputValue(question);
    // Auto-focus textarea
    if (textareaRef.current) {
      setTimeout(() => {
        textareaRef.current?.focus();
      }, 0);
    }
  }, []);

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, []);

  useEffect(() => {
    if (isOpen && textareaRef.current) {
      setTimeout(() => {
        textareaRef.current?.focus();
      }, 100);
    }
  }, [isOpen]);

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 md:hidden"
          onClick={handleCloseAIPanel}
        />
      )}

      <div
        className={cn(
          "fixed top-0 h-full w-80 bg-background border-l border-border shadow-lg transition-all duration-300 ease-in-out z-50 flex flex-col",
          isOpen ? "right-0 translate-x-0" : "right-[-320px]",
        )}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full flex items-center justify-center">
              {/* <img
              src="/assets/ai-button-bg.png"
              className="flex-1 group-hover:scale-110"
              loading="lazy"
              alt="AI Assistant"
            /> */}
              <Sparkles className="h-4 w-4 text-foreground absolute" />
            </div>
            <div>
              <h3 className="text-sm font-semibold">Ask Lexa</h3>
              <p className="text-xs text-muted-foreground">Ready to help!</p>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="sm"
              onClick={handleCloseAIPanel}
              className="h-8 w-8 p-0"
              aria-label="Close AI Assistant"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Messages Area */}
        <div className="flex-1 overflow-hidden">
          <ScrollArea className="h-full">
            <div
              className="px-4 py-4 space-y-6"
              role="log"
              aria-live="polite"
              aria-label="Chat conversation"
            >
              {messages.length === 0 ? (
                <div className="h-full flex items-center justify-center">
                  <div className="text-center space-y-4 px-4 max-w-xs">
                    <div className="w-14 h-14 bg-primary text-white rounded-lg flex items-center justify-center mx-auto">
                      <Sparkles className="w-7 h-7" />
                    </div>
                    <div className="space-y-2">
                      <h4 className="font-semibold text-sm text-foreground">
                        Ask Lexa
                      </h4>
                      <p className="text-xs text-muted-foreground leading-relaxed">
                        Get help with writing, editing, and improving your
                        document
                      </p>
                    </div>
                    <div className="space-y-3 pt-2">
                      <p className="text-xs font-medium text-muted-foreground">
                        Try asking about:
                      </p>
                      <div className="space-y-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() =>
                            handleSuggestedQuestion(
                              "How can I improve the clarity and tone of this document?",
                            )
                          }
                          className="w-full justify-start text-left text-xs h-auto py-2 px-3"
                        >
                          Improve content
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() =>
                            handleSuggestedQuestion(
                              "Check my grammar and suggest any improvements to the tone",
                            )
                          }
                          className="w-full justify-start text-left text-xs h-auto py-2 px-3"
                        >
                          Grammar & tone
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() =>
                            handleSuggestedQuestion(
                              "How can I improve the structure and organization of this document?",
                            )
                          }
                          className="w-full justify-start text-left text-xs h-auto py-2 px-3"
                        >
                          Structure advice
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <>
                  {messages.map((message) => (
                    <div key={message.id} className="text-sm">
                      <MessageItem message={message} onInsert={handleInsert} />
                    </div>
                  ))}
                  <div ref={messagesEndRef} />
                </>
              )}
            </div>
          </ScrollArea>
        </div>

        <Separator />

        {/* Input Area */}
        <div className="px-4 py-4 bg-muted/10">
          {!canAccessAI ? (
            <div className="text-center py-4 px-4 text-muted-foreground space-y-2">
              <p className="text-xs font-medium text-foreground">
                {isDocumentLocked
                  ? "Document is locked"
                  : "Editor access required"}
              </p>
              <p className="text-xs">
                {isDocumentLocked
                  ? "You cannot use AI Chat while the document is locked."
                  : "You need editor permissions to use AI Chat."}
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-2">
              <div className="relative flex items-end gap-2">
                <Textarea
                  ref={textareaRef}
                  value={inputValue}
                  onChange={(e) => aiChatActions.setInputValue(e.target.value)}
                  placeholder="Ask about your document..."
                  disabled={isTyping || isStreaming}
                  className="min-h-[44px] max-h-32 resize-none flex-1 text-sm focus:ring-2 focus:ring-primary/20 border-border/50 glass-button-primitive"
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      handleSubmit(e as any);
                    }
                  }}
                  aria-label="Type your message to AI Assistant"
                />
                <Button
                  type="submit"
                  size="icon"
                  disabled={!inputValue.trim() || isTyping || isStreaming}
                  className="h-10 w-10 flex-shrink-0"
                  aria-label="Send message"
                >
                  <Send className="h-6 w-6" />
                </Button>
              </div>
              <p className="text-xs text-muted-foreground text-center">
                Press Enter to send, Shift+Enter for new line
              </p>
            </form>
          )}
        </div>
      </div>
    </>
  );
}
