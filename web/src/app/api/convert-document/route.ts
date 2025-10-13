import { NextResponse } from "next/server";
import * as pdfParse from "pdf-parse";
import * as mammoth from "mammoth";

// Handle pdf-parse import
const pdf = (pdfParse as any).default || pdfParse;

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File;

    if (!file) {
      return NextResponse.json(
        { success: false, error: "No file provided" },
        { status: 400 }
      );
    }

    // Validate file type
    const allowedTypes = [
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ];

    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json(
        {
          success: false,
          error: "Invalid file type. Only PDF and Word documents are supported.",
        },
        { status: 400 }
      );
    }

    // Convert file to buffer
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    let htmlContent = "";
    let plainText = "";

    // Convert based on file type
    if (file.type === "application/pdf") {
      // Parse PDF
      const pdfData = await pdf(buffer);
      plainText = pdfData.text;

      // Convert plain text to basic HTML paragraphs
      const paragraphs = plainText
        .split("\n\n")
        .filter((p) => p.trim().length > 0)
        .map((p) => `<p>${p.trim().replace(/\n/g, " ")}</p>`)
        .join("");

      htmlContent = paragraphs || "<p></p>";
    } else {
      // Parse Word document
      const result = await mammoth.convertToHtml({ buffer });
      htmlContent = result.value;
      plainText = result.value.replace(/<[^>]*>/g, ""); // Strip HTML for plain text
    }

    // Convert HTML to TipTap JSON format
    const tiptapContent = htmlToTipTapJSON(htmlContent);

    return NextResponse.json({
      success: true,
      data: {
        html: htmlContent,
        plainText: plainText,
        tiptapContent: tiptapContent,
        wordCount: plainText.split(/\s+/).filter((w) => w.length > 0).length,
        fileName: file.name,
      },
    });
  } catch (error) {
    console.error("Document conversion error:", error);
    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "Failed to convert document",
      },
      { status: 500 }
    );
  }
}

// Helper function to convert HTML to TipTap JSON format (server-safe)
function htmlToTipTapJSON(html: string): any {
  const content: any[] = [];

  // Split HTML into block elements while preserving structure
  const blockPattern = /<(p|h1|h2|h3|ul|ol)[^>]*>[\s\S]*?<\/\1>/gi;
  const blocks = html.match(blockPattern) || [];

  // If no blocks found, treat entire content as paragraphs separated by double line breaks
  if (blocks.length === 0) {
    const lines = html.split(/\n\n+/);
    lines.forEach((line) => {
      const trimmed = line.trim();
      if (trimmed) {
        const textContent = parseInlineContent(trimmed);
        if (textContent.length > 0) {
          content.push({
            type: "paragraph",
            content: textContent,
          });
        }
      }
    });
  } else {
    blocks.forEach((block) => {
      const tagMatch = block.match(/<(\w+)([^>]*)>/);
      if (!tagMatch) return;

      const tag = tagMatch[1].toLowerCase();
      const attributes = tagMatch[2];

      // Extract inner HTML (everything between opening and closing tags)
      const innerHtml = block.replace(new RegExp(`<${tag}[^>]*>|<\/${tag}>`, "gi"), "");

      if (tag === "p") {
        const textContent = parseInlineContent(innerHtml);
        if (textContent.length > 0) {
          content.push({
            type: "paragraph",
            content: textContent,
          });
        }
      } else if (tag === "h1") {
        const textContent = parseInlineContent(innerHtml);
        if (textContent.length > 0) {
          content.push({
            type: "heading",
            attrs: { level: 1 },
            content: textContent,
          });
        }
      } else if (tag === "h2") {
        const textContent = parseInlineContent(innerHtml);
        if (textContent.length > 0) {
          content.push({
            type: "heading",
            attrs: { level: 2 },
            content: textContent,
          });
        }
      } else if (tag === "ul" || tag === "ol") {
        const items = block.match(/<li[^>]*>[\s\S]*?<\/li>/gi) || [];
        const listItems = items
          .map((li) => {
            const innerContent = li.replace(/<\/?li[^>]*>/gi, "");
            const textContent = parseInlineContent(innerContent);
            if (textContent.length > 0) {
              return {
                type: "listItem",
                content: [
                  {
                    type: "paragraph",
                    content: textContent,
                  },
                ],
              };
            }
            return null;
          })
          .filter(Boolean);

        if (listItems.length > 0) {
          content.push({
            type: tag === "ul" ? "bulletList" : "orderedList",
            content: listItems,
          });
        }
      }
    });
  }

  // If no content parsed, add empty paragraph
  if (content.length === 0) {
    content.push({ type: "paragraph", content: [] });
  }

  return {
    type: "doc",
    content,
  };
}

// Parse inline content with formatting (bold, italic, line breaks)
function parseInlineContent(html: string): any[] {
  const result: any[] = [];

  // Handle line breaks first - split by <br> tags
  const segments = html.split(/<br\s*\/?>/i);

  segments.forEach((segment, index) => {
    if (index > 0) {
      // Add hard break between segments
      result.push({ type: "hardBreak" });
    }

    const trimmed = segment.trim();
    if (!trimmed) return;

    // Process inline formatting
    processInlineFormatting(trimmed, result);
  });

  return result;
}

// Process inline formatting like <strong>, <em>, <b>, <i>
function processInlineFormatting(html: string, result: any[]): void {
  let position = 0;

  while (position < html.length) {
    // Look for next tag
    const tagStart = html.indexOf("<", position);

    // If no more tags, add remaining text
    if (tagStart === -1) {
      const remainingText = html.substring(position);
      if (remainingText) {
        result.push({
          type: "text",
          text: remainingText,
        });
      }
      break;
    }

    // Add any text before the tag
    if (tagStart > position) {
      const textBefore = html.substring(position, tagStart);
      if (textBefore) {
        result.push({
          type: "text",
          text: textBefore,
        });
      }
    }

    // Try to match formatting tags
    const boldMatch = html.substring(tagStart).match(/^<(strong|b)>([\s\S]*?)<\/\1>/i);
    const italicMatch = html.substring(tagStart).match(/^<(em|i)>([\s\S]*?)<\/\1>/i);

    if (boldMatch) {
      const text = boldMatch[2];
      if (text) {
        result.push({
          type: "text",
          text: text,
          marks: [{ type: "bold" }],
        });
      }
      position = tagStart + boldMatch[0].length;
    } else if (italicMatch) {
      const text = italicMatch[2];
      if (text) {
        result.push({
          type: "text",
          text: text,
          marks: [{ type: "italic" }],
        });
      }
      position = tagStart + italicMatch[0].length;
    } else {
      // Unknown tag, skip it
      const tagEnd = html.indexOf(">", tagStart);
      if (tagEnd === -1) break;
      position = tagEnd + 1;
    }
  }
}
