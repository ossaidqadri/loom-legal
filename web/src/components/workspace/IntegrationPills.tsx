import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  Search,
  BookOpen,
  FileSearch,
  Scale,
  Globe,
  Plus
} from 'lucide-react';

const integrations = [
  { 
    id: 'document-search', 
    name: 'Document Search', 
    icon: FileSearch, 
    color: 'bg-blue-100 text-blue-700 hover:bg-blue-200',
    available: true
  },
  { 
    id: 'legal-research', 
    name: 'Legal Research', 
    icon: BookOpen, 
    color: 'bg-red-100 text-red-700 hover:bg-red-200',
    available: true
  },
  { 
    id: 'web-search', 
    name: 'Web search', 
    icon: Globe, 
    color: 'bg-gray-100 text-gray-700 hover:bg-gray-200',
    available: true
  },
  { 
    id: 'case-database', 
    name: 'Case Database', 
    icon: Scale, 
    color: 'bg-green-100 text-green-700 hover:bg-green-200',
    available: true
  },
];

const activeProjects = [
  { id: 'smith-johnson', name: 'Smith vs. Johnson' },
  { id: 'techcorp-merger', name: 'TechCorp Merger' },
];

export const IntegrationPills = () => {
  return (
    <div className="space-y-4">
      {/* Integration Tools */}
      <div className="flex flex-wrap justify-center gap-3">
        {integrations.map((integration) => (
          <Button
            key={integration.id}
            variant="outline"
            size="sm"
            className={`gap-2 ${integration.color} border-0`}
          >
            <integration.icon className="h-4 w-4" />
            {integration.name}
            <Plus className="h-3 w-3" />
          </Button>
        ))}
      </div>

      {/* Active Projects */}
      <div className="flex flex-wrap justify-center gap-3">
        {activeProjects.map((project) => (
          <Badge
            key={project.id}
            variant="secondary"
            className="gap-2 py-1.5 px-3 bg-gray-100 text-gray-700 hover:bg-gray-200 cursor-pointer"
          >
            <FileSearch className="h-3 w-3" />
            {project.name}
            <Plus className="h-3 w-3" />
          </Badge>
        ))}
      </div>
    </div>
  );
};