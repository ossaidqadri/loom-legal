import { useState, useCallback } from 'react';
import { WorkspaceNavigation } from './WorkspaceNavigation';
import { WorkspaceContent } from './WorkspaceContent';
import { SidebarProvider, SidebarInset } from '@/components/ui/sidebar';

interface WorkspaceAppProps {
  chatId?: string;
}

export const WorkspaceApp = ({ chatId }: WorkspaceAppProps) => {
  const [currentProject, setCurrentProject] = useState<string>('');
  const [currentMatter, setCurrentMatter] = useState<string>('');

  const handleProjectChange = useCallback((projectId: string) => {
    setCurrentProject(projectId);
  }, []);

  const handleMatterChange = useCallback((matterId: string) => {
    setCurrentMatter(matterId);
  }, []);

  return (
    <SidebarProvider
      style={
        {
          "--sidebar-width": "calc(var(--spacing) * 60)",
        } as React.CSSProperties
      }
    >
      <WorkspaceNavigation />
      <SidebarInset className="overflow-hidden">
        <WorkspaceContent 
          chatId={chatId}
          currentProject={currentProject}
          currentMatter={currentMatter}
          onProjectChange={handleProjectChange}
          onMatterChange={handleMatterChange}
        />
      </SidebarInset>
    </SidebarProvider>
  );
};