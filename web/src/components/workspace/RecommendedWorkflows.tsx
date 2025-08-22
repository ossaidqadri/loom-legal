import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { 
  FileText,
  Clock,
  CheckCircle,
  Circle,
  Search,
  MoreHorizontal
} from 'lucide-react';

const workflows = [
  {
    id: 'client-alert',
    title: 'Draft a Client Alert',
    steps: [
      { type: 'draft', status: 'completed', label: 'Draft', time: '5 steps' },
      { type: 'output', status: 'pending', label: 'Output', time: '2 steps' },
    ],
    icon: FileText,
  },
  {
    id: 'post-closing-timeline',
    title: 'Generate Post-Closing Timeline',
    steps: [
      { type: 'output', status: 'completed', label: 'Output', time: '2 steps' },
    ],
    icon: Clock,
  },
  {
    id: 'chronology-events',
    title: 'Extract Chronology of Key Events',
    steps: [
      { type: 'review', status: 'completed', label: 'Review', time: '3 steps' },
    ],
    icon: CheckCircle,
  },
  {
    id: 'stock-purchase-terms',
    title: 'Extract Terms from Stock Purchase Agreements',
    steps: [
      { type: 'output', status: 'completed', label: 'Output', time: '2 steps' },
    ],
    icon: FileText,
  },
];

const getStepColor = (type: string, status: string) => {
  if (status === 'completed') {
    switch (type) {
      case 'draft': return 'bg-blue-100 text-blue-700';
      case 'output': return 'bg-green-100 text-green-700';
      case 'review': return 'bg-yellow-100 text-yellow-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  }
  return 'bg-gray-100 text-gray-500';
};

export const RecommendedWorkflows = () => {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-medium text-foreground">Recommended workflows</h3>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" className="gap-2">
            <Search className="h-4 w-4" />
            Search
          </Button>
          <Button variant="ghost" size="sm">
            View all
          </Button>
        </div>
      </div>

      {/* Workflow Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {workflows.map((workflow) => (
          <Card key={workflow.id} className="cursor-pointer hover:shadow-md transition-shadow">
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2">
                  <workflow.icon className="h-4 w-4 text-muted-foreground" />
                </div>
                <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                  <MoreHorizontal className="h-3 w-3" />
                </Button>
              </div>
              <CardTitle className="text-sm font-medium leading-tight">
                {workflow.title}
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="space-y-2">
                {workflow.steps.map((step, index) => (
                  <div key={index} className="flex items-center gap-2">
                    {step.status === 'completed' ? (
                      <CheckCircle className="h-3 w-3 text-green-600" />
                    ) : (
                      <Circle className="h-3 w-3 text-gray-400" />
                    )}
                    <Badge 
                      variant="secondary" 
                      className={`text-xs ${getStepColor(step.type, step.status)}`}
                    >
                      {step.label}
                    </Badge>
                    <span className="text-xs text-muted-foreground">{step.time}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};