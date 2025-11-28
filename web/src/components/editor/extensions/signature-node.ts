import { Node, mergeAttributes } from "@tiptap/core";

export interface SignatureNodeOptions {
  HTMLAttributes: Record<string, any>;
}

declare module "@tiptap/core" {
  interface Commands<ReturnType> {
    signatureNode: {
      /**
       * Set a signature node at the current position
       */
      setSignature: (attributes: {
        signatureId: string;
        type: "signature" | "initial";
        dataUrl?: string;
      }) => ReturnType;
      /**
       * Update a signature node
       */
      updateSignature: (
        id: string,
        attributes: Partial<{
          signatureId: string;
          type: "signature" | "initial";
          dataUrl: string;
        }>,
      ) => ReturnType;
    };
  }
}

export const SignatureNode = Node.create<SignatureNodeOptions>({
  name: "signatureNode",
  // Make it a proper inline node for text flow
  group: "inline",
  inline: true,
  atom: true,

  addOptions() {
    return {
      HTMLAttributes: {},
    };
  },

  addAttributes() {
    return {
      signatureId: {
        default: null,
        parseHTML: (element) => element.getAttribute("data-signature-id"),
        renderHTML: (attributes) => {
          return {
            "data-signature-id": attributes.signatureId,
          };
        },
      },
      type: {
        default: "signature",
        parseHTML: (element) =>
          element.getAttribute("data-type") || "signature",
        renderHTML: (attributes) => {
          return {
            "data-type": attributes.type,
          };
        },
      },
      dataUrl: {
        default: null,
        parseHTML: (element) => element.getAttribute("data-url"),
        renderHTML: (attributes) => {
          return {
            "data-url": attributes.dataUrl,
          };
        },
      },
      signerEmail: {
        default: null,
        parseHTML: (element) => element.getAttribute("data-signer-email"),
        renderHTML: (attributes) => {
          return {
            "data-signer-email": attributes.signerEmail,
          };
        },
      },
    };
  },

  parseHTML() {
    return [
      {
        tag: "span[data-signature-node]",
      },
    ];
  },

  renderHTML({ HTMLAttributes }) {
    return [
      "span",
      mergeAttributes(this.options.HTMLAttributes, HTMLAttributes, {
        "data-signature-node": "true",
        class:
          "signature-node inline-block border border-gray-300 rounded bg-white shadow-sm mx-0.5 align-middle",
        style: "display: inline-block; line-height: 1; padding: 2px 4px;",
      }),
      [
        "img",
        {
          src:
            HTMLAttributes.dataUrl ||
            "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAwIiBoZWlnaHQ9IjQwIiB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciPjxyZWN0IHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiIGZpbGw9IiNmZmYiLz48dGV4dCB4PSI1MCIgeT0iMjAiIGZvbnQtZmFtaWx5PSJBcmlhbCIgZm9udC1zaXplPSIxMiIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZmlsbD0iIzk5OSI+U2lnbmF0dXJlPC90ZXh0Pjwvc3ZnPg==",
          alt: "Signature",
          class: "signature-image max-h-6 object-contain align-middle",
        },
      ],
    ];
  },

  addCommands() {
    return {
      setSignature:
        (attributes) =>
        ({ commands }) => {
          return commands.insertContent({
            type: this.name,
            attrs: attributes,
          });
        },
      updateSignature:
        (id, attributes) =>
        ({ tr, dispatch }) => {
          const { doc, selection } = tr;
          const { from, to } = selection;

          let found = false;
          doc.nodesBetween(from, to, (node, pos) => {
            if (node.type.name === this.name && node.attrs.signatureId === id) {
              found = true;
              if (dispatch) {
                // @ts-ignore
                const updatedNode = node.copy(
                  undefined,
                  // @ts-ignore
                  node.type.createAttributes({
                    ...node.attrs,
                    ...attributes,
                  }),
                );
                tr.replaceWith(pos, pos + node.nodeSize, updatedNode);
              }
              return false; // stop iteration
            }
          });

          return found;
        },
    };
  },

  addProseMirrorPlugins() {
    return [];
  },
});
