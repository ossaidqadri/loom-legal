import { Color } from "@tiptap/extension-color";
import { Highlight } from "@tiptap/extension-highlight";
import { Image } from "@tiptap/extension-image";
import { TaskItem, TaskList } from "@tiptap/extension-list";
import { Subscript } from "@tiptap/extension-subscript";
import { Superscript } from "@tiptap/extension-superscript";
import { TextAlign } from "@tiptap/extension-text-align";
import { TextStyle } from "@tiptap/extension-text-style";
import { Typography } from "@tiptap/extension-typography";
import { StarterKit } from "@tiptap/starter-kit";
import { HorizontalRule } from "@/components/tiptap-node/horizontal-rule-node/horizontal-rule-node-extension";
import { TableKit } from "@/components/tiptap-node/table-node/extensions/table-node-extension";

export function createTemplateTiptapExtensions() {
  return [
    StarterKit.configure({
      horizontalRule: false,
      bulletList: true,
      orderedList: true,
      listItem: true,
      listItemKeymap: true,
      link: {
        openOnClick: false,
        enableClickSelection: true,
      },
    }),
    HorizontalRule,
    TextAlign.configure({ types: ["heading", "paragraph"] }),
    TaskList,
    TaskItem.configure({ nested: true }),
    Highlight.configure({ multicolor: true }),
    Image.configure({ allowBase64: true }),
    Typography,
    Superscript,
    Subscript,
    TextStyle,
    Color,
    TableKit,
  ];
}
