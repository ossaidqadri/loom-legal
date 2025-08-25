import React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { sendMessage } from '@/state/chat';

const suggestedPrompts = [
  {
    category: 'Contract Law',
    prompt: 'How do I draft a service agreement under Pakistani law?',
    description: 'Get guidance on creating legally sound service contracts'
  },
  {
    category: 'Civil Procedure',
    prompt: 'What are the steps to file a civil suit in Pakistani courts?',
    description: 'Learn about court procedures and filing requirements'
  },
  {
    category: 'Property Law',
    prompt: 'How do I verify property ownership in Pakistan?',
    description: 'Understanding property verification and documentation'
  },
  {
    category: 'Corporate Law',
    prompt: 'What are the requirements for company registration in Pakistan?',
    description: 'Complete guide to business registration procedures'
  },
  {
    category: 'Family Law',
    prompt: 'How does inheritance law work under Pakistani legal system?',
    description: 'Understanding inheritance rights and procedures'
  },
  {
    category: 'Criminal Law',
    prompt: 'What are the bail procedures in Pakistani criminal courts?',
    description: 'Learn about bail applications and legal procedures'
  }
];

interface SuggestedPromptsProps {
  onPromptClick?: (prompt: string) => void;
}

export function SuggestedPrompts({ onPromptClick }: SuggestedPromptsProps) {
  const handlePromptClick = async (prompt: string) => {
    console.log('Suggested prompt clicked:', prompt);
    if (onPromptClick) {
      onPromptClick(prompt);
    } else {
      await sendMessage(prompt);
    }
  };

  return (
    <div className="space-y-4">
      <div className="text-center mb-6">
        <h3 className="text-lg font-semibold mb-2 text-gray-900">Suggested Questions</h3>
        <p className="text-gray-600 text-sm">
          Click on any question to get started with Lexa
        </p>
      </div>
      
      <div className="grid gap-3 md:grid-cols-2">
        {suggestedPrompts.map((item, index) => (
          <Card 
            key={index} 
            className="hover:shadow-md transition-all cursor-pointer group border hover:border-primary/20"
            onClick={() => handlePromptClick(item.prompt)}
          >
            <CardContent className="p-4">
              <div className="flex items-start justify-between gap-2 mb-2">
                <Badge variant="secondary" className="text-xs flex-shrink-0">
                  {item.category}
                </Badge>
              </div>
              
              <p className="text-sm font-medium mb-2 text-gray-900 group-hover:text-primary transition-colors">
                {item.prompt}
              </p>
              
              <p className="text-xs text-gray-600">
                {item.description}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>
      
      <div className="text-center">
        <p className="text-xs text-gray-500">
          Or type your own legal question in the chat below
        </p>
      </div>
    </div>
  );
}