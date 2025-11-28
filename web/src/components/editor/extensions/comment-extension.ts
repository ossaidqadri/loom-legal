import { Extension } from "@tiptap/core";
import { CommentMark } from "./comment-mark";
import { createCommentPlugin } from "./comment-plugin";

interface CommentExtensionOptions {
  documentId: string;
  onCommentClick: (commentId: string) => void;
  onOpenSidebar: () => void;
}

// Main Comment Extension that combines the mark and the plugin
export const CommentExtension = Extension.create<CommentExtensionOptions>({
  name: "commentExtension",

  addOptions() {
    return {
      documentId: "",
      onCommentClick: () => {},
      onOpenSidebar: () => {},
    };
  },

  addExtensions() {
    return [CommentMark];
  },

  addProseMirrorPlugins() {
    return [
      createCommentPlugin(
        this.options.onCommentClick,
        this.options.onOpenSidebar,
      ),
    ];
  },
});

// Helper function to add a comment mark to the current selection
export const addCommentMarkToSelection = (
  editor: any,
  commentData: {
    commentId: string;
    content: string;
    authorName: string;
    authorEmail: string;
    resolved: boolean;
  },
) => {
  const { from, to } = editor.state.selection;

  if (from === to) return false; // Nothing selected

  editor.chain().setCommentMark(commentData).run();

  return true;
};

// Helper function to remove a comment mark
export const removeCommentMark = (editor: any) => {
  editor.chain().unsetCommentMark().run();
};
