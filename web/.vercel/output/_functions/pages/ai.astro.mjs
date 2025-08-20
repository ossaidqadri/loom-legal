import { e as createComponent, f as createAstro, h as addAttribute, k as renderComponent, l as renderHead, n as renderSlot, r as renderTemplate, o as renderScript } from '../chunks/astro/server_IaJ2Mtfa.mjs';
import 'kleur/colors';
/* empty css                              */
import { $ as $$ClientRouter, a as $$Re, S as ScrollArea, D as DropdownMenu, b as DropdownMenuTrigger, c as DropdownMenuContent, d as DropdownMenuItem, A as Avatar, e as AvatarImage, f as AvatarFallback } from '../chunks/avatar_BuXd52Nt.mjs';
/* empty css                              */
import { jsxs, jsx, Fragment } from 'react/jsx-runtime';
import { useState, useCallback, useRef, useEffect } from 'react';
import { B as Button, c as cn } from '../chunks/button_BsnSGHYh.mjs';
import { PlusIcon, MessageCircleIcon, MoreHorizontalIcon, EditIcon, TrashIcon, ArrowDownIcon, SendIcon, Loader2Icon, SquareIcon, XIcon } from 'lucide-react';
import { StickToBottom, useStickToBottomContext } from 'use-stick-to-bottom';
import { S as Select, a as SelectTrigger, b as SelectValue, c as SelectContent, d as SelectItem } from '../chunks/select_DyUi-VOl.mjs';
import { T as Textarea } from '../chunks/textarea_BsPy-YRB.mjs';
import { IconScale } from '@tabler/icons-react';
export { renderers } from '../renderers.mjs';

const $$Astro = createAstro();
const $$AIChatLayout = createComponent(($$result, $$props, $$slots) => {
  const Astro2 = $$result.createAstro($$Astro, $$props, $$slots);
  Astro2.self = $$AIChatLayout;
  const { title } = Astro2.props;
  return renderTemplate`<html lang="en" data-astro-cid-kqkgwn2m> <head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1"><link rel="icon" type="image/svg+xml" href="/favicon.svg"><meta name="generator"${addAttribute(Astro2.generator, "content")}><title>${title ?? "Lexa AI - Chat"}</title>${renderComponent($$result, "ClientRouter", $$ClientRouter, { "data-astro-cid-kqkgwn2m": true })}${renderComponent($$result, "RE", $$Re, { "data-astro-cid-kqkgwn2m": true })}${renderHead()}</head> <body data-astro-cid-kqkgwn2m> <div class="flex h-screen bg-background" data-astro-cid-kqkgwn2m> ${renderSlot($$result, $$slots["default"])} </div> </body></html>`;
}, "D:/work/lexa-history-reset/web/src/layouts/AIChatLayout.astro", void 0);

const AIChatSidebar = ({ onNewChat, onSelectChat, currentChatId }) => {
  const [chats, setChats] = useState([
    {
      id: "1",
      title: "Legal Case Analysis",
      timestamp: /* @__PURE__ */ new Date(),
      preview: "I need help analyzing a contract dispute case..."
    },
    {
      id: "2",
      title: "Contract Review Help",
      timestamp: new Date(Date.now() - 864e5),
      // 1 day ago
      preview: "Can you help me review this employment contract?"
    },
    {
      id: "3",
      title: "Statute Research",
      timestamp: new Date(Date.now() - 1728e5),
      // 2 days ago
      preview: "What are the latest updates on data protection laws?"
    },
    {
      id: "4",
      title: "Document Drafting",
      timestamp: new Date(Date.now() - 2592e5),
      // 3 days ago
      preview: "Help me draft a non-disclosure agreement..."
    },
    {
      id: "5",
      title: "Property Law Query",
      timestamp: new Date(Date.now() - 3456e5),
      // 4 days ago
      preview: "Questions about property transfer regulations"
    },
    {
      id: "6",
      title: "Corporate Compliance",
      timestamp: new Date(Date.now() - 432e6),
      // 5 days ago
      preview: "Need guidance on corporate governance compliance"
    }
  ]);
  const handleDeleteChat = (chatId, e) => {
    e.stopPropagation();
    setChats((prev) => prev.filter((chat) => chat.id !== chatId));
  };
  const handleRenameChat = (chatId, e) => {
    e.stopPropagation();
    const newTitle = prompt("Enter new chat title:");
    if (newTitle && newTitle.trim()) {
      setChats((prev) => prev.map(
        (chat) => chat.id === chatId ? { ...chat, title: newTitle.trim() } : chat
      ));
    }
  };
  return /* @__PURE__ */ jsxs("div", { className: "flex h-full w-80 flex-col border-r bg-neutral-200", children: [
    /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between border-b p-4", children: [
      /* @__PURE__ */ jsx("div", { className: "flex items-center gap-2", children: /* @__PURE__ */ jsx("h2", { className: "text-lg font-semibold", children: "Lexa" }) }),
      /* @__PURE__ */ jsx(
        Button,
        {
          onClick: onNewChat,
          size: "sm",
          variant: "ghost",
          className: "h-8 w-8 p-0",
          children: /* @__PURE__ */ jsx(PlusIcon, { className: "h-4 w-4" })
        }
      )
    ] }),
    /* @__PURE__ */ jsx("div", { className: "p-2 border-b", children: /* @__PURE__ */ jsxs(
      Button,
      {
        onClick: onNewChat,
        variant: "ghost",
        className: "w-full justify-start font-normal",
        children: [
          /* @__PURE__ */ jsx(PlusIcon, { className: "mr-2 h-4 w-4" }),
          "New chat"
        ]
      }
    ) }),
    /* @__PURE__ */ jsx("div", { className: "px-3 py-2 border-b", children: /* @__PURE__ */ jsx("div", { className: "space-y-1", children: /* @__PURE__ */ jsxs(Button, { variant: "ghost", className: "w-full justify-start font-normal text-sm", children: [
      /* @__PURE__ */ jsx(MessageCircleIcon, { className: "mr-2 h-4 w-4" }),
      "Chats"
    ] }) }) }),
    /* @__PURE__ */ jsx("div", { className: "px-3 py-2 text-xs font-medium text-muted-foreground uppercase tracking-wider", children: "Recents" }),
    /* @__PURE__ */ jsx(ScrollArea, { className: "flex-1", children: /* @__PURE__ */ jsx("div", { className: "px-2 space-y-1", children: chats.map((chat) => /* @__PURE__ */ jsxs(
      "div",
      {
        onClick: () => onSelectChat(chat.id),
        className: `group relative flex cursor-pointer items-center rounded-md px-2 py-2 text-sm hover:bg-accent transition-colors ${currentChatId === chat.id ? "bg-accent" : ""}`,
        children: [
          /* @__PURE__ */ jsx("div", { className: "flex-1 min-w-0 truncate", children: chat.title }),
          /* @__PURE__ */ jsxs(DropdownMenu, { children: [
            /* @__PURE__ */ jsx(DropdownMenuTrigger, { asChild: true, children: /* @__PURE__ */ jsx(
              Button,
              {
                variant: "ghost",
                size: "sm",
                className: "h-6 w-6 p-0 opacity-0 group-hover:opacity-100 transition-opacity",
                children: /* @__PURE__ */ jsx(MoreHorizontalIcon, { className: "h-3 w-3" })
              }
            ) }),
            /* @__PURE__ */ jsxs(DropdownMenuContent, { align: "end", children: [
              /* @__PURE__ */ jsxs(DropdownMenuItem, { onClick: (e) => handleRenameChat(chat.id, e), children: [
                /* @__PURE__ */ jsx(EditIcon, { className: "h-4 w-4 mr-2" }),
                "Rename"
              ] }),
              /* @__PURE__ */ jsxs(
                DropdownMenuItem,
                {
                  onClick: (e) => handleDeleteChat(chat.id, e),
                  className: "text-destructive",
                  children: [
                    /* @__PURE__ */ jsx(TrashIcon, { className: "h-4 w-4 mr-2" }),
                    "Delete"
                  ]
                }
              )
            ] })
          ] })
        ]
      },
      chat.id
    )) }) }),
    /* @__PURE__ */ jsx("div", { className: "border-t p-4", children: /* @__PURE__ */ jsx("div", { className: "flex items-center", children: /* @__PURE__ */ jsx("span", { className: "text-sm text-muted-foreground", children: "Lexa Legal" }) }) })
  ] });
};

const AIConversation = ({
  className,
  ...props
}) => /* @__PURE__ */ jsx(
  StickToBottom,
  {
    className: cn("relative flex-1 overflow-y-auto", className),
    initial: "smooth",
    resize: "smooth",
    role: "log",
    ...props
  }
);
const AIConversationContent = ({
  className,
  ...props
}) => /* @__PURE__ */ jsx(StickToBottom.Content, { className: cn("p-4", className), ...props });
const AIConversationScrollButton = () => {
  const { isAtBottom, scrollToBottom } = useStickToBottomContext();
  const handleScrollToBottom = useCallback(() => {
    scrollToBottom();
  }, [scrollToBottom]);
  return !isAtBottom && /* @__PURE__ */ jsx(
    Button,
    {
      className: "absolute bottom-4 left-[50%] translate-x-[-50%] rounded-full",
      onClick: handleScrollToBottom,
      size: "icon",
      type: "button",
      variant: "outline",
      children: /* @__PURE__ */ jsx(ArrowDownIcon, { className: "size-4" })
    }
  );
};

const AIMessage = ({ className, from, ...props }) => /* @__PURE__ */ jsx(
  "div",
  {
    className: cn(
      "group flex items-end gap-2 py-4",
      from === "user" ? "is-user justify-end" : "is-assistant flex-row-reverse justify-end w-full",
      className
    ),
    ...props
  }
);
const AIMessageContent = ({
  children,
  className,
  ...props
}) => /* @__PURE__ */ jsx(
  "div",
  {
    className: cn(
      "flex flex-col gap-2 rounded-lg px-4 py-3 text-sm max-w-[80%]",
      "bg-muted text-foreground",
      "group-[.is-user]:bg-primary group-[.is-user]:text-primary-foreground",
      "group-[.is-user]:max-w-fit group-[.is-user]:min-w-0",
      className
    ),
    ...props,
    children: /* @__PURE__ */ jsx("div", { className: "is-user:dark", children })
  }
);
const AIMessageAvatar = ({
  src,
  name,
  className,
  ...props
}) => /* @__PURE__ */ jsxs(Avatar, { className: cn("size-8", className), ...props, children: [
  /* @__PURE__ */ jsx(AvatarImage, { alt: "", className: "mt-0 mb-0", src }),
  /* @__PURE__ */ jsx(AvatarFallback, { children: name?.slice(0, 2) || "ME" })
] });

const useAutoResizeTextarea = ({
  minHeight,
  maxHeight
}) => {
  const textareaRef = useRef(null);
  const adjustHeight = useCallback(
    (reset) => {
      const textarea = textareaRef.current;
      if (!textarea) {
        return;
      }
      if (reset) {
        textarea.style.height = `${minHeight}px`;
        return;
      }
      textarea.style.height = `${minHeight}px`;
      const newHeight = Math.max(
        minHeight,
        Math.min(textarea.scrollHeight, maxHeight ?? Number.POSITIVE_INFINITY)
      );
      textarea.style.height = `${newHeight}px`;
    },
    [minHeight, maxHeight]
  );
  useEffect(() => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = `${minHeight}px`;
    }
  }, [minHeight]);
  useEffect(() => {
    const handleResize = () => adjustHeight();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [adjustHeight]);
  return { textareaRef, adjustHeight };
};
const AIInput = ({ className, ...props }) => /* @__PURE__ */ jsx(
  "form",
  {
    className: cn(
      "w-full divide-y overflow-hidden rounded-xl border bg-background shadow-sm",
      className
    ),
    ...props
  }
);
const AIInputTextarea = ({
  onChange,
  className,
  placeholder = "What would you like to know?",
  minHeight = 48,
  maxHeight = 164,
  ...props
}) => {
  const { textareaRef, adjustHeight } = useAutoResizeTextarea({
    minHeight,
    maxHeight
  });
  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      const form = e.currentTarget.form;
      if (form) {
        form.requestSubmit();
      }
    }
  };
  return /* @__PURE__ */ jsx(
    Textarea,
    {
      className: cn(
        "w-full resize-none rounded-none border-none p-3 shadow-none outline-none ring-0",
        "bg-transparent dark:bg-transparent",
        "focus-visible:ring-0",
        className
      ),
      name: "message",
      onChange: (e) => {
        adjustHeight();
        onChange?.(e);
      },
      onKeyDown: handleKeyDown,
      placeholder,
      ref: textareaRef,
      ...props
    }
  );
};
const AIInputToolbar = ({
  className,
  ...props
}) => /* @__PURE__ */ jsx(
  "div",
  {
    className: cn("flex items-center justify-between p-1", className),
    ...props
  }
);
const AIInputTools = ({ className, ...props }) => /* @__PURE__ */ jsx(
  "div",
  {
    className: cn(
      "flex items-center gap-1",
      "[&_button:first-child]:rounded-bl-xl",
      className
    ),
    ...props
  }
);
const AIInputSubmit = ({
  className,
  variant = "default",
  size = "icon",
  status,
  children,
  ...props
}) => {
  let Icon = /* @__PURE__ */ jsx(SendIcon, {});
  if (status === "submitted") {
    Icon = /* @__PURE__ */ jsx(Loader2Icon, { className: "animate-spin" });
  } else if (status === "streaming") {
    Icon = /* @__PURE__ */ jsx(SquareIcon, {});
  } else if (status === "error") {
    Icon = /* @__PURE__ */ jsx(XIcon, {});
  }
  return /* @__PURE__ */ jsx(
    Button,
    {
      className: cn("gap-1.5 rounded-lg rounded-br-xl", className),
      size,
      type: "submit",
      variant,
      ...props,
      children: children ?? Icon
    }
  );
};
const AIInputModelSelect = (props) => /* @__PURE__ */ jsx(Select, { ...props });
const AIInputModelSelectTrigger = ({
  className,
  ...props
}) => /* @__PURE__ */ jsx(
  SelectTrigger,
  {
    className: cn(
      "border-none bg-transparent font-medium text-muted-foreground shadow-none transition-colors",
      'hover:bg-accent hover:text-foreground [&[aria-expanded="true"]]:bg-accent [&[aria-expanded="true"]]:text-foreground',
      className
    ),
    ...props
  }
);
const AIInputModelSelectContent = ({
  className,
  ...props
}) => /* @__PURE__ */ jsx(SelectContent, { className: cn(className), ...props });
const AIInputModelSelectItem = ({
  className,
  ...props
}) => /* @__PURE__ */ jsx(SelectItem, { className: cn(className), ...props });
const AIInputModelSelectValue = ({
  className,
  ...props
}) => /* @__PURE__ */ jsx(SelectValue, { className: cn(className), ...props });

const AIChatInterface = ({ initialMessages = [], chatTitle }) => {
  const [messages, setMessages] = useState(initialMessages);
  const [inputValue, setInputValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [selectedModel, setSelectedModel] = useState("gpt-4");
  const [showWelcome, setShowWelcome] = useState(initialMessages.length === 0);
  const inputRef = useRef(null);
  const handleSubmit = useCallback(async (e) => {
    e.preventDefault();
    if (!inputValue.trim() || isLoading) return;
    const userMessage = {
      id: Date.now().toString(),
      content: inputValue.trim(),
      from: "user",
      timestamp: /* @__PURE__ */ new Date()
    };
    setMessages((prev) => [...prev, userMessage]);
    setInputValue("");
    setIsLoading(true);
    setShowWelcome(false);
    setTimeout(() => {
      const aiMessage = {
        id: (Date.now() + 1).toString(),
        content: `I received your message: "${userMessage.content}". This is a simulated response. In a real implementation, this would connect to an AI service like OpenAI, Anthropic, or similar.`,
        from: "assistant",
        timestamp: /* @__PURE__ */ new Date()
      };
      setMessages((prev) => [...prev, aiMessage]);
      setIsLoading(false);
    }, 1e3 + Math.random() * 2e3);
  }, [inputValue, isLoading]);
  const handleSuggestionClick = useCallback((suggestion) => {
    setInputValue(suggestion);
    setShowWelcome(false);
    const userMessage = {
      id: Date.now().toString(),
      content: suggestion,
      from: "user",
      timestamp: /* @__PURE__ */ new Date()
    };
    setMessages([userMessage]);
    setIsLoading(true);
    setTimeout(() => {
      const aiMessage = {
        id: (Date.now() + 1).toString(),
        content: `I received your message: "${suggestion}". This is a simulated response. In a real implementation, this would connect to an AI service like OpenAI, Anthropic, or similar.`,
        from: "assistant",
        timestamp: /* @__PURE__ */ new Date()
      };
      setMessages((prev) => [...prev, aiMessage]);
      setIsLoading(false);
    }, 1e3 + Math.random() * 2e3);
  }, []);
  const handleInputChange = useCallback((e) => {
    setInputValue(e.target.value);
  }, []);
  const getStatus = () => {
    if (isLoading) return "streaming";
    return "ready";
  };
  const suggestionButtons = [
    "Legal Case Analysis",
    "Contract Review",
    "Statute Research",
    "Document Drafting"
  ];
  useEffect(() => {
    inputRef.current?.focus();
  }, []);
  const WelcomeScreen = () => /* @__PURE__ */ jsx("div", { className: "flex h-full items-center justify-center", children: /* @__PURE__ */ jsxs("div", { className: "mx-auto max-w-3xl text-center", children: [
    /* @__PURE__ */ jsx("div", { className: "mb-8", children: /* @__PURE__ */ jsxs("div", { className: "mb-4 flex items-center justify-center gap-3", children: [
      /* @__PURE__ */ jsx(IconScale, { className: "h-8 w-8 text-orange-500" }),
      /* @__PURE__ */ jsx("h1", { className: "text-4xl font-normal text-foreground", children: "How can I help you today, User?" })
    ] }) }),
    /* @__PURE__ */ jsx("div", { className: "mb-8", children: /* @__PURE__ */ jsx("div", { className: "flex flex-wrap justify-center gap-3", children: suggestionButtons.map((suggestion, index) => /* @__PURE__ */ jsx(
      "button",
      {
        onClick: () => handleSuggestionClick(suggestion),
        className: "rounded-full border border-border bg-background px-4 py-2 text-sm text-muted-foreground transition-colors hover:bg-accent hover:text-foreground",
        children: suggestion
      },
      index
    )) }) })
  ] }) });
  return /* @__PURE__ */ jsxs("div", { className: "flex h-full flex-col", children: [
    showWelcome ? /* @__PURE__ */ jsx(WelcomeScreen, {}) : /* @__PURE__ */ jsxs(AIConversation, { className: "flex-1 min-h-0", children: [
      /* @__PURE__ */ jsx(AIConversationContent, { className: "py-8 px-4", children: /* @__PURE__ */ jsxs("div", { className: "mx-auto max-w-3xl space-y-8", children: [
        messages.map((message) => /* @__PURE__ */ jsxs(AIMessage, { from: message.from, className: "gap-3", children: [
          /* @__PURE__ */ jsx(
            AIMessageAvatar,
            {
              src: message.from === "user" ? "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=32&h=32&fit=crop&crop=face" : "https://images.unsplash.com/photo-1581833971358-2c8b550f87b3?w=32&h=32&fit=crop&crop=face",
              name: message.from === "user" ? "User" : "Lexa",
              className: "size-8 mt-1"
            }
          ),
          /* @__PURE__ */ jsx(AIMessageContent, { className: "flex-1", children: /* @__PURE__ */ jsx("div", { className: "text-sm leading-relaxed", children: message.content }) })
        ] }, message.id)),
        isLoading && /* @__PURE__ */ jsxs(AIMessage, { from: "assistant", className: "gap-3", children: [
          /* @__PURE__ */ jsx(
            AIMessageAvatar,
            {
              src: "https://images.unsplash.com/photo-1581833971358-2c8b550f87b3?w=32&h=32&fit=crop&crop=face",
              name: "Lexa",
              className: "size-8 mt-1"
            }
          ),
          /* @__PURE__ */ jsx(AIMessageContent, { className: "flex-1", children: /* @__PURE__ */ jsx("div", { className: "flex items-center space-x-2 text-sm", children: /* @__PURE__ */ jsx("div", { className: "flex items-center justify-center", children: /* @__PURE__ */ jsx("div", { className: "h-4 w-4 animate-spin rounded-full border-2 border-orange-500 border-t-transparent" }) }) }) })
        ] })
      ] }) }),
      /* @__PURE__ */ jsx(AIConversationScrollButton, {})
    ] }),
    /* @__PURE__ */ jsx("div", { className: "border-t bg-background px-4 py-4 pb-8 flex-shrink-0", children: /* @__PURE__ */ jsx("div", { className: "mx-auto max-w-3xl", children: /* @__PURE__ */ jsxs(AIInput, { onSubmit: handleSubmit, children: [
      /* @__PURE__ */ jsx(
        AIInputTextarea,
        {
          ref: inputRef,
          value: inputValue,
          onChange: handleInputChange,
          placeholder: "Reply to Lexa...",
          disabled: isLoading,
          className: "min-h-[48px] resize-none border-0 px-4 py-3 text-sm shadow-none outline-none ring-0 focus-visible:ring-0"
        }
      ),
      /* @__PURE__ */ jsxs(AIInputToolbar, { className: "px-3 py-2", children: [
        /* @__PURE__ */ jsx(AIInputTools, { children: /* @__PURE__ */ jsxs(
          AIInputModelSelect,
          {
            value: selectedModel,
            onValueChange: (value) => {
              setSelectedModel(value);
              const toast = document.createElement("div");
              toast.textContent = `Switched to ${value}`;
              toast.className = "fixed top-4 right-4 bg-primary text-primary-foreground px-3 py-2 rounded-md text-sm z-50";
              document.body.appendChild(toast);
              setTimeout(() => document.body.removeChild(toast), 2e3);
            },
            children: [
              /* @__PURE__ */ jsx(AIInputModelSelectTrigger, { className: "h-7 w-auto border-0 bg-transparent px-2 text-xs text-muted-foreground shadow-none", children: /* @__PURE__ */ jsx(AIInputModelSelectValue, {}) }),
              /* @__PURE__ */ jsxs(AIInputModelSelectContent, { children: [
                /* @__PURE__ */ jsx(AIInputModelSelectItem, { value: "gpt-4", children: "GPT-4" }),
                /* @__PURE__ */ jsx(AIInputModelSelectItem, { value: "gpt-3.5-turbo", children: "GPT-3.5 Turbo" }),
                /* @__PURE__ */ jsx(AIInputModelSelectItem, { value: "claude-3", children: "Claude 3" }),
                /* @__PURE__ */ jsx(AIInputModelSelectItem, { value: "gemini-pro", children: "Gemini Pro" })
              ] })
            ]
          }
        ) }),
        /* @__PURE__ */ jsx(
          AIInputSubmit,
          {
            status: getStatus(),
            disabled: !inputValue.trim() || isLoading,
            className: "h-7 w-7"
          }
        )
      ] })
    ] }) }) })
  ] });
};

const mockChatData = {
  "1": {
    id: "1",
    title: "Legal Case Analysis",
    messages: [
      {
        id: "m1",
        content: "I need help analyzing a contract dispute case. The plaintiff claims breach of contract but the defendant argues the terms were ambiguous.",
        from: "user",
        timestamp: new Date(Date.now() - 36e5)
      },
      {
        id: "m2",
        content: "I can help you analyze this contract dispute. To provide the most accurate analysis, I'll need to examine several key elements:\n\n1. **Contract Terms**: Are the disputed terms clearly defined or do they contain ambiguous language?\n2. **Performance History**: Did either party partially perform their obligations?\n3. **Communication Records**: Any correspondence showing the parties' understanding of the terms?\n4. **Industry Standards**: What are the common practices in this field?\n\nCould you share more details about the specific terms in dispute?",
        from: "assistant",
        timestamp: new Date(Date.now() - 354e4)
      }
    ]
  },
  "2": {
    id: "2",
    title: "Contract Review Help",
    messages: [
      {
        id: "m3",
        content: "Can you help me review this employment contract? I'm particularly concerned about the non-compete clause and termination provisions.",
        from: "user",
        timestamp: new Date(Date.now() - 864e5)
      },
      {
        id: "m4",
        content: "I'd be happy to help review your employment contract. Non-compete clauses and termination provisions are indeed critical areas to examine carefully.\n\n**Non-Compete Clause Review:**\n- Geographic scope (should be reasonable)\n- Duration (typically 6-24 months)\n- Industry/role restrictions\n- Consideration provided\n\n**Termination Provisions:**\n- Notice requirements\n- Severance terms\n- Cause vs. no-cause termination\n- Benefits continuation\n\nCould you share the specific language of these clauses? I can then provide more targeted guidance on their enforceability and fairness.",
        from: "assistant",
        timestamp: new Date(Date.now() - 8634e4)
      }
    ]
  },
  "3": {
    id: "3",
    title: "Statute Research",
    messages: [
      {
        id: "m5",
        content: "What are the latest updates on data protection laws? I need to ensure our company's privacy policy is compliant.",
        from: "user",
        timestamp: new Date(Date.now() - 1728e5)
      },
      {
        id: "m6",
        content: "Data protection laws have seen significant updates recently. Here are the key areas to focus on:\n\n**Recent Developments:**\n- Enhanced consent requirements\n- Stricter breach notification timelines\n- Expanded individual rights (data portability, erasure)\n- Increased penalties for non-compliance\n\n**Compliance Checklist:**\n✓ Privacy policy transparency\n✓ Consent mechanisms\n✓ Data retention policies\n✓ Third-party vendor agreements\n✓ Employee training programs\n\nWhich jurisdiction are you primarily concerned with? I can provide more specific guidance based on local regulations.",
        from: "assistant",
        timestamp: new Date(Date.now() - 17274e4)
      }
    ]
  },
  "4": {
    id: "4",
    title: "Document Drafting",
    messages: [
      {
        id: "m7",
        content: "Help me draft a non-disclosure agreement for my startup. We're about to enter discussions with potential investors.",
        from: "user",
        timestamp: new Date(Date.now() - 2592e5)
      },
      {
        id: "m8",
        content: "I'll help you draft a comprehensive NDA for investor discussions. Here's a structured approach:\n\n**Key Components to Include:**\n\n1. **Definition of Confidential Information**\n   - Business plans and financial projections\n   - Technical specifications and trade secrets\n   - Customer/supplier information\n   - Investment terms and valuations\n\n2. **Obligations of Receiving Party**\n   - Non-disclosure and non-use provisions\n   - Return/destruction of materials\n   - Limited permitted disclosures\n\n3. **Term and Termination**\n   - Duration (typically 3-5 years for investor NDAs)\n   - Survival of obligations\n\n4. **Remedies**\n   - Injunctive relief provisions\n   - Monetary damages\n\nWould you like me to draft specific clauses, or do you have particular concerns about the investor relationship?",
        from: "assistant",
        timestamp: new Date(Date.now() - 25914e4)
      }
    ]
  },
  "5": {
    id: "5",
    title: "Property Law Query",
    messages: [
      {
        id: "m9",
        content: "Questions about property transfer regulations. I'm buying a commercial property and want to understand the due diligence process.",
        from: "user",
        timestamp: new Date(Date.now() - 3456e5)
      },
      {
        id: "m10",
        content: "Commercial property acquisitions require thorough due diligence. Here's a comprehensive checklist:\n\n**Title & Legal Review:**\n✓ Title search and insurance\n✓ Survey and boundary verification\n✓ Zoning compliance and permitted uses\n✓ Environmental assessments (Phase I/II)\n\n**Financial Analysis:**\n✓ Operating statements (3+ years)\n✓ Rent rolls and lease abstracts\n✓ Tax assessments and payments\n✓ Utility and maintenance costs\n\n**Physical Inspection:**\n✓ Structural and mechanical systems\n✓ Code compliance issues\n✓ Deferred maintenance items\n✓ Capital improvement needs\n\n**Legal Documentation:**\n✓ Existing leases and tenant rights\n✓ Service contracts and warranties\n✓ Permits and licenses\n\nWhat type of commercial property are you acquiring? I can provide more specific guidance based on the property type.",
        from: "assistant",
        timestamp: new Date(Date.now() - 34554e4)
      }
    ]
  },
  "6": {
    id: "6",
    title: "Corporate Compliance",
    messages: [
      {
        id: "m11",
        content: "Need guidance on corporate governance compliance for our growing company. We're preparing for Series A funding.",
        from: "user",
        timestamp: new Date(Date.now() - 432e6)
      },
      {
        id: "m12",
        content: "Preparing for Series A requires establishing strong governance foundations. Here's what investors typically look for:\n\n**Board Composition & Structure:**\n- Independent directors (typically 1-2 for Series A)\n- Audit and compensation committees\n- Regular board meetings with proper documentation\n- Conflict of interest policies\n\n**Compliance Framework:**\n- Articles and bylaws review/updates\n- Stock incentive plans and equity documentation\n- Employee handbook and policies\n- IP assignment agreements\n- Regulatory compliance (industry-specific)\n\n**Financial Controls:**\n- Accounting systems and procedures\n- Financial reporting standards\n- Internal controls and segregation of duties\n- Annual audits or reviews\n\n**Legal Documentation:**\n- Corporate resolutions and minutes\n- Material contracts review\n- Employment agreements standardization\n- Privacy policy and terms of service\n\nWhat industry are you in? Some sectors have specific compliance requirements that should be prioritized.",
        from: "assistant",
        timestamp: new Date(Date.now() - 43194e4)
      }
    ]
  }
};
const AIChatApp = () => {
  const [currentChatId, setCurrentChatId] = useState("1");
  const [chatKey, setChatKey] = useState(0);
  const handleNewChat = useCallback(() => {
    const newChatId = `chat-${Date.now()}`;
    setCurrentChatId(newChatId);
    setChatKey((prev) => prev + 1);
  }, []);
  const handleSelectChat = useCallback((chatId) => {
    setCurrentChatId(chatId);
    setChatKey((prev) => prev + 1);
  }, []);
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx(
      AIChatSidebar,
      {
        onNewChat: handleNewChat,
        onSelectChat: handleSelectChat,
        currentChatId
      }
    ),
    /* @__PURE__ */ jsxs("div", { className: "flex flex-1 flex-col", children: [
      /* @__PURE__ */ jsx("div", { className: "border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 flex-shrink-0", children: /* @__PURE__ */ jsxs("div", { className: "flex h-14 items-center justify-between px-6", children: [
        /* @__PURE__ */ jsx("div", { className: "flex items-center gap-2", children: /* @__PURE__ */ jsx("h1", { className: "text-lg font-semibold", children: mockChatData[currentChatId]?.title || "New Chat" }) }),
        /* @__PURE__ */ jsx("div", { className: "flex items-center gap-2", children: /* @__PURE__ */ jsx(
          "button",
          {
            onClick: () => {
              const currentChat = mockChatData[currentChatId];
              if (currentChat) {
                navigator.clipboard.writeText(`Shared conversation: ${currentChat.title}

Messages:
${currentChat.messages.map((m) => `${m.from}: ${m.content}`).join("\n")}`);
                alert("Chat copied to clipboard!");
              }
            },
            className: "rounded-lg border border-border bg-background px-3 py-1.5 text-sm font-medium hover:bg-accent",
            children: "Share"
          }
        ) })
      ] }) }),
      /* @__PURE__ */ jsx("div", { className: "flex-1 min-h-0", children: /* @__PURE__ */ jsx(
        AIChatInterface,
        {
          initialMessages: mockChatData[currentChatId]?.messages || [],
          chatTitle: mockChatData[currentChatId]?.title || "New Chat"
        },
        chatKey
      ) })
    ] })
  ] });
};

const $$Ai = createComponent(($$result, $$props, $$slots) => {
  return renderTemplate`${renderComponent($$result, "AIChatLayout", $$AIChatLayout, {}, { "default": ($$result2) => renderTemplate` ${renderComponent($$result2, "AIChatApp", AIChatApp, { "client:load": true, "client:component-hydration": "load", "client:component-path": "@/components/ai/AIChatApp", "client:component-export": "AIChatApp" })} ` })} ${renderScript($$result, "D:/work/lexa-history-reset/web/src/pages/ai.astro?astro&type=script&index=0&lang.ts")}`;
}, "D:/work/lexa-history-reset/web/src/pages/ai.astro", void 0);

const $$file = "D:/work/lexa-history-reset/web/src/pages/ai.astro";
const $$url = "/ai";

const _page = /*#__PURE__*/Object.freeze(/*#__PURE__*/Object.defineProperty({
  __proto__: null,
  default: $$Ai,
  file: $$file,
  url: $$url
}, Symbol.toStringTag, { value: 'Module' }));

const page = () => _page;

export { page };
