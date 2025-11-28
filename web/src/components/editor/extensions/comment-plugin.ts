import { Plugin, PluginKey } from "prosemirror-state";
import { Decoration, DecorationSet } from "prosemirror-view";
import { Node } from "prosemirror-model";

// ProseMirror plugin to handle comment mark decorations and interactions
export function createCommentPlugin(
  onCommentClick: (commentId: string) => void,
  onOpenSidebar: () => void,
) {
  return new Plugin({
    key: new PluginKey("comment-marks"),
    state: {
      init(_, { doc }) {
        return findCommentMarks(doc);
      },
      apply(tr, oldState) {
        return tr.docChanged ? findCommentMarks(tr.doc) : oldState;
      },
    },
    props: {
      decorations(state) {
        return this.getState(state);
      },
    },
    view(editorView) {
      // Add event handlers to the editor view
      const handleMouseEnter = (e: Event) => {
        const target = e.target as HTMLElement;
        const commentMark = target.closest("[data-comment-id]");

        if (commentMark) {
          const content = commentMark.getAttribute("data-comment-content");
          const authorName = commentMark.getAttribute("data-author-name");
          if (content && authorName) {
            commentMark.title = `Comment by ${authorName}: ${content}`;
          }
        }
      };

      const handleClick = (e: Event) => {
        const target = e.target as HTMLElement;
        const commentMark = target.closest("[data-comment-id]");

        if (commentMark) {
          e.preventDefault();
          e.stopPropagation();
          const commentId = commentMark.getAttribute("data-comment-id");
          if (commentId) {
            onCommentClick(commentId);
            onOpenSidebar();
          }
        }
      };

      editorView.dom.addEventListener("click", handleClick);
      editorView.dom.addEventListener("mouseenter", handleMouseEnter);

      return {
        destroy: () => {
          editorView.dom.removeEventListener("click", handleClick);
          editorView.dom.removeEventListener("mouseenter", handleMouseEnter);
        },
      };
    },
  });
}

function findCommentMarks(doc: Node) {
  const decorations: Decoration[] = [];

  doc.descendants((node, pos) => {
    if (node.isText) {
      // Only add decorations to text nodes
      node.marks.forEach((mark) => {
        if (mark.type.name === "commentMark" && mark.attrs.commentId) {
          // Create a decoration for the comment mark with special class and attributes
          const decoration = Decoration.inline(pos, pos + node.nodeSize, {
            class: `comment-mark-indicator ${mark.attrs.resolved ? "comment-resolved" : "comment-unresolved"}`,
            "data-comment-id": mark.attrs.commentId,
            "data-comment-content": mark.attrs.content,
            "data-author-name": mark.attrs.authorName,
            "data-author-email": mark.attrs.authorEmail,
            "data-resolved": mark.attrs.resolved,
            style:
              "text-decoration: underline dotted #3b82f6; text-underline-position: under;",
          });

          decorations.push(decoration);
        }
      });
    }
  });

  return DecorationSet.create(doc, decorations);
}
