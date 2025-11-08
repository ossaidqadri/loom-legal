import React, { useState } from "react";
import { Node, mergeAttributes } from "@tiptap/core";
import { ReactNodeViewRenderer, NodeViewWrapper } from "@tiptap/react";
import { cn } from "@/lib/utils";
import {
  ContextMenu,
  ContextMenuTrigger,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuSub,
  ContextMenuSubTrigger,
  ContextMenuSubContent,
} from "@/components/ui/context-menu";
import { Trash2, Edit2 } from "lucide-react";

export interface SignatureMarkOptions {
  HTMLAttributes: Record<string, any>;
}

declare module "@tiptap/core" {
  interface Commands<ReturnType> {
    signatureMark: {
      /**
       * Insert a signature mark at the current cursor position
       */
      insertSignatureMark: (attributes: {
        id: string;
        type: "signature" | "initial";
        label?: string;
        assignedTo: { email: string; name?: string };
        status: "pending" | "signed";
        signature?: {
          id: string;
          dataUrl: string;
          signedBy: { userId: string; email: string; name: string };
          signedAt: string;
        };
      }) => ReturnType;
      /**
       * Update a signature mark by ID
       */
      updateSignatureMark: (
        id: string,
        updates: Partial<{
          status: "pending" | "signed";
          signature: {
            id: string;
            dataUrl: string;
            signedBy: { userId: string; email: string; name: string };
            signedAt: string;
          };
        }>
      ) => ReturnType;
      /**
       * Remove a signature mark by ID
       */
      removeSignatureMark: (id: string) => ReturnType;
    };
  }
}

// React component for rendering signature marks
const SignatureMarkView = ({
  node,
  editor,
  selected,
  updateAttributes,
  deleteNode,
  getPos,
  canManageMarks = false,
}: any) => {
  const { id, type, status, signature, assignedTo, label } = node.attrs;
  const isSigned = status === "signed" && signature;

  // Get pending signers from window (set by editor component)
  const pendingSigners = React.useMemo(() => {
    if (typeof window !== "undefined") {
      return (window as any).__lexaPendingSigners || [];
    }
    return [];
  }, []);

  // Check if current user can manage marks from window
  const canManageMarksFromWindow = React.useMemo(() => {
    if (typeof window !== "undefined") {
      return (window as any).__lexaCanManageMarks !== false;
    }
    return false;
  }, []);

  // Use window value if canManageMarks prop not explicitly provided
  const effectiveCanManageMarks = canManageMarks !== false ? canManageMarks : canManageMarksFromWindow;

  const handleClick = React.useCallback(() => {
    if (typeof window !== "undefined") {
      window.dispatchEvent(
        new CustomEvent("signature-mark-click", {
          detail: { markId: id },
        })
      );
    }
  }, [id]);

  const handleDelete = React.useCallback(() => {
    deleteNode();
  }, [deleteNode]);

  const handleReassign = React.useCallback((newEmail: string) => {
    updateAttributes({
      assignedTo: { email: newEmail },
    });
  }, [updateAttributes]);

  const handleChangeType = React.useCallback((newType: "signature" | "initial") => {
    updateAttributes({
      type: newType,
    });
  }, [updateAttributes]);

  const markContent = isSigned && signature ? (
    // Signed state - show signature image thumbnail
    <span
      className={cn(
        "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold transition-all cursor-move select-none hover:shadow-md align-middle",
        "bg-gradient-to-r from-green-100 to-green-50 text-green-900 border border-green-400 shadow-sm"
      )}
      onClick={handleClick}
      title={`Signed by ${signature.signedBy.name}`}
    >
      <img
        src={signature.dataUrl}
        alt="Signature"
        className="h-4 object-contain align-middle"
        style={{ maxWidth: "50px" }}
      />
      <span className="text-sm font-bold leading-none">✓</span>
    </span>
  ) : (
    // Pending state - show placeholder badge
    <span
      className={cn(
        "inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-semibold transition-all cursor-move select-none hover:shadow-md",
        assignedTo?.email === "unassigned"
          ? "bg-gray-100 text-gray-700 border border-gray-400 hover:bg-gray-150 hover:border-gray-500"
          : "bg-gradient-to-r from-blue-100 to-blue-50 text-blue-900 border border-blue-400 hover:from-blue-200 hover:to-blue-100 shadow-sm"
      )}
      onClick={handleClick}
      title={
        assignedTo?.email === "unassigned"
          ? "Unassigned signature"
          : `Pending signature from ${assignedTo?.email}`
      }
    >
      <span
        className={cn(
          "font-bold text-xs px-2 rounded bg-opacity-60",
          assignedTo?.email === "unassigned"
            ? "bg-gray-200"
            : "bg-blue-200"
        )}
      >
        {type === "signature" ? "Signature" : "Initial"}
      </span>
      {label && <span className="text-xs font-medium">{label}</span>}
      {assignedTo?.email !== "unassigned" && (
        <span className="text-xs opacity-75 font-normal">
          ({assignedTo?.email})
        </span>
      )}
    </span>
  );

  const wrappedContent = (
    <NodeViewWrapper
      className="inline"
      contentEditable={false}
    >
      <ContextMenu>
        <ContextMenuTrigger asChild disabled={!effectiveCanManageMarks}>
          {markContent}
        </ContextMenuTrigger>
      {effectiveCanManageMarks && (
      <ContextMenuContent>
        <ContextMenuSub>
          <ContextMenuSubTrigger>
            <Edit2 className="w-3 h-3 mr-2" />
            Type
          </ContextMenuSubTrigger>
          <ContextMenuSubContent>
            <ContextMenuItem
              onClick={() => handleChangeType("signature")}
              className={type === "signature" ? "bg-accent" : ""}
            >
              {type === "signature" && "✓ "}Signature
            </ContextMenuItem>
            <ContextMenuItem
              onClick={() => handleChangeType("initial")}
              className={type === "initial" ? "bg-accent" : ""}
            >
              {type === "initial" && "✓ "}Initial
            </ContextMenuItem>
          </ContextMenuSubContent>
        </ContextMenuSub>
        <ContextMenuSeparator />
        <ContextMenuSub>
          <ContextMenuSubTrigger>
            Reassign
          </ContextMenuSubTrigger>
          <ContextMenuSubContent>
            <ContextMenuItem onClick={() => handleReassign("unassigned")}>
              Unassigned
            </ContextMenuItem>
            {pendingSigners.length > 0 && (
              <>
                <ContextMenuSeparator />
                {pendingSigners.map((signer: any) => (
                  <ContextMenuItem
                    key={signer.id}
                    onClick={() => handleReassign(signer.email)}
                  >
                    {signer.email}
                  </ContextMenuItem>
                ))}
              </>
            )}
          </ContextMenuSubContent>
        </ContextMenuSub>
        <ContextMenuSeparator />
        <ContextMenuItem onClick={handleDelete} className="text-red-600">
          <Trash2 className="w-3 h-3 mr-2" />
          Delete
        </ContextMenuItem>
      </ContextMenuContent>
      )}
    </ContextMenu>
    </NodeViewWrapper>
  );

  return wrappedContent;
};

export const SignatureMark = Node.create<SignatureMarkOptions>({
  name: "signatureMark",
  group: "inline",
  inline: true,
  atom: true,
  selectable: true,
  draggable: true,

  addOptions() {
    return {
      HTMLAttributes: {},
    };
  },

  addAttributes() {
    return {
      id: {
        default: null,
        parseHTML: (element) => element.getAttribute("data-mark-id"),
        renderHTML: (attributes) => ({
          "data-mark-id": attributes.id,
        }),
      },
      type: {
        default: "signature",
        parseHTML: (element) =>
          (element.getAttribute("data-mark-type") as "signature" | "initial") ||
          "signature",
        renderHTML: (attributes) => ({
          "data-mark-type": attributes.type,
        }),
      },
      label: {
        default: null,
        parseHTML: (element) => element.getAttribute("data-mark-label"),
        renderHTML: (attributes) => ({
          "data-mark-label": attributes.label,
        }),
      },
      assignedTo: {
        default: { email: "unassigned" },
        parseHTML: (element) => {
          const email = element.getAttribute("data-assigned-email") || "unassigned";
          const name = element.getAttribute("data-assigned-name");
          return { email, name };
        },
        renderHTML: (attributes) => ({
          "data-assigned-email": attributes.assignedTo?.email,
          "data-assigned-name": attributes.assignedTo?.name,
        }),
      },
      status: {
        default: "pending",
        parseHTML: (element) =>
          (element.getAttribute("data-mark-status") as "pending" | "signed") ||
          "pending",
        renderHTML: (attributes) => ({
          "data-mark-status": attributes.status,
        }),
      },
      signature: {
        default: null,
        parseHTML: (element) => {
          const dataUrl = element.getAttribute("data-signature-url");
          const signedBy = element.getAttribute("data-signed-by");
          const signedAt = element.getAttribute("data-signed-at");

          if (!dataUrl || !signedBy) return null;

          return {
            id: element.getAttribute("data-signature-id"),
            dataUrl,
            signedBy: JSON.parse(signedBy),
            signedAt,
          };
        },
        renderHTML: (attributes) => {
          if (!attributes.signature) return {};
          const { signature } = attributes;
          return {
            "data-signature-id": signature.id,
            "data-signature-url": signature.dataUrl,
            "data-signed-by": JSON.stringify(signature.signedBy),
            "data-signed-at": signature.signedAt,
          };
        },
      },
    };
  },

  parseHTML() {
    return [
      {
        tag: "span[data-signature-mark]",
      },
    ];
  },

  renderHTML({ node }) {
    return [
      "span",
      mergeAttributes({
        "data-signature-mark": "true",
        "data-mark-id": node.attrs.id,
        "data-mark-type": node.attrs.type,
        "data-mark-status": node.attrs.status,
        "data-assigned-email": node.attrs.assignedTo?.email,
      }),
    ];
  },

  addCommands() {
    return {
      insertSignatureMark:
        (attributes) =>
        ({ commands }) => {
          return commands.insertContent({
            type: this.name,
            attrs: attributes,
          });
        },

      updateSignatureMark:
        (id, updates) =>
        ({ tr, dispatch }) => {
          const { doc } = tr;
          let found = false;

          doc.nodesBetween(0, doc.content.size, (node, pos) => {
            if (node.type.name === this.name && node.attrs.id === id) {
              found = true;

              if (dispatch) {
                const newAttrs = {
                  ...node.attrs,
                  ...updates,
                };

                tr.setNodeMarkup(pos, null, newAttrs);
              }

              return false;
            }
          });

          return found;
        },

      removeSignatureMark:
        (id) =>
        ({ tr, dispatch }) => {
          const { doc } = tr;
          let found = false;

          doc.nodesBetween(0, doc.content.size, (node, pos) => {
            if (node.type.name === this.name && node.attrs.id === id) {
              found = true;

              if (dispatch) {
                tr.delete(pos, pos + node.nodeSize);
              }

              return false;
            }
          });

          return found;
        },
    };
  },

  addKeyboardShortcuts() {
    return {
      // Delete signature mark when pressing backspace on it
      Backspace: ({ editor }) => {
        const { selection } = editor.state;
        const { $anchor } = selection;

        // Check if we're just after a signature mark
        if ($anchor.nodeBefore?.type.name === "signatureMark") {
          const markId = $anchor.nodeBefore.attrs.id;
          return editor.commands.removeSignatureMark(markId);
        }

        return false;
      },
    };
  },

  addNodeView() {
    return ReactNodeViewRenderer(SignatureMarkView);
  },
});

// Fallback helper
function cnLocal(...classes: (string | boolean | undefined | null)[]): string {
  return classes.filter(Boolean).join(" ");
}
