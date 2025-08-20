import React from 'react';
import { useStore } from '@nanostores/react';
import { editorInstance, aiPromptState } from '@/state/editor';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import {
  Bold,
  Italic,
  Underline,
  List,
  ListOrdered,
  Quote,
  Undo,
  Redo,
  Sparkles,
  Type,
  AlignLeft,
  AlignCenter,
  AlignRight,
  FileText,
  Table
} from 'lucide-react';

export const Toolbar: React.FC = () => {
  const editor = useStore(editorInstance);
  const promptState = useStore(aiPromptState);

  if (!editor) return null;

  const openAIPrompt = () => {
    const selectedText = editor.state.doc.textBetween(
      editor.state.selection.from,
      editor.state.selection.to
    );
    
    aiPromptState.set({
      ...promptState,
      isOpen: true,
      selectedText: selectedText.trim(),
      prompt: ''
    });
  };

  const toolbarButtons = [
    {
      icon: Undo,
      action: () => editor.chain().focus().undo().run(),
      isActive: false,
      isDisabled: !editor.can().undo(),
      label: 'Undo'
    },
    {
      icon: Redo,
      action: () => editor.chain().focus().redo().run(),
      isActive: false,
      isDisabled: !editor.can().redo(),
      label: 'Redo'
    },
    'separator',
    {
      icon: FileText,
      action: () => (editor as any).chain().focus().insertPageBreak().run(),
      isActive: false,
      isDisabled: false,
      label: 'Page Break (Cmd+Enter)',
      className: 'text-blue-600 hover:text-blue-700'
    },
    {
      icon: Table,
      action: () => (editor as any).chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run(),
      isActive: false,
      isDisabled: false,
      label: 'Insert Table',
      className: 'text-green-600 hover:text-green-700'
    },
    'separator',
    {
      icon: Bold,
      action: () => editor.chain().focus().toggleBold().run(),
      isActive: editor.isActive('bold'),
      isDisabled: false,
      label: 'Bold'
    },
    {
      icon: Italic,
      action: () => editor.chain().focus().toggleItalic().run(),
      isActive: editor.isActive('italic'),
      isDisabled: false,
      label: 'Italic'
    },
    {
      icon: Underline,
      action: () => editor.chain().focus().toggleUnderline().run(),
      isActive: editor.isActive('underline'),
      isDisabled: false,
      label: 'Underline'
    },
    'separator',
    {
      icon: List,
      action: () => editor.chain().focus().toggleBulletList().run(),
      isActive: editor.isActive('bulletList'),
      isDisabled: false,
      label: 'Bullet List'
    },
    {
      icon: ListOrdered,
      action: () => editor.chain().focus().toggleOrderedList().run(),
      isActive: editor.isActive('orderedList'),
      isDisabled: false,
      label: 'Ordered List'
    },
    {
      icon: Quote,
      action: () => editor.chain().focus().toggleBlockquote().run(),
      isActive: editor.isActive('blockquote'),
      isDisabled: false,
      label: 'Quote'
    },
    'separator',
    {
      icon: Sparkles,
      action: openAIPrompt,
      isActive: false,
      isDisabled: false,
      label: 'AI Assistant',
      className: 'text-purple-600 hover:text-purple-700'
    }
  ];

  return (
    <div className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-40">
      <div className="flex items-center gap-1 p-2">
        {toolbarButtons.map((button, index) => {
          if (button === 'separator') {
            return <Separator key={index} orientation="vertical" className="h-6" />;
          }

          const Icon = button.icon;
          return (
            <Button
              key={index}
              variant={button.isActive ? 'default' : 'ghost'}
              size="sm"
              onClick={button.action}
              disabled={button.isDisabled}
              className={`h-8 w-8 p-0 ${button.className || ''}`}
              title={button.label}
            >
              <Icon className="h-4 w-4" />
            </Button>
          );
        })}
      </div>
    </div>
  );
};