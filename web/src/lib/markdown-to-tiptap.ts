import { generateJSON } from "@tiptap/html";
import { StarterKit } from "@tiptap/starter-kit";
import { Table } from "@tiptap/extension-table";
import { TableRow } from "@tiptap/extension-table-row";
import { TableHeader } from "@tiptap/extension-table-header";
import { TableCell } from "@tiptap/extension-table-cell";
import { Underline } from "@tiptap/extension-underline";
import { Link } from "@tiptap/extension-link";
import { Image } from "@tiptap/extension-image";
import { TextAlign } from "@tiptap/extension-text-align";
import { Highlight } from "@tiptap/extension-highlight";

interface TipTapNode {
  type: string;
  attrs?: Record<string, any>;
  content?: TipTapNode[];
  marks?: any[];
  text?: string;
}

export interface MarkdownToTipTapResult {
  content: TipTapNode;
  success: boolean;
  error?: string;
}

const markdownExtensions = [
  StarterKit.configure({
    heading: {
      levels: [1, 2, 3, 4, 5, 6],
    },
  }),
  Table,
  TableRow,
  TableHeader,
  TableCell,
  Underline,
  Link,
  Image,
  TextAlign.configure({
    types: ["heading", "paragraph"],
  }),
  Highlight,
];

export function markdownToTipTap(markdown: string): MarkdownToTipTapResult {
  try {
    if (!markdown || markdown.trim() === "") {
      return {
        content: {
          type: "doc",
          content: [
            {
              type: "paragraph",
              content: [],
            },
          ],
        },
        success: true,
      };
    }

    const html = markdownToHTML(markdown);

    const tiptapJSON = generateJSON(html, markdownExtensions);

    return {
      content: tiptapJSON as TipTapNode,
      success: true,
    };
  } catch (error) {
    console.error("[markdown-to-tiptap] Conversion failed:", error);
    return {
      content: {
        type: "doc",
        content: [
          {
            type: "paragraph",
            content: [
              {
                type: "text",
                text: markdown,
              },
            ],
          },
        ],
      },
      success: false,
      error: error instanceof Error ? error.message : String(error),
    };
  }
}

function markdownToHTML(markdown: string): string {
  let html = markdown;

  html = html.replace(/^#{6}\s+(.+)$/gm, "<h6>$1</h6>");
  html = html.replace(/^#{5}\s+(.+)$/gm, "<h5>$1</h5>");
  html = html.replace(/^#{4}\s+(.+)$/gm, "<h4>$1</h4>");
  html = html.replace(/^#{3}\s+(.+)$/gm, "<h3>$1</h3>");
  html = html.replace(/^#{2}\s+(.+)$/gm, "<h2>$1</h2>");
  html = html.replace(/^#{1}\s+(.+)$/gm, "<h1>$1</h1>");

  html = html.replace(/\*\*\*(.+?)\*\*\*/g, "<strong><em>$1</em></strong>");
  html = html.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
  html = html.replace(/\*(.+?)\*/g, "<em>$1</em>");
  html = html.replace(/__(.+?)__/g, "<u>$1</u>");
  html = html.replace(/~~(.+?)~~/g, "<s>$1</s>");
  html = html.replace(/`(.+?)`/g, "<code>$1</code>");

  html = html.replace(/\[(.+?)\]\((.+?)\)/g, '<a href="$2">$1</a>');

  html = html.replace(/!\[(.+?)\]\((.+?)\)/g, '<img src="$2" alt="$1" />');

  html = html.replace(/^[-*+]\s+(.+)$/gm, (match, item) => {
    return `<ul><li>${item}</li></ul>`;
  });
  html = html.replace(/^\d+\.\s+(.+)$/gm, (match, item) => {
    return `<ol><li>${item}</li></ol>`;
  });

  html = html.replace(/<\/ul>\s*<ul>/g, "");
  html = html.replace(/<\/ol>\s*<ol>/g, "");

  html = html.replace(/^>\s+(.+)$/gm, "<blockquote>$1</blockquote>");
  html = html.replace(/<\/blockquote>\s*<blockquote>/g, "<br>");

  html = html.replace(/```(\w+)?\n([\s\S]+?)\n```/g, (match, lang, code) => {
    return `<pre><code${lang ? ` class="language-${lang}"` : ""}>${code.trim()}</code></pre>`;
  });

  html = html.replace(/^---+$/gm, "<hr>");

  const lines = html.split("\n");
  const processedLines = lines.map((line) => {
    if (
      line.trim() &&
      !line.match(/^<(h[1-6]|ul|ol|blockquote|pre|hr|table|li)/) &&
      !line.match(/<\/(h[1-6]|ul|ol|blockquote|pre|table|li)>$/)
    ) {
      return `<p>${line}</p>`;
    }
    return line;
  });
  html = processedLines.join("\n");

  html = html.replace(/<p><\/p>/g, "");
  html = html.replace(/\n\n+/g, "\n");

  return html;
}


export function chunksToTipTap(
  chunks: Array<{ content: string }>,
  images?: Array<{ url: string; alt: string }>
): MarkdownToTipTapResult {
  try {
    const combinedMarkdown = chunks.map((chunk) => chunk.content).join("\n\n");

    const result = markdownToTipTap(combinedMarkdown);

    if (images && images.length > 0 && result.success) {
      const imageNodes: TipTapNode[] = images.map((img) => ({
        type: "image",
        attrs: {
          src: img.url,
          alt: img.alt,
        },
      }));

      if (!result.content.content) {
        result.content.content = [];
      }

      result.content.content.push(...imageNodes);

      console.log("[chunksToTipTap] Injected images:", { count: images.length });
    }

    return result;
  } catch (error) {
    console.error("[chunksToTipTap] Conversion failed:", error);
    return {
      content: {
        type: "doc",
        content: [
          {
            type: "paragraph",
            content: [],
          },
        ],
      },
      success: false,
      error: error instanceof Error ? error.message : String(error),
    };
  }
}
