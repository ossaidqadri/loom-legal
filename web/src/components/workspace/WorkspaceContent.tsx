import { useState, useCallback, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { IntegrationPills } from './IntegrationPills';
import { RecommendedWorkflows } from './RecommendedWorkflows';
import { ChatInterface } from './ChatInterface';
import { getChatById } from '@/data/workspace/mock-chats';
import type { Message, Chat } from '@/types/chat';
import { 
  Clock, 
  Lightbulb,
  Search,
  FileText,
  Plus,
  FolderOpen,
  FileCheck
} from 'lucide-react';

interface WorkspaceContentProps {
  chatId?: string;
  currentProject: string;
  currentMatter: string;
  onProjectChange: (projectId: string) => void;
  onMatterChange: (matterId: string) => void;
}

const projects = [
  { id: 'smith-johnson', name: 'Smith vs. Johnson' },
  { id: 'techcorp-merger', name: 'TechCorp Merger' },
  { id: 'employment-review', name: 'Employment Contract Review' },
  { id: 'property-acquisition', name: 'Property Acquisition Due Diligence' },
];

export const WorkspaceContent = ({ 
  chatId,
  currentProject, 
  currentMatter,
  onProjectChange, 
  onMatterChange 
}: WorkspaceContentProps) => {
  const [searchValue, setSearchValue] = useState('');
  const [currentChat, setCurrentChat] = useState<Chat | null>(null);
  const [isInChatMode, setIsInChatMode] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Load existing chat if chatId is provided
  useEffect(() => {
    console.log('Loading chat with ID:', chatId);
    if (chatId) {
      const chat = getChatById(chatId);
      console.log('Found chat:', chat);
      if (chat) {
        setCurrentChat(chat);
        setIsInChatMode(true);
        onProjectChange(chat.project || '');
      } else {
        console.warn(`Chat not found for ID: ${chatId}`);
        setCurrentChat(null);
        setIsInChatMode(false);
      }
    } else {
      setCurrentChat(null);
      setIsInChatMode(false);
    }
  }, [chatId, onProjectChange]);

  // Handle starting a new chat
  const handleStartChat = useCallback((initialMessage: string) => {
    const newChatId = `chat-${Date.now()}`;
    const newChat: Chat = {
      id: newChatId,
      title: generateChatTitle(initialMessage),
      project: currentProject,
      matter: currentMatter,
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

    // Simulate AI response
    setTimeout(() => {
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
    }, 1500 + Math.random() * 2000);
  }, [currentProject, currentMatter]);

  // Handle sending messages in existing chat
  const handleSendMessage = useCallback((content: string) => {
    if (!currentChat) return;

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
    }, 1500 + Math.random() * 2000);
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
    console.log('Form submitted');
    const formData = new FormData(e.currentTarget);
    const message = formData.get('message') as string;
    console.log('Message:', message);
    if (message?.trim()) {
      console.log('Starting chat with message:', message.trim());
      handleStartChat(message.trim());
    }
  };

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
    <div className="flex h-full flex-col">
      {/* Top Header */}
      <div className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 flex-shrink-0">
        <div className="flex h-14 items-center justify-between px-6">
          <div className="flex items-center gap-4">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search..."
                className="pl-9"
                value={searchValue}
                onChange={(e) => setSearchValue(e.target.value)}
              />
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" className="gap-2">
              <Clock className="h-4 w-4" />
              Recents
            </Button>
            <Button variant="ghost" size="sm" className="gap-2">
              <Lightbulb className="h-4 w-4" />
              Tips
            </Button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto p-6 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
        <div className="mx-auto max-w-4xl space-y-8">
          {/* Title */}
          <div className="text-center">
            <h1 className="text-4xl font-normal text-foreground mb-8">Lexa</h1>
            {chatId && (
              <p className="text-sm text-muted-foreground mb-4">
                Chat ID: {chatId}
              </p>
            )}
          </div>

          {/* Document Creation Buttons */}
          <div className="flex justify-center gap-4 mb-8">
            <Button variant="outline" className="gap-2">
              <FileText className="h-4 w-4" />
              Create draft document
            </Button>
            <Button variant="outline" className="gap-2">
              <FileCheck className="h-4 w-4" />
              Create review table
            </Button>
          </div>

          {/* Project and Matter Selection */}
          <div className="flex justify-center gap-4 mb-8">
            <div className="flex items-center gap-2">
              <FolderOpen className="h-4 w-4 text-muted-foreground" />
              <Select value={currentProject} onValueChange={onProjectChange}>
                <SelectTrigger className="w-48">
                  <SelectValue placeholder="Choose project" />
                </SelectTrigger>
                <SelectContent>
                  {projects.map((project) => (
                    <SelectItem key={project.id} value={project.id}>
                      {project.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div className="flex items-center gap-2">
              <FileText className="h-4 w-4 text-muted-foreground" />
              <Button variant="outline" className="w-48 justify-start">
                Set client matter
              </Button>
            </div>
          </div>

          {/* Main Input */}
          <form onSubmit={handleAskLexa} className="relative">
            <Input
              name="message"
              placeholder="Ask Lexa anything..."
              className="h-12 text-base px-4 pr-24"
              required
            />
            <Button 
              type="submit"
              size="sm" 
              className="absolute right-2 top-1/2 -translate-y-1/2 h-8"
            >
              Ask Lexa
            </Button>
          </form>

          {/* Integration Pills */}
          <IntegrationPills />

          {/* Recommended Workflows */}
          <RecommendedWorkflows />
        </div>
      </div>
    </div>
  );
};