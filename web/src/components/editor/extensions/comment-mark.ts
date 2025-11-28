import { Mark, mergeAttributes } from "@tiptap/core";

export interface CommentOptions {
  HTMLAttributes: Record<string, any>;
}

declare module "@tiptap/core" {
  interface Commands<ReturnType> {
    commentMark: {
      setCommentMark: (attributes: {
        commentId: string;
        content: string;
        authorName: string;
        authorEmail: string;
        resolved: boolean;
      }) => ReturnType;
      unsetCommentMark: () => ReturnType;
    };
  }
}

export const CommentMark = Mark.create<CommentOptions>({
  name: "commentMark",

  addOptions() {
    return {
      HTMLAttributes: {
        class: "comment-mark",
      },
    };
  },

  addAttributes() {
    return {
      commentId: {
        default: null,
        parseHTML: (element) => element.getAttribute("data-comment-id"),
        renderHTML: (attributes) => ({
          "data-comment-id": attributes.commentId,
        }),
      },
      content: {
        default: null,
        parseHTML: (element) => element.getAttribute("data-comment-content"),
        renderHTML: (attributes) => ({
          "data-comment-content": attributes.content,
        }),
      },
      authorName: {
        default: null,
        parseHTML: (element) => element.getAttribute("data-author-name"),
        renderHTML: (attributes) => ({
          "data-author-name": attributes.authorName,
        }),
      },
      authorEmail: {
        default: null,
        parseHTML: (element) => element.getAttribute("data-author-email"),
        renderHTML: (attributes) => ({
          "data-author-email": attributes.authorEmail,
        }),
      },
      resolved: {
        default: false,
        parseHTML: (element) =>
          element.getAttribute("data-resolved") === "true",
        renderHTML: (attributes) => ({
          "data-resolved": attributes.resolved?.toString(),
        }),
      },
    };
  },

  parseHTML() {
    return [
      {
        tag: "span[data-comment-mark]",
      },
    ];
  },

  renderHTML({ HTMLAttributes }) {
    return [
      "span",
      mergeAttributes(this.options.HTMLAttributes, HTMLAttributes, {
        "data-comment-mark": "true",
        class: `comment-mark-indicator ${HTMLAttributes.resolved ? "comment-resolved" : "comment-unresolved"}`,
      }),
      0,
    ];
  },

  addCommands() {
    return {
      setCommentMark:
        (attributes) =>
        ({ commands }) => {
          return commands.setMark(this.name, attributes);
        },
      unsetCommentMark:
        () =>
        ({ commands }) => {
          return commands.unsetMark(this.name);
        },
    };
  },
});
