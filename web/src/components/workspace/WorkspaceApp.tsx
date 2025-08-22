import { useState, useCallback } from 'react';
import { WorkspaceNavigation } from './WorkspaceNavigation';
import { WorkspaceContent } from './WorkspaceContent';
import { WorkspaceRightSidebar } from './WorkspaceRightSidebar';
import { SidebarProvider, SidebarInset } from '@/components/ui/sidebar';
import { ErrorBoundary } from '@/components/common/ErrorBoundary';

interface WorkspaceAppProps {
  chatId?: string;
}

export const WorkspaceApp = ({ chatId }: WorkspaceAppProps) => {

  return (
    <ErrorBoundary>
      <div className="flex h-screen bg-background w-full">
        <SidebarProvider>
          <WorkspaceNavigation />
          <div className="flex-1 flex">
            <ErrorBoundary>
              <WorkspaceContent 
                chatId={chatId}
              />
            </ErrorBoundary>
            <ErrorBoundary>
              <WorkspaceRightSidebar />
            </ErrorBoundary>
          </div>
        </SidebarProvider>
      </div>
    </ErrorBoundary>
  );
};