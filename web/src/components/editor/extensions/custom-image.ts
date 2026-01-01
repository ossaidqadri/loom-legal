import { Image } from "@tiptap/extension-image";

export const CustomImage = Image.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      width: {
        default: null,
        parseHTML: (element) => {
          const width = element.getAttribute("width") || element.style.width;
          return width || null;
        },
        renderHTML: (attributes) => {
          if (!attributes.width) return {};
          const widthValue = typeof attributes.width === "number"
            ? `${attributes.width}px`
            : attributes.width;
          return {
            width: attributes.width,
            style: `width: ${widthValue}`,
            "data-width": attributes.width,
          };
        },
      },
      height: {
        default: null,
        parseHTML: (element) => {
          const height = element.getAttribute("height") || element.style.height;
          return height || null;
        },
        renderHTML: (attributes) => {
          if (!attributes.height) return {};
          const heightValue = typeof attributes.height === "number"
            ? `${attributes.height}px`
            : attributes.height;
          return {
            height: attributes.height,
            style: `height: ${heightValue}`,
            "data-height": attributes.height,
          };
        },
      },
      float: {
        default: null,
        parseHTML: (element) => {
          const float = element.style.float;
          if (float === "left" || float === "right") return float;
          const position = element.getAttribute("data-float");
          return position || null;
        },
        renderHTML: (attributes) => {
          if (!attributes.float || attributes.float === "none") return {};

          const floatStyles: Record<string, string> = {
            left: "float: left; margin-right: 1rem; margin-bottom: 0.5rem;",
            right: "float: right; margin-left: 1rem; margin-bottom: 0.5rem;",
          };

          return {
            style: floatStyles[attributes.float] || "",
            "data-float": attributes.float,
          };
        },
      },
      textAlign: {
        default: null,
        parseHTML: (element) =>
          element.getAttribute("data-text-align") || null,
        renderHTML: (attributes) => {
          if (!attributes.textAlign) {
            return {};
          }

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
