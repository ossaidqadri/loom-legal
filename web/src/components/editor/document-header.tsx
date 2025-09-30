import React, { useState, useEffect, useRef } from 'react';
import { useStore } from '@nanostores/react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  MoreHorizontal,
  Share,
  Users,
  Settings,
  Download,
  Copy,
  Star,
  StarOff,
  FileText,
  Printer,
  Bold,
  Italic,
  Underline as UnderlineIcon,
  Strikethrough,
  Quote,
  Code,
  List,
  ListOrdered,
  MoreVertical
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useCloudStore } from "@/hooks/use-cloudstore";
import type { Document } from '@shared-types';
import type { HocuspocusProvider } from "@hocuspocus/provider";
import { editorActions, editorFormatState, editorInstance, pageSettingsState } from '@/state/editor';
import { computed } from "nanostores";
import { PageSetup } from './page-setup';
import { PrintButton } from './print-button';
import { ShareDialog } from './share-dialog';
import {
  type PageSettings,
  type PageSizeId,
  type Orientation
} from '@/lib/page-config';
import type { DocumentPermissions } from '@/hooks/use-document-permissions';

interface DocumentHeaderProps {
  document: Document;
  provider: HocuspocusProvider | null;
  currentUser?: any;
  onTitleChange?: (newTitle: string) => void;
  permissions?: DocumentPermissions;
}

export function DocumentHeader({ document, provider, currentUser, onTitleChange, permissions }: DocumentHeaderProps) {
  const formatState = useStore(computed(editorFormatState, state => state));
  const editor = useStore(editorInstance);
  const pageSettings = useStore(pageSettingsState);
  const { updateDocument, duplicateDocument } = useCloudStore();

  const [showShareDialog, setShowShareDialog] = useState(false);
  const printButtonRef = useRef<HTMLButtonElement>(null);

  const getCurrentPageSettings = (): PageSettings => ({
    pageSize: pageSettings.pageSize as PageSizeId,
    orientation: pageSettings.orientation as Orientation,
    margins: {
      top: pageSettings.marginTop,
      right: pageSettings.marginRight,
      bottom: pageSettings.marginBottom,
      left: pageSettings.marginLeft,
    },
    customDimensions: pageSettings.pageSize === 'custom' ? {
      width: pageSettings.customWidth,
      height: pageSettings.customHeight,
    } : undefined
  });


  const [showPageSetup, setShowPageSetup] = useState(false);

  const handlePageSetup = () => {
    setShowPageSetup(true);
  };


  const handleCopy = async () => {
    try {
      const newId = await duplicateDocument(document._id);
      if (newId) {
        // Open copied document in new tab
        window.open(`/document/${newId}`, '_blank');
      }
    } catch (error) {
      console.error('Failed to copy document:', error);
    }
  };

  const getRoleDisplay = () => {
    if (!permissions?.accessLevel) return null;

    const roleConfig = {
      owner: {
        label: 'Owner',
        bgColor: 'bg-purple-100',
        textColor: 'text-purple-700',
        borderColor: 'border-purple-200',
        dotColor: 'bg-purple-500',
        tooltip: 'Full access - Can edit, share, and delete'
      },
      editor: {
        label: 'Editor',
        bgColor: 'bg-blue-100',
        textColor: 'text-blue-700',
        borderColor: 'border-blue-200',
        dotColor: 'bg-blue-500',
        tooltip: 'Can edit and comment'
      },
      viewer: {
        label: 'Viewer',
        bgColor: 'bg-gray-100',
        textColor: 'text-gray-700',
        borderColor: 'border-gray-200',
        dotColor: 'bg-gray-500',
        tooltip: 'Read-only access with commenting'
      },
      signer: {
        label: 'Signer',
        bgColor: 'bg-green-100',
        textColor: 'text-green-700',
        borderColor: 'border-green-200',
        dotColor: 'bg-green-500',
        tooltip: 'Can view and sign document'
      },
    };

    const config = roleConfig[permissions.accessLevel];
    if (!config) return null;

    return (
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${config.bgColor} ${config.textColor} ${config.borderColor} cursor-help`}>
              <div className={`w-1.5 h-1.5 rounded-full ${config.dotColor}`} />
              {config.label}
            </div>
          </TooltipTrigger>
          <TooltipContent>
            <p>{config.tooltip}</p>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    );
  };

  return (
    <>
      {getRoleDisplay()}

      <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="sm" className="h-7 w-7 p-0">
          <MoreVertical className="h-3 w-3" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        {permissions?.canShare && (
          <>
            <DropdownMenuItem onClick={() => setShowShareDialog(true)}>
              <Share className="h-4 w-4 mr-2" />
              Share
            </DropdownMenuItem>
            <DropdownMenuSeparator />
          </>
        )}
        {permissions?.canDownload && (
          <DropdownMenuItem onClick={() => printButtonRef.current?.click()}>
            <Download className="h-4 w-4 mr-2" />
            Download
          </DropdownMenuItem>
        )}
        <DropdownMenuItem onClick={handleCopy}>
          <Copy className="h-4 w-4 mr-2" />
          Make a copy
        </DropdownMenuItem>
        {permissions?.canEdit && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={handlePageSetup}>
              <FileText className="h-4 w-4 mr-2" />
              Page setup
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={editorActions.toggleBlockquote}>
              <Quote className="h-4 w-4 mr-2" />
              <span className={formatState.isBlockquote ? "font-medium" : ""}>Blockquote</span>
            </DropdownMenuItem>
            <DropdownMenuItem onClick={editorActions.toggleCode}>
              <Code className="h-4 w-4 mr-2" />
              <span className={formatState.isCode ? "font-medium" : ""}>Code</span>
            </DropdownMenuItem>
          </>
        )}
        <DropdownMenuSeparator />
        <DropdownMenuItem>
          <Star className="h-4 w-4 mr-2" />
          Add to starred
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>

    <ShareDialog
      open={showShareDialog}
      onOpenChange={setShowShareDialog}
      document={document}
    />

    {/* Hidden PrintButton for reusing functionality */}
    <div style={{ display: 'none' }}>
      <PrintButton ref={printButtonRef} />
    </div>
    </>
  );
}