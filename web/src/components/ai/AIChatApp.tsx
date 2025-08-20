import { useState, useCallback } from 'react';
import { AIChatSidebar } from './AIChatSidebar';
import { AIChatInterface } from './AIChatInterface';
import { SidebarProvider, SidebarInset, SidebarTrigger } from '@/components/ui/sidebar';

interface Message {
  id: string;
  content: string;
  from: 'user' | 'assistant';
  timestamp: Date;
}

interface Chat {
  id: string;
  title: string;
  messages: Message[];
}

const mockChatData: Record<string, Chat> = {
  '1': {
    id: '1',
    title: 'Legal Case Analysis',
    messages: [
      {
        id: 'm1',
        content: 'I need help analyzing a contract dispute case. The plaintiff claims breach of contract but the defendant argues the terms were ambiguous.',
        from: 'user',
        timestamp: new Date(Date.now() - 3600000)
      },
      {
        id: 'm2', 
        content: 'I can help you analyze this contract dispute. To provide the most accurate analysis, I\'ll need to examine several key elements:\n\n1. **Contract Terms**: Are the disputed terms clearly defined or do they contain ambiguous language?\n2. **Performance History**: Did either party partially perform their obligations?\n3. **Communication Records**: Any correspondence showing the parties\' understanding of the terms?\n4. **Industry Standards**: What are the common practices in this field?\n\nCould you share more details about the specific terms in dispute?',
        from: 'assistant',
        timestamp: new Date(Date.now() - 3540000)
      }
    ]
  },
  '2': {
    id: '2',
    title: 'Contract Review Help',
    messages: [
      {
        id: 'm3',
        content: 'Can you help me review this employment contract? I\'m particularly concerned about the non-compete clause and termination provisions.',
        from: 'user',
        timestamp: new Date(Date.now() - 86400000)
      },
      {
        id: 'm4',
        content: 'I\'d be happy to help review your employment contract. Non-compete clauses and termination provisions are indeed critical areas to examine carefully.\n\n**Non-Compete Clause Review:**\n- Geographic scope (should be reasonable)\n- Duration (typically 6-24 months)\n- Industry/role restrictions\n- Consideration provided\n\n**Termination Provisions:**\n- Notice requirements\n- Severance terms\n- Cause vs. no-cause termination\n- Benefits continuation\n\nCould you share the specific language of these clauses? I can then provide more targeted guidance on their enforceability and fairness.',
        from: 'assistant',
        timestamp: new Date(Date.now() - 86340000)
      }
    ]
  },
  '3': {
    id: '3', 
    title: 'Statute Research',
    messages: [
      {
        id: 'm5',
        content: 'What are the latest updates on data protection laws? I need to ensure our company\'s privacy policy is compliant.',
        from: 'user',
        timestamp: new Date(Date.now() - 172800000)
      },
      {
        id: 'm6',
        content: 'Data protection laws have seen significant updates recently. Here are the key areas to focus on:\n\n**Recent Developments:**\n- Enhanced consent requirements\n- Stricter breach notification timelines\n- Expanded individual rights (data portability, erasure)\n- Increased penalties for non-compliance\n\n**Compliance Checklist:**\n✓ Privacy policy transparency\n✓ Consent mechanisms\n✓ Data retention policies\n✓ Third-party vendor agreements\n✓ Employee training programs\n\nWhich jurisdiction are you primarily concerned with? I can provide more specific guidance based on local regulations.',
        from: 'assistant',
        timestamp: new Date(Date.now() - 172740000)
      }
    ]
  },
  '4': {
    id: '4',
    title: 'Document Drafting',
    messages: [
      {
        id: 'm7',
        content: 'Help me draft a non-disclosure agreement for my startup. We\'re about to enter discussions with potential investors.',
        from: 'user',
        timestamp: new Date(Date.now() - 259200000)
      },
      {
        id: 'm8',
        content: 'I\'ll help you draft a comprehensive NDA for investor discussions. Here\'s a structured approach:\n\n**Key Components to Include:**\n\n1. **Definition of Confidential Information**\n   - Business plans and financial projections\n   - Technical specifications and trade secrets\n   - Customer/supplier information\n   - Investment terms and valuations\n\n2. **Obligations of Receiving Party**\n   - Non-disclosure and non-use provisions\n   - Return/destruction of materials\n   - Limited permitted disclosures\n\n3. **Term and Termination**\n   - Duration (typically 3-5 years for investor NDAs)\n   - Survival of obligations\n\n4. **Remedies**\n   - Injunctive relief provisions\n   - Monetary damages\n\nWould you like me to draft specific clauses, or do you have particular concerns about the investor relationship?',
        from: 'assistant',
        timestamp: new Date(Date.now() - 259140000)
      }
    ]
  },
  '5': {
    id: '5',
    title: 'Property Law Query',
    messages: [
      {
        id: 'm9',
        content: 'Questions about property transfer regulations. I\'m buying a commercial property and want to understand the due diligence process.',
        from: 'user',
        timestamp: new Date(Date.now() - 345600000)
      },
      {
        id: 'm10',
        content: 'Commercial property acquisitions require thorough due diligence. Here\'s a comprehensive checklist:\n\n**Title & Legal Review:**\n✓ Title search and insurance\n✓ Survey and boundary verification\n✓ Zoning compliance and permitted uses\n✓ Environmental assessments (Phase I/II)\n\n**Financial Analysis:**\n✓ Operating statements (3+ years)\n✓ Rent rolls and lease abstracts\n✓ Tax assessments and payments\n✓ Utility and maintenance costs\n\n**Physical Inspection:**\n✓ Structural and mechanical systems\n✓ Code compliance issues\n✓ Deferred maintenance items\n✓ Capital improvement needs\n\n**Legal Documentation:**\n✓ Existing leases and tenant rights\n✓ Service contracts and warranties\n✓ Permits and licenses\n\nWhat type of commercial property are you acquiring? I can provide more specific guidance based on the property type.',
        from: 'assistant',
        timestamp: new Date(Date.now() - 345540000)
      }
    ]
  },
  '6': {
    id: '6',
    title: 'Corporate Compliance',
    messages: [
      {
        id: 'm11',
        content: 'Need guidance on corporate governance compliance for our growing company. We\'re preparing for Series A funding.',
        from: 'user',
        timestamp: new Date(Date.now() - 432000000)
      },
      {
        id: 'm12',
        content: 'Preparing for Series A requires establishing strong governance foundations. Here\'s what investors typically look for:\n\n**Board Composition & Structure:**\n- Independent directors (typically 1-2 for Series A)\n- Audit and compensation committees\n- Regular board meetings with proper documentation\n- Conflict of interest policies\n\n**Compliance Framework:**\n- Articles and bylaws review/updates\n- Stock incentive plans and equity documentation\n- Employee handbook and policies\n- IP assignment agreements\n- Regulatory compliance (industry-specific)\n\n**Financial Controls:**\n- Accounting systems and procedures\n- Financial reporting standards\n- Internal controls and segregation of duties\n- Annual audits or reviews\n\n**Legal Documentation:**\n- Corporate resolutions and minutes\n- Material contracts review\n- Employment agreements standardization\n- Privacy policy and terms of service\n\nWhat industry are you in? Some sectors have specific compliance requirements that should be prioritized.',
        from: 'assistant',
        timestamp: new Date(Date.now() - 431940000)
      }
    ]
  }
};

interface ChatItem {
  id: string;
  title: string;
  timestamp: Date;
  preview: string;
}

export const AIChatApp = () => {
  const [currentChatId, setCurrentChatId] = useState<string>('1');
  const [chatKey, setChatKey] = useState(0); // Force re-render of chat interface
  const [chatTitles, setChatTitles] = useState<Record<string, string>>({});
  
  // Initialize sidebar chat list from mockChatData
  const [sidebarChats, setSidebarChats] = useState<ChatItem[]>(
    Object.values(mockChatData).map(chat => ({
      id: chat.id,
      title: chat.title,
      timestamp: chat.messages[0]?.timestamp || new Date(),
      preview: chat.messages[0]?.content.substring(0, 50) + '...' || 'New chat'
    }))
  );

  const handleNewChat = useCallback(() => {
    // Create new chat and switch to it
    const newChatId = `chat-${Date.now()}`;
    const newChatTitle = 'New Chat';
    
    // Add to sidebar chat list
    const newChatItem: ChatItem = {
      id: newChatId,
      title: newChatTitle,
      timestamp: new Date(),
      preview: 'New chat'
    };
    
    setSidebarChats(prev => [newChatItem, ...prev]);
    setCurrentChatId(newChatId);
    setChatKey(prev => prev + 1); // Force reset chat interface
  }, []);

  const handleSelectChat = useCallback((chatId: string) => {
    setCurrentChatId(chatId);
    setChatKey(prev => prev + 1); // Force reset chat interface
  }, []);

  const handleRenameChat = useCallback((chatId: string, newTitle: string) => {
    setChatTitles(prev => ({ ...prev, [chatId]: newTitle }));
    // Also update the sidebar chat list
    setSidebarChats(prev => prev.map(chat => 
      chat.id === chatId ? { ...chat, title: newTitle } : chat
    ));
  }, []);
  
  const handleDeleteChat = useCallback((chatId: string) => {
    setSidebarChats(prev => prev.filter(chat => chat.id !== chatId));
    // If deleting current chat, switch to first available chat
    if (chatId === currentChatId) {
      const remainingChats = sidebarChats.filter(chat => chat.id !== chatId);
      if (remainingChats.length > 0) {
        setCurrentChatId(remainingChats[0].id);
        setChatKey(prev => prev + 1);
      } else {
        // Create a new chat if no chats remain
        handleNewChat();
      }
    }
  }, [currentChatId, sidebarChats, handleNewChat]);

  const getCurrentChatTitle = (chatId: string) => {
    return chatTitles[chatId] || mockChatData[chatId]?.title || 'New Chat';
  };

  const generateChatName = (firstMessage: string) => {
    // Simple algorithm to generate chat names based on content
    const message = firstMessage.toLowerCase();
    
    // Legal keywords and their corresponding names
    const legalTopics = [
      { keywords: ['contract', 'agreement', 'terms'], name: 'Contract Review' },
      { keywords: ['case', 'lawsuit', 'litigation', 'court'], name: 'Legal Case Analysis' },
      { keywords: ['statute', 'law', 'regulation', 'compliance'], name: 'Legal Research' },
      { keywords: ['draft', 'document', 'write'], name: 'Document Drafting' },
      { keywords: ['property', 'real estate', 'lease'], name: 'Property Law' },
      { keywords: ['employment', 'workplace', 'employee'], name: 'Employment Law' },
      { keywords: ['corporate', 'business', 'company'], name: 'Corporate Law' },
      { keywords: ['intellectual property', 'patent', 'trademark', 'copyright'], name: 'IP Rights' },
      { keywords: ['criminal', 'defense', 'charges'], name: 'Criminal Law' },
      { keywords: ['family', 'divorce', 'custody'], name: 'Family Law' },
      { keywords: ['tax', 'taxation', 'irs'], name: 'Tax Law' },
      { keywords: ['immigration', 'visa', 'citizenship'], name: 'Immigration Law' }
    ];

    // Find matching topic
    for (const topic of legalTopics) {
      if (topic.keywords.some(keyword => message.includes(keyword))) {
        return topic.name;
      }
    }

    // If no legal topic matches, create a generic name from first few words
    const words = firstMessage.split(' ').slice(0, 3);
    return words.join(' ').replace(/[^a-zA-Z0-9\s]/g, '') || 'New Chat';
  };
  
  const handleFirstMessage = useCallback((chatId: string) => (content: string) => {
    const newTitle = generateChatName(content);
    handleRenameChat(chatId, newTitle);
  }, []);

  return (
    <SidebarProvider
      style={
        {
          "--sidebar-width": "calc(var(--spacing) * 72)",
          "--header-height": "calc(var(--spacing) * 12)",
        } as React.CSSProperties
      }
    >
      <AIChatSidebar 
        variant="inset"
        onNewChat={handleNewChat}
        onSelectChat={handleSelectChat}
        onRenameChat={handleRenameChat}
        onDeleteChat={handleDeleteChat}
        chats={sidebarChats}
        currentChatId={currentChatId}
      />
      <SidebarInset className="overflow-hidden border">
        {/* Header */}
        <div className="border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 flex-shrink-0">
          <div className="flex h-14 items-center justify-between px-6">
            <div className="flex items-center gap-2">
              <SidebarTrigger className="mr-2" />
              <h1 className="text-lg font-semibold">{getCurrentChatTitle(currentChatId)}</h1>
            </div>
            
            <div className="flex items-center gap-2">
              <button 
                onClick={() => {
                  const currentChat = mockChatData[currentChatId];
                  if (currentChat) {
                    navigator.clipboard.writeText(`Shared conversation: ${currentChat.title}\n\nMessages:\n${currentChat.messages.map(m => `${m.from}: ${m.content}`).join('\n')}`);
                    alert('Chat copied to clipboard!');
                  }
                }}
                className="rounded-lg border border-border bg-background px-3 py-1.5 text-sm font-medium hover:bg-accent"
              >
                Share
              </button>
            </div>
          </div>
        </div>
        
        {/* Chat Interface */}
        <div className="flex-1 min-h-0 overflow-y-auto w-full h-[calc(100vh-var(--header-height))]">
          <AIChatInterface 
            key={chatKey} 
            initialMessages={mockChatData[currentChatId]?.messages || []}
            chatTitle={getCurrentChatTitle(currentChatId)}
            onFirstMessage={handleFirstMessage(currentChatId)}
          />
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
};