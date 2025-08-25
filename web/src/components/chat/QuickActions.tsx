import React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { FileText, Scale, Building, Users, Home, Gavel } from 'lucide-react';
import { sendMessage } from '@/state/chat';

const quickActions = [
  {
    icon: FileText,
    label: 'Contract Review',
    prompt: 'Help me review a contract for potential legal issues'
  },
  {
    icon: Scale,
    label: 'Legal Advice',
    prompt: 'I need legal advice on a matter involving Pakistani law'
  },
  {
    icon: Building,
    label: 'Corporate Law',
    prompt: 'I have questions about corporate law and business registration in Pakistan'
  },
  {
    icon: Users,
    label: 'Family Law',
    prompt: 'I need guidance on family law matters under Pakistani legal system'
  },
  {
    icon: Home,
    label: 'Property Law',
    prompt: 'Help me understand property law and real estate matters in Pakistan'
  },
  {
    icon: Gavel,
    label: 'Court Procedures',
    prompt: 'Explain court procedures and litigation process in Pakistani courts'
  }
];

export function QuickActions() {
  const handleQuickAction = async (prompt: string) => {
    console.log('Quick action clicked:', prompt);
    await sendMessage(prompt);
  };

  return (
    <Card className="mb-4">
      <CardContent className="p-4">
        <div className="flex flex-wrap gap-2">
          {quickActions.map((action, index) => {
            const IconComponent = action.icon;
            return (
              <Button
                key={index}
                variant="secondary"
                size="sm"
                className="flex items-center gap-2 text-xs h-8 text-foreground hover:bg-primary hover:text-primary-foreground transition-colors"
                onClick={() => handleQuickAction(action.prompt)}
              >
                <IconComponent className="h-3 w-3" />
                {action.label}
              </Button>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}