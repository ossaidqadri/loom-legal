import { Node } from "@tiptap/core";
import { VueNodeViewRenderer } from "@tiptap/vue-3";

declare module "@tiptap/core" {
  interface Commands<ReturnType> {
    pageBreak: {
      setPageBreak: () => ReturnType;
    };
  }
}

export const PageBreak = Node.create({
  name: "pageBreak",
  group: "block",
  selectable: true,
  atom: true,
  draggable: true,

  parseHTML() {
    return [
      {
        tag: "div[data-type=pageBreak]",
      },
      {
        tag: "hr[data-page-break]",
      },
    ];
  },

  renderHTML() {
    return [
      "div",
      {
        "data-type": "pageBreak",
        class: "page-break",
      },
    ];
  },

  addCommands() {
    return {
      setPageBreak:
        () =>
        ({ commands }) => {
          return commands.insertContent({
            type: this.name,
          });
        },
    };
  },

  addKeyboardShortcuts() {
    return {
      "Mod-Shift-Enter": () => this.editor.commands.setPageBreak(),
    };
  },
});
