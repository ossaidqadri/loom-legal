export interface ValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
  metadata: {
    nodeCount: number;
    imageCount: number;
    hasContent: boolean;
    textLength: number;
  };
}

const KNOWN_NODE_TYPES = new Set([
  "doc",
  "paragraph",
  "text",
  "heading",
  "blockquote",
  "codeBlock",
  "bulletList",
  "orderedList",
  "listItem",
  "hardBreak",
  "horizontalRule",
  "image",
  "table",
  "tableRow",
  "tableCell",
  "tableHeader",
  "pageBreak",
  "signatureMark",
]);

const KNOWN_MARK_TYPES = new Set([
  "bold",
  "italic",
  "strike",
  "code",
  "link",
  "underline",
  "textStyle",
  "color",
  "fontSize",
  "fontFamily",
  "highlight",
  "signatureMark",
]);

export function validateTipTapDocument(content: any): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];
  let nodeCount = 0;
  let imageCount = 0;
  let textLength = 0;

  if (typeof content === "string") {
    return {
      valid: true,
      errors: [],
      warnings: [],
      metadata: {
        nodeCount: 0,
        imageCount: 0,
        hasContent: content.length > 0,
        textLength: content.length,
      },
    };
  }

  if (typeof content !== "object" || content === null) {
    return {
      valid: false,
      errors: ["Content must be an object or an HTML string"],
      warnings: [],
      metadata: {
        nodeCount: 0,
        imageCount: 0,
        hasContent: false,
        textLength: 0,
      },
    };
  }

  if (content.type !== "doc") {
    errors.push('Root node must have type "doc"');
  }

  if (!Array.isArray(content.content)) {
    errors.push('Root node must have a "content" array');
    return {
      valid: false,
      errors,
      warnings,
      metadata: {
        nodeCount: 0,
        imageCount: 0,
        hasContent: false,
        textLength: 0,
      },
    };
  }

  function validateNode(node: any, path: string = "root"): void {
    nodeCount++;

    if (!node.type || typeof node.type !== "string") {
      errors.push(`Node at ${path} missing or invalid "type" property`);
      return;
    }

    if (!KNOWN_NODE_TYPES.has(node.type)) {
      warnings.push(`Unknown node type "${node.type}" at ${path}`);
    }

    if (node.type === "image") {
      imageCount++;
      if (!node.attrs?.src) {
        warnings.push(`Image node at ${path} missing "src" attribute`);
      } else if (!node.attrs.src.startsWith("data:image/") &&
                 !node.attrs.src.startsWith("http://") &&
                 !node.attrs.src.startsWith("https://")) {
        warnings.push(`Image at ${path} has invalid src format (expected data URL or https URL)`);
      }

      if (node.attrs?.width) {
        console.debug(`Image at ${path} width: ${node.attrs.width}`);
      }
      if (node.attrs?.height) {
        console.debug(`Image at ${path} height: ${node.attrs.height}`);
      }
      if (node.attrs?.float) {
        console.debug(`Image at ${path} float: ${node.attrs.float}`);
      }
    }

    if (node.type === "text") {
      if (!node.text || typeof node.text !== "string") {
        warnings.push(`Text node at ${path} missing or invalid "text" property`);
      } else {
        textLength += node.text.length;
      }
    }

    if (node.marks) {
      if (!Array.isArray(node.marks)) {
        errors.push(`Node at ${path} has invalid "marks" (must be array)`);
      } else {
        node.marks.forEach((mark: any, idx: number) => {
          if (!mark.type) {
            errors.push(`Mark at ${path}.marks[${idx}] missing "type"`);
          } else if (!KNOWN_MARK_TYPES.has(mark.type)) {
            warnings.push(`Unknown mark type "${mark.type}" at ${path}`);
          }
        });
      }
    }

    if (node.content !== undefined) {
      if (!Array.isArray(node.content)) {
        errors.push(`Node at ${path} has invalid "content" (must be array)`);
      } else {
        if (node.content.length === 0 && node.type !== "paragraph") {
          warnings.push(`Node at ${path} has empty content array`);
        }
        node.content.forEach((child: any, idx: number) => {
          validateNode(child, `${path}.content[${idx}]`);
        });
      }
    }

    if (node.attrs !== undefined) {
      if (typeof node.attrs !== "object" || node.attrs === null) {
        errors.push(`Node at ${path} has invalid "attrs" (must be object)`);
      }
    }
  }

  content.content.forEach((node: any, idx: number) => {
    validateNode(node, `root.content[${idx}]`);
  });

  const hasContent = content.content.length > 0;

  return {
    valid: errors.length === 0,
    errors,
    warnings,
    metadata: {
      nodeCount,
      imageCount,
      hasContent,
      textLength,
    },
  };
}

export function isValidNodeType(type: string): boolean {
  return KNOWN_NODE_TYPES.has(type);
}

export function sanitizeToTipTapDoc(content: any): any {
  if (
    typeof content === "object" &&
    content?.type === "doc" &&
    Array.isArray(content.content)
  ) {
    return content;
  }

  if (typeof content === "string") {
    return {
      type: "doc",
      content: [
        {
          type: "paragraph",
          content: [{ type: "text", text: content }],
        },
      ],
    };
  }

  if (Array.isArray(content)) {
    return {
      type: "doc",
      content: content,
    };
  }

  return {
    type: "doc",
    content: [],
  };
}
