import { useState, useCallback, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { IntegrationPills } from './IntegrationPills';
import { ChatInterface } from './ChatInterface';
import { getChatById } from '@/data/workspace/mock-chats';
import type { Message, Chat } from '@/types/chat';
import { toast } from 'sonner';
import { 
  FileText,
  FileCheck,
  Scale,
  Users,
  Mail,
  Calendar,
  FileBarChart,
  Briefcase
} from 'lucide-react';
import { SidebarTrigger } from '@/components/ui/sidebar';

interface WorkspaceContentProps {
  chatId?: string;
}


export const WorkspaceContent = ({ 
  chatId
}: WorkspaceContentProps) => {
  const [currentChat, setCurrentChat] = useState<Chat | null>(null);
  const [isInChatMode, setIsInChatMode] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [formError, setFormError] = useState<string>('');
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Load existing chat if chatId is provided
  useEffect(() => {
    console.log('Loading chat with ID:', chatId);
    setIsInitialLoading(true);
    
    // Simulate loading delay
    setTimeout(() => {
      if (chatId) {
        const chat = getChatById(chatId);
        console.log('Found chat:', chat);
        if (chat) {
          setCurrentChat(chat);
          setIsInChatMode(true);
          toast.success('Chat loaded successfully');
        } else {
          console.warn(`Chat not found for ID: ${chatId}`);
          setCurrentChat(null);
          setIsInChatMode(false);
          toast.error(`Chat not found: ${chatId}`);
        }
      } else {
        setCurrentChat(null);
        setIsInChatMode(false);
      }
      setIsInitialLoading(false);
    }, 500);
  }, [chatId]);

  // Keyboard navigation for workspace
  useEffect(() => {
    if (!isInChatMode && !isInitialLoading) {
      const handleKeyDown = (e: KeyboardEvent) => {
        // Cmd/Ctrl + K to focus search input
        if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
          e.preventDefault();
          searchInputRef.current?.focus();
        }
        
        // Forward slash to focus search input
        if (e.key === '/' && document.activeElement !== searchInputRef.current) {
          e.preventDefault();
          searchInputRef.current?.focus();
        }
      };

      document.addEventListener('keydown', handleKeyDown);
      return () => document.removeEventListener('keydown', handleKeyDown);
    }
  }, [isInChatMode, isInitialLoading]);

  // Handle starting a new chat
  const handleStartChat = useCallback((initialMessage: string) => {
    try {
      const newChatId = `chat-${Date.now()}`;
      const newChat: Chat = {
        id: newChatId,
        title: generateChatTitle(initialMessage),
        messages: [
          {
            id: `msg-${Date.now()}`,
            content: initialMessage,
            from: 'user',
            timestamp: new Date(),
          }
        ]
      };

      setCurrentChat(newChat);
      setIsInChatMode(true);
      setIsLoading(true);

      // Navigate to new chat URL
      window.history.pushState({}, '', `/chat/${newChatId}`);
      toast.success('New chat started');

      // Simulate AI response
      setTimeout(() => {
        try {
          const aiResponse: Message = {
            id: `msg-${Date.now() + 1}`,
            content: generateAIResponse(initialMessage),
            from: 'assistant',
            timestamp: new Date(),
          };

          setCurrentChat(prev => prev ? {
            ...prev,
            messages: [...prev.messages, aiResponse]
          } : null);
          setIsLoading(false);
        } catch (error) {
          console.error('Error generating AI response:', error);
          toast.error('Failed to get AI response');
          setIsLoading(false);
        }
      }, 1500 + Math.random() * 2000);
    } catch (error) {
      console.error('Error starting chat:', error);
      toast.error('Failed to start chat');
      setIsLoading(false);
    }
  }, []);

  // Handle sending messages in existing chat
  const handleSendMessage = useCallback((content: string) => {
    if (!currentChat) {
      toast.error('No active chat found');
      return;
    }

    try {
      const userMessage: Message = {
        id: `msg-${Date.now()}`,
        content,
        from: 'user',
        timestamp: new Date(),
      };

      setCurrentChat(prev => prev ? {
        ...prev,
        messages: [...prev.messages, userMessage]
      } : null);
      setIsLoading(true);

      // Simulate AI response
      setTimeout(() => {
        try {
          const aiResponse: Message = {
            id: `msg-${Date.now() + 1}`,
            content: generateAIResponse(content),
            from: 'assistant',
            timestamp: new Date(),
          };

          setCurrentChat(prev => prev ? {
            ...prev,
            messages: [...prev.messages, aiResponse]
          } : null);
          setIsLoading(false);
        } catch (error) {
          console.error('Error generating AI response:', error);
          toast.error('Failed to get AI response');
          setIsLoading(false);
        }
      }, 1500 + Math.random() * 2000);
    } catch (error) {
      console.error('Error sending message:', error);
      toast.error('Failed to send message');
      setIsLoading(false);
    }
  }, [currentChat]);

  // Handle going back to workspace
  const handleBackToWorkspace = useCallback(() => {
    setIsInChatMode(false);
    window.history.pushState({}, '', '/chat');
  }, []);

  // Generate chat title from first message
  const generateChatTitle = (message: string): string => {
    const keywords = [
      { words: ['contract', 'agreement'], title: 'Contract Review' },
      { words: ['due diligence', 'property'], title: 'Due Diligence' },
      { words: ['litigation', 'lawsuit', 'case'], title: 'Litigation Strategy' },
      { words: ['merger', 'acquisition'], title: 'M&A Transaction' },
      { words: ['employment', 'employee'], title: 'Employment Matter' },
      { words: ['compliance', 'regulation'], title: 'Compliance Review' }
    ];

    const lowerMessage = message.toLowerCase();
    for (const keyword of keywords) {
      if (keyword.words.some(word => lowerMessage.includes(word))) {
        return keyword.title;
      }
    }

    return 'Legal Consultation';
  };

  // Generate AI response
  const generateAIResponse = (userMessage: string): string => {
    return `# Legal Analysis Response

Thank you for your question: **"${userMessage}"**

I'm analyzing your request and providing comprehensive legal guidance. Here's my initial assessment:

## Key Considerations

### Analysis
This matter requires careful review of several legal factors:

1. **Primary Legal Issues**
   - Relevant statutory requirements
   - Applicable case law precedents  
   - Regulatory compliance considerations

2. **Risk Assessment**
   - Potential liability exposure
   - Mitigation strategies
   - Timeline considerations

### Recommendations

\`\`\`legal
Next Steps:
• Document review and analysis
• Legal research on relevant precedents
• Draft initial strategy framework
• Identify key stakeholders
\`\`\`

### Important Notes
> **Disclaimer**: This analysis is for informational purposes only and does not constitute legal advice. Please consult with qualified legal counsel for specific guidance.

Would you like me to elaborate on any particular aspect of this analysis?

*Generated by Lexa AI Legal Assistant*`;
  };

  // Handle "Ask Lexa" input submission
  const handleAskLexa = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFormError('');
    
    const formData = new FormData(e.currentTarget);
    const message = formData.get('message') as string;
    
    // Validation
    if (!message || !message.trim()) {
      setFormError('Please enter a message');
      searchInputRef.current?.focus();
      toast.error('Please enter a message');
      return;
    }
    
    if (message.trim().length < 3) {
      setFormError('Message must be at least 3 characters long');
      searchInputRef.current?.focus();
      toast.error('Message must be at least 3 characters long');
      return;
    }
    
    if (message.trim().length > 1000) {
      setFormError('Message must be less than 1000 characters');
      searchInputRef.current?.focus();
      toast.error('Message must be less than 1000 characters');
      return;
    }
    
    try {
      console.log('Starting chat with message:', message.trim());
      handleStartChat(message.trim());
      // Clear form on successful submission
      e.currentTarget.reset();
    } catch (error) {
      setFormError('Failed to start chat. Please try again.');
      toast.error('Failed to start chat. Please try again.');
    }
  };

  // Show skeleton while initially loading
  if (isInitialLoading) {
    return (
      <div className="flex h-full flex-col flex-1 border-r">
        {/* Top Header */}
        <div className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 flex-shrink-0">
          <div className="flex h-14 items-center justify-between px-6">
            <SidebarTrigger />
          </div>
        </div>

        {/* Main Content Skeleton */}
        <div className="flex-1 overflow-y-auto p-6 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
          <div className="mx-auto max-w-4xl space-y-8">
            {/* Title Skeleton */}
            <div className="text-center">
              <Skeleton className="h-12 w-32 mx-auto mb-8" />
            </div>

            {/* Buttons Skeleton */}
            <div className="flex justify-center gap-4 mb-8">
              <Skeleton className="h-10 w-48" />
              <Skeleton className="h-10 w-48" />
            </div>

            {/* Search Skeleton */}
            <Skeleton className="h-12 w-full max-w-2xl mx-auto" />

            {/* Integration Pills Skeleton */}
            <div className="flex justify-center">
              <div className="flex gap-2">
                <Skeleton className="h-8 w-20" />
                <Skeleton className="h-8 w-24" />
                <Skeleton className="h-8 w-20" />
                <Skeleton className="h-8 w-28" />
              </div>
            </div>

            {/* Workflows Skeleton */}
            <div className="space-y-4">
              <Skeleton className="h-6 w-48" />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Skeleton className="h-32 w-full" />
                <Skeleton className="h-32 w-full" />
                <Skeleton className="h-32 w-full" />
                <Skeleton className="h-32 w-full" />
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // If in chat mode, show chat interface
  if (isInChatMode && currentChat) {
    return (
      <ChatInterface
        messages={currentChat.messages}
        onSendMessage={handleSendMessage}
        onBackToWorkspace={handleBackToWorkspace}
        isLoading={isLoading}
        chatTitle={currentChat.title}
        project={currentChat.project}
      />
    );
  }

  // Otherwise, show workspace interface
  return (
    <div className="flex h-full flex-col flex-1 border-r">
      {/* Top Header */}
      <div className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 flex-shrink-0">
        <div className="flex h-14 items-center justify-between px-6">
          <SidebarTrigger />
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto p-6 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
        <div className="mx-auto max-w-4xl pt-16 space-y-12">
          {/* Title */}
          <div className="text-center">
            <h1 className="text-4xl font-normal text-foreground mb-8">Lexa</h1>
            {chatId && (
              <p className="text-sm text-muted-foreground mb-4">
                Chat ID: {chatId}
              </p>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap justify-center gap-3 mb-8 max-w-4xl mx-auto">
            <Button variant="outline" className="gap-2">
              <FileText className="h-4 w-4" />
              Create draft document
            </Button>
            <Button variant="outline" className="gap-2">
              <FileCheck className="h-4 w-4" />
              Create review table
            </Button>
            <Button variant="outline" className="gap-2">
              <Scale className="h-4 w-4" />
              Legal analysis
            </Button>
            <Button variant="outline" className="gap-2">
              <Briefcase className="h-4 w-4" />
              Case summary
            </Button>
            <Button variant="outline" className="gap-2">
              <Users className="h-4 w-4" />
              Meeting notes
            </Button>
            <Button variant="outline" className="gap-2">
              <Mail className="h-4 w-4" />
              Draft email
            </Button>
            <Button variant="outline" className="gap-2">
              <Calendar className="h-4 w-4" />
              Schedule timeline
            </Button>
            <Button variant="outline" className="gap-2">
              <FileBarChart className="h-4 w-4" />
              Generate report
            </Button>
          </div>

          {/* Main Input */}
          <form onSubmit={handleAskLexa} className="relative space-y-2">
            <div className="relative max-w-2xl mx-auto">
              <div className="relative flex items-center bg-white dark:bg-gray-800 rounded-full border border-gray-200 dark:border-gray-700 shadow-lg hover:shadow-xl transition-shadow duration-200 focus-within:shadow-xl focus-within:border-primary/50">
                <Input
                  ref={searchInputRef}
                  name="message"
                  placeholder="Ask Lexa anything..."
                  className={`h-14 text-base px-6 pr-32 border-0 bg-transparent rounded-full shadow-none focus-visible:ring-0 focus-visible:ring-offset-0 ${formError ? 'placeholder:text-red-400' : ''}`}
                  required
                  aria-invalid={formError ? 'true' : 'false'}
                  aria-describedby={formError ? 'message-error' : undefined}
                />
                <div className="absolute right-3 flex items-center gap-2">
                  <Button 
                    type="submit"
                    size="sm" 
                    className="h-8 px-4 rounded-full bg-primary hover:bg-primary/90 text-primary-foreground font-medium"
                  >
                    Ask Lexa
                  </Button>
                </div>
              </div>
            </div>
            {formError && (
              <p 
                id="message-error" 
                className="text-sm text-red-600 mt-2 text-center max-w-2xl mx-auto" 
                role="alert"
                aria-live="polite"
              >
                {formError}
              </p>
            )}
          </form>

          {/* Integration Pills */}
          <IntegrationPills />
        </div>
      </div>
    </div>
  );
};