import { Node, mergeAttributes } from "@tiptap/core";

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

export const SignatureMark = Node.create<SignatureMarkOptions>({
  name: "signatureMark",
  group: "inline",
  inline: true,
  atom: true,
  selectable: true,
  draggable: false,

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
    const { id, type, status, signature, assignedTo, label } = node.attrs;
    const isSigned = status === "signed" && signature;

    return [
      "span",
      mergeAttributes(this.options.HTMLAttributes, {
        "data-signature-mark": "true",
        "data-mark-id": id,
        "data-mark-type": type,
        "data-mark-status": status,
        "data-assigned-email": assignedTo?.email,
        class: cn(
          "inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-semibold transition-all cursor-pointer select-none hover:shadow-md",
          isSigned
            ? "bg-gradient-to-r from-green-100 to-green-50 text-green-900 border border-green-400 shadow-sm"
            : assignedTo?.email === "unassigned"
              ? "bg-gray-100 text-gray-700 border border-gray-400 hover:bg-gray-150 hover:border-gray-500"
              : "bg-gradient-to-r from-blue-100 to-blue-50 text-blue-900 border border-blue-400 hover:from-blue-200 hover:to-blue-100 shadow-sm"
        ),
        style: "display: inline-flex; line-height: 1.2; vertical-align: middle; margin: 0 2px;",
      }),
      [
        "span",
        {
          class: cn(
            "font-bold text-xs px-1 rounded",
            isSigned
              ? "bg-green-200/60"
              : assignedTo?.email === "unassigned"
                ? "bg-gray-200/60"
                : "bg-blue-200/60"
          )
        },
        type === "signature" ? "S" : "I",
      ],
      label ? ["span", { class: "text-xs font-medium" }, label] : "",
      !isSigned && assignedTo?.email !== "unassigned"
        ? ["span", { class: "text-xs opacity-75 font-normal" }, `(${assignedTo?.email})`]
        : "",
      isSigned && signature
        ? [
            "img",
            {
              src: signature.dataUrl,
              alt: "Signature",
              class: "h-5 object-contain",
              title: `Signed by ${signature.signedBy.name} on ${new Date(signature.signedAt).toLocaleDateString()}`,
              style: "display: inline; max-width: 50px;"
            }
          ]
        : isSigned ? ["span", { class: "text-sm font-bold" }, "✓"] : "",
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
});

// Helper function for className merging (fallback if not imported)
function cn(...classes: (string | boolean | undefined | null)[]): string {
  return classes.filter(Boolean).join(" ");
}
