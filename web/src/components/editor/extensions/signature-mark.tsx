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
import { Tooltip, TooltipContent } from "@radix-ui/react-tooltip";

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
        }>,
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
  const effectiveCanManageMarks =
    canManageMarks !== false ? canManageMarks : canManageMarksFromWindow;

  const handleClick = React.useCallback(() => {
    if (typeof window !== "undefined") {
      window.dispatchEvent(
        new CustomEvent("signature-mark-click", {
          detail: { markId: id },
        }),
      );
    }
  }, [id]);

  const handleDelete = React.useCallback(() => {
    deleteNode();
  }, [deleteNode]);

  const handleReassign = React.useCallback(
    (newEmail: string) => {
      updateAttributes({
        assignedTo: { email: newEmail },
      });
    },
    [updateAttributes],
  );

  const handleChangeType = React.useCallback(
    (newType: "signature" | "initial") => {
      updateAttributes({
        type: newType,
      });
    },
    [updateAttributes],
  );

  const markContent =
    isSigned && signature ? (
      // Signed state - liquid glass style with signature
      <span
        className={cn(
          "mx-1 inline-block bg-muted/40 relative group overflow-hidden",
          "w-48 h-20 rounded-xl",
          "glass-button-primitive border",
          "hover:shadow-sm hover:bg-muted",
          "transition-all duration-150 cursor-pointer select-none",
        )}
        onClick={handleClick}
        title={`Signed by ${signature.signedBy.name}`}
      >
        {/* Glass reflection effect */}
        {/* <div className="absolute inset-0 bg-gradient-to-br from-white/40 via-transparent to-transparent opacity-50" /> */}

        {/* Signature image */}
        <div className="relative h-full w-full flex items-center justify-center p-3">
          <img
            src={signature.dataUrl}
            alt="Signature"
            className="h-full w-full object-contain mix-blend-darken opacity-80"
          />
        </div>

        {/* Checkmark indicator */}
        <div
          className="absolute top-2 right-2 w-5 h-5 rounded-full backdrop-blur-sm flex items-center justify-center text-white text-xs font-bold"
          style={{ backgroundColor: "var(--lexa-primary)" }}
        >
          ✓
        </div>
      </span>
    ) : (
      // Pending state - liquid glass style placeholder
      <span
        className={cn(
          "mx-1 glass-button-primitive border bg-muted/40 inline-block relative group overflow-hidden",
          "w-48 h-20 rounded-xl hover:bg-muted",
          // "border border-white/30",
          "transition-all duration-300 cursor-move select-none",
          // assignedTo?.email === "unassigned"
          //   ? "bg-gradient-to-br from-slate-400/20 via-gray-400/15 to-zinc-400/20 shadow-gray-400/20 hover:shadow-xl hover:shadow-gray-400/30"
          //   : "bg-gradient-to-br from-blue-500/20 via-cyan-400/15 to-sky-500/20 shadow-blue-500/20 hover:shadow-xl hover:shadow-blue-500/30 hover:border-white/40"
        )}
        onClick={handleClick}
        title={
          assignedTo?.email === "unassigned"
            ? "Unassigned signature"
            : `Pending signature from ${assignedTo?.email}`
        }
      >
        {/* Glass reflection effect */}
        {/* <div className="absolute inset-0 bg-gradient-to-br from-white/40 via-transparent to-transparent opacity-50" /> */}

        {/* Content */}
        <div className="relative h-full w-full flex flex-col items-center justify-center p-3 gap-1">
          {/* Type badge */}
          <span
            className={cn(
              "px-3 py-1 rounded-lg text-xs font-bold border",
              assignedTo?.email === "unassigned"
                ? "bg-neutral-600/30 text-foreground"
                : "text-white",
            )}
            style={
              assignedTo?.email !== "unassigned"
                ? { backgroundColor: "var(--lexa-primary)" }
                : {}
            }
          >
            {type === "signature" ? "Signature" : "Initial"}
          </span>

          {/* Label */}
          {label && (
            <span className="text-xs font-semibold text-gray-700">{label}</span>
          )}

          {/* Email */}
          {assignedTo?.email !== "unassigned" && (
            <span className="text-xs opacity-70 font-medium text-gray-600 truncate max-w-full px-2">
              {assignedTo?.email}
            </span>
          )}
        </div>
      </span>
    );

  const wrappedContent = (
    <NodeViewWrapper className="inline" contentEditable={false}>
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
              <ContextMenuSubTrigger>Reassign</ContextMenuSubTrigger>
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
          const email =
            element.getAttribute("data-assigned-email") || "unassigned";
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
