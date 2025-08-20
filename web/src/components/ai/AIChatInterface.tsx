import { useState, useCallback, useRef, useEffect } from 'react';
import {
  AIConversation,
  AIConversationContent,
  AIConversationScrollButton,
} from '@/components/ui/shadcn-io/ai/conversation';
import {
  AIMessage,
  AIMessageContent,
  AIMessageAvatar,
} from '@/components/ui/shadcn-io/ai/message';
import {
  AIInput,
  AIInputTextarea,
  AIInputToolbar,
  AIInputTools,
  AIInputSubmit,
  AIInputModelSelect,
  AIInputModelSelectTrigger,
  AIInputModelSelectContent,
  AIInputModelSelectItem,
  AIInputModelSelectValue,
} from '@/components/ui/shadcn-io/ai/input';
import { IconScale } from '@tabler/icons-react';
import MDXRenderer from './MDXRenderer';

interface Message {
  id: string;
  content: string;
  from: 'user' | 'assistant';
  timestamp: Date;
}

interface AIChatInterfaceProps {
  initialMessages?: Message[];
  chatTitle?: string;
  onFirstMessage?: (content: string) => void;
}

export const AIChatInterface = ({ initialMessages = [], chatTitle, onFirstMessage }: AIChatInterfaceProps) => {
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [selectedModel, setSelectedModel] = useState('gpt-4');
  const [showWelcome, setShowWelcome] = useState(initialMessages.length === 0);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!inputValue.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      content: inputValue.trim(),
      from: 'user',
      timestamp: new Date(),
    };

    // Check if this is the first message
    const isFirstMessage = messages.length === 0;
    
    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsLoading(true);
    setShowWelcome(false);

    // If this is the first message, generate a contextual chat name
    if (isFirstMessage && onFirstMessage) {
      onFirstMessage(userMessage.content);
    }

    // Simulate AI response
    setTimeout(() => {
      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        content: `# AI Response

Thank you for your message: **"${userMessage.content}"**

Here's a sample response with MDX rendering capabilities:

## Features Demonstrated

### Code Blocks
\`\`\`javascript
function exampleFunction() {
  console.log("This is syntax highlighted!");
  return "MDX rendering is working";
}
\`\`\`

### Lists
- ✅ **Markdown rendering** 
- ✅ **Syntax highlighting**
- ✅ **Custom styling**
- ✅ **Links and formatting**

### Legal Analysis Example
> **Important Note**: This is a simulated response for demonstration.

| Section | Status | Priority |
|---------|--------|----------|
| Contract Terms | ✅ Reviewed | High |
| Compliance Check | ⏳ Pending | Medium |
| Risk Assessment | ❌ Not Started | Low |

### Links
Visit [Legal Resources](https://example.com) for more information.

*This demonstrates MDX rendering in your AI chatbot.*`,
        from: 'assistant',
        timestamp: new Date(),
      };

      setMessages(prev => [...prev, aiMessage]);
      setIsLoading(false);
    }, 1000 + Math.random() * 2000);
  }, [inputValue, isLoading, messages.length, onFirstMessage]);

  const handleSuggestionClick = useCallback((suggestion: string) => {
    setInputValue(suggestion);
    setShowWelcome(false);
    
    const userMessage: Message = {
      id: Date.now().toString(),
      content: suggestion,
      from: 'user',
      timestamp: new Date(),
    };

    // Check if this is the first message (it should be for suggestions)
    const isFirstMessage = messages.length === 0;

    setMessages([userMessage]);
    setIsLoading(true);

    // If this is the first message, generate a contextual chat name
    if (isFirstMessage && onFirstMessage) {
      onFirstMessage(suggestion);
    }

    // Simulate AI response
    setTimeout(() => {
      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        content: `# ${suggestion}

Thank you for selecting **"${suggestion}"**. Here's a detailed analysis:

## Key Considerations

### Overview
This area of law requires careful attention to several factors:

\`\`\`text
Important: Always consult with qualified legal counsel
for specific legal advice.
\`\`\`

### Action Items
1. **Document Review** - Examine all relevant materials
2. **Risk Assessment** - Identify potential issues
3. **Strategy Development** - Plan next steps
4. **Implementation** - Execute recommended actions

### Resources
- [Legal Database](https://example.com)
- [Case Law Search](https://example.com)
- [Regulatory Updates](https://example.com)

> **Disclaimer**: This is a demonstration of MDX rendering capabilities in the AI chatbot.`,
        from: 'assistant',
        timestamp: new Date(),
      };

      setMessages(prev => [...prev, aiMessage]);
      setIsLoading(false);
    }, 1000 + Math.random() * 2000);
  }, [messages.length, onFirstMessage]);

  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInputValue(e.target.value);
  }, []);

  const getStatus = (): 'ready' | 'submitted' | 'streaming' | 'error' => {
    if (isLoading) return 'streaming';
    return 'ready';
  };

  const suggestionButtons = [
    'Legal Case Analysis',
    'Contract Review',
    'Statute Research',
    'Document Drafting'
  ];

  useEffect(() => {
    // Focus input when component mounts
    inputRef.current?.focus();
  }, []);

  const WelcomeScreen = () => (
    <div className="flex h-full items-center justify-center">
      <div className="mx-auto max-w-3xl text-center">
        <div className="mb-8">
          <div className="mb-4 flex items-center justify-center gap-3">
            <IconScale className="h-8 w-8 text-orange-500" />
            <h1 className="text-4xl font-normal text-foreground">
              How can I help you today, User?
            </h1>
          </div>
        </div>
        
        <div className="mb-8">
          <div className="flex flex-wrap justify-center gap-3">
            {suggestionButtons.map((suggestion, index) => (
              <button
                key={index}
                onClick={() => handleSuggestionClick(suggestion)}
                className="rounded-full border border-border bg-background px-4 py-2 text-sm text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
              >
                {suggestion}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex h-full flex-col">
      {showWelcome ? (
        <WelcomeScreen />
      ) : (
        <AIConversation className="flex-1 min-h-0">
          <AIConversationContent className="py-8 px-4">
            <div className="mx-auto max-w-3xl space-y-8">
            {messages.map((message) => (
              <AIMessage key={message.id} from={message.from} className="gap-3">
                <AIMessageAvatar 
                  src={message.from === 'user' 
                    ? "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=32&h=32&fit=crop&crop=face"
                    : "https://images.unsplash.com/photo-1581833971358-2c8b550f87b3?w=32&h=32&fit=crop&crop=face"
                  }
                  name={message.from === 'user' ? 'User' : 'Lexa'}
                  className="size-8 mt-1"
                />
                <AIMessageContent className="flex-1">
                  <MDXRenderer 
                    content={message.content}
                    className="text-sm leading-relaxed"
                  />
                </AIMessageContent>
              </AIMessage>
            ))}
            {isLoading && (
              <AIMessage from="assistant" className="gap-3">
                <AIMessageAvatar 
                  src="https://images.unsplash.com/photo-1581833971358-2c8b550f87b3?w=32&h=32&fit=crop&crop=face"
                  name="Lexa"
                  className="size-8 mt-1"
                />
                <AIMessageContent className="flex-1">
                  <div className="flex items-center space-x-2 text-sm">
                    <div className="flex items-center justify-center">
                      <div className="h-4 w-4 animate-spin rounded-full border-2 border-orange-500 border-t-transparent"></div>
                    </div>
                  </div>
                </AIMessageContent>
              </AIMessage>
            )}
          </div>
          </AIConversationContent>
          <AIConversationScrollButton />
        </AIConversation>
      )}

      <div className="border-t bg-background px-4 py-4 pb-8 flex-shrink-0">
        <div className="mx-auto max-w-3xl">
          <AIInput onSubmit={handleSubmit}>
            <AIInputTextarea
              ref={inputRef}
              value={inputValue}
              onChange={handleInputChange}
              placeholder="Reply to Lexa..."
              disabled={isLoading}
              className="min-h-[48px] resize-none border-0 px-4 py-3 text-sm shadow-none outline-none ring-0 focus-visible:ring-0"
            />
            <AIInputToolbar className="px-3 py-2">
              <AIInputTools>
                <AIInputModelSelect 
                  value={selectedModel} 
                  onValueChange={(value) => {
                    setSelectedModel(value);
                    // Show brief feedback that model was changed
                    const toast = document.createElement('div');
                    toast.textContent = `Switched to ${value}`;
                    toast.className = 'fixed top-4 right-4 bg-primary text-primary-foreground px-3 py-2 rounded-md text-sm z-50';
                    document.body.appendChild(toast);
                    setTimeout(() => document.body.removeChild(toast), 2000);
                  }}
                >
                  <AIInputModelSelectTrigger className="h-7 w-auto border-0 bg-transparent px-2 text-xs text-muted-foreground shadow-none">
                    <AIInputModelSelectValue />
                  </AIInputModelSelectTrigger>
                  <AIInputModelSelectContent>
                    <AIInputModelSelectItem value="gpt-4">GPT-4</AIInputModelSelectItem>
                    <AIInputModelSelectItem value="gpt-3.5-turbo">GPT-3.5 Turbo</AIInputModelSelectItem>
                    <AIInputModelSelectItem value="claude-3">Claude 3</AIInputModelSelectItem>
                    <AIInputModelSelectItem value="gemini-pro">Gemini Pro</AIInputModelSelectItem>
                  </AIInputModelSelectContent>
                </AIInputModelSelect>
              </AIInputTools>
              <AIInputSubmit 
                status={getStatus()}
                disabled={!inputValue.trim() || isLoading}
                className="h-7 w-7"
              />
            </AIInputToolbar>
          </AIInput>
        </div>
      </div>
    </div>
  );
};