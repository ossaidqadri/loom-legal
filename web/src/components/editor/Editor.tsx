import React, { useEffect, useState } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import { StarterKit } from '@tiptap/starter-kit';
import { Collaboration } from '@tiptap/extension-collaboration';
import { CollaborationCursor } from '@tiptap/extension-collaboration-cursor';
import { Placeholder } from '@tiptap/extension-placeholder';
import * as Y from 'yjs';
import { WebsocketProvider } from 'y-websocket';
import { useStore } from '@nanostores/react';
import { editorInstance, collaborationState, editorUIState, aiPromptState } from '@/state/editor';
import { Toolbar } from './toolbar';
import { AIPrompt } from './ai-prompt';

interface EditorProps {
  documentId: string;
  websocketUrl?: string;
  className?: string;
}

const Editor: React.FC<EditorProps> = ({ 
  documentId, 
  websocketUrl = 'ws://localhost:1234',
  className = '' 
}) => {
  const [yDoc] = useState(() => new Y.Doc());
  const [provider, setProvider] = useState<WebsocketProvider | null>(null);
  const [isProviderReady, setIsProviderReady] = useState(false);
  const promptState = useStore(aiPromptState);

  // Initialize provider first
  useEffect(() => {
    const wsProvider = new WebsocketProvider(websocketUrl, documentId, yDoc);
    setProvider(wsProvider);
    setIsProviderReady(true);

    // Update collaboration state
    collaborationState.set({
      ...collaborationState.get(),
      documentId,
      isConnected: false
    });

    wsProvider.on('status', (event: any) => {
      collaborationState.set({
        ...collaborationState.get(),
        isConnected: event.status === 'connected'
      });
    });

    return () => {
      wsProvider.destroy();
      setIsProviderReady(false);
    };
  }, [documentId, websocketUrl, yDoc]);

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        history: false, // Important: disable history for collaboration
      }),
      Collaboration.configure({
        document: yDoc,
      }),
      // Only add CollaborationCursor when provider is ready
      ...(provider ? [
        CollaborationCursor.configure({
          provider: provider,
          user: {
            name: `User ${Math.random().toString(36).substr(2, 5)}`,
            color: `#${Math.floor(Math.random()*16777215).toString(16)}`,
          },
        })
      ] : []),
      Placeholder.configure({
        placeholder: 'Start writing your document...',
      }),
    ],
    content: '',
    editorProps: {
      attributes: {
        class: 'prose prose-lg max-w-none focus:outline-none min-h-screen p-8',
        style: 'counter-reset: page;'
      },
      handleKeyDown: (view, event) => {
        // Trigger AI prompt with Cmd/Ctrl + K
        if ((event.metaKey || event.ctrlKey) && event.key === 'k') {
          event.preventDefault();
          const selectedText = view.state.doc.textBetween(
            view.state.selection.from,
            view.state.selection.to
          );
          
          aiPromptState.set({
            ...promptState,
            isOpen: true,
            selectedText: selectedText.trim(),
            prompt: ''
          });
          return true;
        }
        return false;
      }
    },
    onUpdate: ({ editor }) => {
      const wordCount = editor.storage.characterCount?.words() || 0;
      const characterCount = editor.storage.characterCount?.characters() || 0;
      
      editorUIState.set({
        ...editorUIState.get(),
        wordCount,
        characterCount
      });
    },
  }, [provider]);

  useEffect(() => {
    // Initialize WebSocket provider for collaboration
    const wsProvider = new WebsocketProvider(websocketUrl, documentId, yDoc);
    setProvider(wsProvider);

    // Update collaboration state
    collaborationState.set({
      ...collaborationState.get(),
      documentId,
      isConnected: false
    });

    wsProvider.on('status', (event: any) => {
      collaborationState.set({
        ...collaborationState.get(),
        isConnected: event.status === 'connected'
      });
    });

    return () => {
      wsProvider.destroy();
    };

  }, [documentId, websocketUrl, yDoc]);

  useEffect(() => {
    if (editor) {
      editorInstance.set(editor);
    }
    
    return () => {
      editorInstance.set(null);
    };
  }, [editor]);

  if (!editor) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
      </div>
    );
  }

  return (
    <div className={`flex flex-col h-full ${className}`}>
      <Toolbar />
      
      <div className="flex-1 relative">
        {/* Page container with Google Docs-like styling */}
        <div className="max-w-4xl mx-auto bg-white shadow-sm min-h-full">
          {/* Page break styling */}
          <style>{`
            .ProseMirror {
              padding: 96px 96px 96px 96px !important;
              min-height: calc(11in - 192px);
              width: 8.5in;
              margin: 0 auto;
              background: white;
              box-shadow: 0 0 10px rgba(0,0,0,0.1);
            }
            
            .ProseMirror:focus {
              outline: none;
            }

            /* Page break styling */
            .ProseMirror::before {
              content: '';
              display: block;
              height: 0;
              page-break-before: always;
            }

            /* Collaboration cursor styling */
            .collaboration-cursor__caret {
              border-left: 1px solid #0D9488;
              border-right: 1px solid #0D9488;
              margin-left: -1px;
              margin-right: -1px;
              pointer-events: none;
              position: relative;
              word-break: normal;
            }

            .collaboration-cursor__label {
              background: #0D9488;
              border-radius: 3px;
              color: #FFF;
              font-size: 12px;
              font-weight: 600;
              padding: 2px 6px;
              pointer-events: none;
              position: absolute;
              top: -1.4em;
              user-select: none;
              white-space: nowrap;
            }
          `}</style>
          
          <EditorContent 
            editor={editor}
            className="focus-within:outline-none"
          />
        </div>

        {/* Status bar */}
        <div className="fixed bottom-4 right-4 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border rounded-lg px-3 py-2 text-sm text-muted-foreground">
          <div className="flex items-center gap-4">
            <span>{editorUIState.get().wordCount} words</span>
            <span>{editorUIState.get().characterCount} characters</span>
            <div className="flex items-center gap-2">
              <div 
                className={`w-2 h-2 rounded-full ${
                  collaborationState.get().isConnected ? 'bg-green-500' : 'bg-red-500'
                }`} 
              />
              <span>
                {collaborationState.get().isConnected ? 'Connected' : 'Disconnected'}
              </span>
            </div>
          </div>
        </div>
      </div>

      <AIPrompt />
    </div>
  );
};
export default Editor;