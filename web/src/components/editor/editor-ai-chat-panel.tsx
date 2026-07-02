"use client";
import { useStore } from "@nanostores/react";
import {
  editorActions,
  editorInstance,
  editorUIState,
} from "@repo/shadcn-ui/state/editor";
import {
  Conversation,
  ConversationContent,
  ConversationEmptyState,
} from "@/components/ai-elements/conversation";
import {
  Message,
  MessageContent,
  MessageResponse,
} from "@/components/ai-elements/message";
import {
  PromptInput,
  PromptInputSubmit,
  PromptInputTextarea,
  PromptInputProvider,
} from "@/components/ai-elements/prompt-input";
import { Sparkles, X } from "lucide-react";
import { computed } from "nanostores";
import { type FormEventHandler, useCallback, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import { API_CONFIG } from "@/lib/api-config";
import { cn } from "@/lib/utils";
import { $inputValue, $isStreaming, $isTyping, aiChatActions } from "@/state/ai-chat";

interface EditorAIChatPanelProps {
  chatId?: string | number;
  /** Whether the current user can edit the document */
  canEdit?: boolean;
  /** Whether the document is locked */
  isDocumentLocked?: boolean;
}

export function EditorAIChatPanel({
  canEdit = false,
  isDocumentLocked = false,
}: EditorAIChatPanelProps) {
  const isOpen = useStore(
    computed(editorUIState, (state) => state.isAIPanelOpen),
  );
  const inputValue = useStore($inputValue);
  const isTyping = useStore($isTyping);
  const isStreaming = useStore($isStreaming);
  const { messages, sendMessage: aiSdkSend } = useChat({
    transport: new DefaultChatTransport({ api: "/api/chat" }),
  });
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // User can only access AI chat if they have edit permissions and document is not locked
  const canAccessAI = canEdit && !isDocumentLocked;

  const handleCloseAIPanel = () => editorActions.setAIPanelOpen(false);

  const handleSubmit = useCallback(
    async (e?: FormEventHandler<HTMLFormElement> | React.FormEvent) => {
      if (e && "preventDefault" in e) e.preventDefault();

      if (!API_CONFIG.FEATURES.AI_CHAT_ENABLED || isStreaming || isTyping) return;

      const messageContent = inputValue.trim();
      if (!messageContent) return;

      aiChatActions.setInputValue("");
      aiSdkSend({ text: messageContent });
    },
    [inputValue, isTyping, isStreaming, aiSdkSend],
  );

  const handleInsert = useCallback((content: string) => {
    const editor = editorInstance.get();
    if (editor) {
      const html = content
        .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
        .replace(/__(.+?)__/g, "<strong>$1</strong>")
        .replace(/\*(.+?)\*/g, "<em>$1</em>")
        .replace(/_(.+?)_/g, "<em>$1</em>")
        .replace(/`(.+?)`/g, "<code>$1</code>")
        .replace(/\n/g, "<br>");

      editor.chain().focus().insertContent(html).run();
    }
  }, []);

  const handleSuggestedQuestion = useCallback((question: string) => {
    aiChatActions.setInputValue(question);
    // Focus the PromptInput textarea after setting the input value
    setTimeout(() => {
      const textarea = document.querySelector(
        "[data-prompt-textarea]",
      ) as HTMLTextAreaElement | null;
      textarea?.focus();
    }, 0);
  }, []);

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  useEffect(() => {
    if (isOpen) {
      // Focus PromptInput textarea when panel opens
      setTimeout(() => {
        const textarea = document.querySelector(
          "[data-prompt-textarea]",
        ) as HTMLTextAreaElement | null;
        textarea?.focus();
      }, 100);
    }
  }, [isOpen]);

  const suggestedQuestions = [
    "How can I improve the clarity and tone of this document?",
    "Check my grammar and suggest any improvements to the tone",
    "How can I improve the structure and organization of this document?",
  ];

  return (
    <PromptInputProvider>
      <>
        {/* Mobile Backdrop */}
        {isOpen && (
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 md:hidden"
            onClick={handleCloseAIPanel}
          />
        )}

        <div
          className={cn(
            "glass-button-primitive fixed top-0 h-full w-80 bg-background/80 border-l border-border shadow-lg transition-all duration-300 ease-in-out z-50 flex flex-col",
            isOpen ? "right-0 translate-x-0" : "right-[-320px]",
          )}
        >
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full flex items-center justify-center">
                <Sparkles className="h-4 w-4 text-foreground absolute" />
              </div>
              <div>
                <h3 className="text-sm font-semibold">Ask Loom Legal</h3>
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
            <Conversation className="h-full">
              <ConversationContent>
                {messages.length === 0 ? (
                  <ConversationEmptyState>
                    <div className="text-center space-y-4 px-4 max-w-xs">
                      <div className="w-14 h-14 bg-primary text-white rounded-lg flex items-center justify-center mx-auto">
                        <Sparkles className="w-7 h-7" />
                      </div>
                      <div className="space-y-2">
                        <h4 className="font-semibold text-sm text-foreground">
                          Ask Loom Legal
                        </h4>
                        <p className="text-xs text-muted-foreground leading-relaxed">
                          Get help with writing, editing, and improving your document
                        </p>
                      </div>
                      <div className="space-y-3 pt-2">
                        <p className="text-xs font-medium text-muted-foreground">
                          Try asking about:
                        </p>
                        <div className="space-y-2">
                          {suggestedQuestions.map((q, i) => (
                            <Button
                              key={i}
                              variant="outline"
                              size="sm"
                              onClick={() => handleSuggestedQuestion(q)}
                              className="w-full justify-start text-left text-xs h-auto py-2 px-3"
                            >
                              {q}
                            </Button>
                          ))}
                        </div>
                      </div>
                    </div>
                  </ConversationEmptyState>
                ) : (
                  messages.map((message, messageIndex) =>
                    message.parts.map((part, partIndex) => {
                      if (part.type !== "text") return null;
                      return (
                        <Message
                          key={`${message.id}-${partIndex}`}
                          from={message.role}
                        >
                          <MessageContent>
                            <MessageResponse>{part.text}</MessageResponse>
                          </MessageContent>
                        </Message>
                      );
                    }),
                  )
                )}
                <div ref={messagesEndRef} />
              </ConversationContent>
            </Conversation>
          </div>

          <Separator />

          {/* Input Area */}
          <div className="px-4 py-4 bg-muted/10 backdrop-blur-sm">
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
              <div className="space-y-2">
                <PromptInput onSubmit={handleSubmit}>
                  <PromptInputTextarea
                    value={inputValue}
                    onChange={(e) => aiChatActions.setInputValue(e.target.value)}
                    placeholder="Ask about your document..."
                    disabled={isTyping || isStreaming}
                    data-prompt-textarea
                    className="min-h-[44px] max-h-32 resize-none flex-1 text-sm focus:ring-2 focus:ring-primary/20 border-border/50 bg-background/50 rounded-lg px-3 py-2"
                  />
                  <PromptInputSubmit
                    disabled={!inputValue.trim() || isTyping || isStreaming}
                    aria-label="Send message"
                  >
                    <Sparkles className="h-6 w-6" />
                  </PromptInputSubmit>
                </PromptInput>
                <p className="text-xs text-muted-foreground text-center">
                  Press Enter to send, Shift+Enter for new line
                </p>
              </div>
            )}
          </div>
        </div>
      </>
    </PromptInputProvider>
  );
}
