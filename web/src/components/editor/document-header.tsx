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

interface DocumentHeaderProps {
  document: Document;
  provider: HocuspocusProvider | null;
  currentUser?: any;
  onTitleChange?: (newTitle: string) => void;
}

export function DocumentHeader({ document, provider, currentUser, onTitleChange }: DocumentHeaderProps) {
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

  return (
    <>
      <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="sm" className="h-7 w-7 p-0">
          <MoreVertical className="h-3 w-3" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuItem onClick={() => setShowShareDialog(true)}>
          <Share className="h-4 w-4 mr-2" />
          Share
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={() => printButtonRef.current?.click()}>
          <Download className="h-4 w-4 mr-2" />
          Download
        </DropdownMenuItem>
        <DropdownMenuItem onClick={handleCopy}>
          <Copy className="h-4 w-4 mr-2" />
          Make a copy
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={handlePageSetup}>
          <FileText className="h-4 w-4 mr-2" />
          Page setup
        </DropdownMenuItem>

        {/* Mobile-only formatting options */}
        <div className="sm:hidden">
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={editorActions.toggleStrikethrough}>
            <Strikethrough className="h-4 w-4 mr-2" />
            <span className={formatState.isStrikethrough ? "font-medium" : ""}>Strikethrough</span>
          </DropdownMenuItem>
          <DropdownMenuItem onClick={editorActions.toggleBlockquote}>
            <Quote className="h-4 w-4 mr-2" />
            <span className={formatState.isBlockquote ? "font-medium" : ""}>Quote</span>
          </DropdownMenuItem>
          <DropdownMenuItem onClick={editorActions.toggleCode}>
            <Code className="h-4 w-4 mr-2" />
            <span className={formatState.isCode ? "font-medium" : ""}>Code</span>
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={editorActions.insertTable}>
            <svg className="h-4 w-4 mr-2" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="3" width="18" height="18" rx="2" />
              <path d="M3 9h18" />
              <path d="M3 15h18" />
              <path d="M9 3v18" />
              <path d="M15 3v18" />
            </svg>
            Insert Table
          </DropdownMenuItem>
        </div>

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
{/* 
    <PageSetup
      open={showPageSetup}
      onOpenChange={setShowPageSetup}
    />
 */}
    {/* Hidden PrintButton for reusing functionality */}
    {/* <div style={{ display: 'none' }}>
      <PrintButton ref={printButtonRef} />
    </div> */}
    </>
  );
}