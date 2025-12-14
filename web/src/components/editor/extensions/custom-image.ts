import { Image } from "@tiptap/extension-image";

export const CustomImage = Image.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      textAlign: {
        default: null,
        parseHTML: (element) =>
          element.getAttribute("data-text-align") || null,
        renderHTML: (attributes) => {
          if (!attributes.textAlign) {
            return {};
          }

          // Build margin styles based on alignment
          let marginStyle = "";
          if (attributes.textAlign === "center") {
            marginStyle = "margin-left: auto; margin-right: auto;";
          } else if (attributes.textAlign === "right") {
            marginStyle = "margin-left: auto; margin-right: 0;";
          } else if (attributes.textAlign === "left") {
            marginStyle = "margin-left: 0; margin-right: auto;";
          }

          return {
            style: `display: block; ${marginStyle}`,
            "data-text-align": attributes.textAlign,
          };
        },
      },
    };
  },
});
