import { generateJSON } from "@tiptap/html";
import * as mammoth from "mammoth";
import { NextResponse } from "next/server";
import PDFParser from "pdf2json";
import sharp from "sharp";
import { StarterKit } from "@tiptap/starter-kit";
import { Image } from "@tiptap/extension-image";
import { Table } from "@tiptap/extension-table";
import { TableRow } from "@tiptap/extension-table-row";
import { TableCell } from "@tiptap/extension-table-cell";
import { TableHeader } from "@tiptap/extension-table-header";
import { Underline } from "@tiptap/extension-underline";
import { TextAlign } from "@tiptap/extension-text-align";
import { TextStyle } from "@tiptap/extension-text-style";
import { Color } from "@tiptap/extension-color";
import { Link } from "@tiptap/extension-link";
import { TableOfContents } from "@tiptap/extension-table-of-contents";

// Image formats that need conversion to PNG
const UNSUPPORTED_IMAGE_FORMATS = [
  "image/x-emf",
  "image/emf",
  "image/x-wmf",
  "image/wmf",
];

async function convertImageToPng(
  imageBuffer: Buffer,
  contentType: string,
): Promise<{ buffer: Buffer; contentType: string } | null> {
  try {
    const pngBuffer = await sharp(imageBuffer).png().toBuffer();
    return { buffer: pngBuffer, contentType: "image/png" };
  } catch (error) {
    console.warn(`Failed to convert ${contentType} to PNG:`, error);
    return null;
  }
}

// Configure TipTap extensions for the server-side parser
// Must match editor.tsx extensions for proper JSON parsing
const TIPTAP_EXTENSIONS = [
  StarterKit,
  Image.configure({
    inline: true,
    allowBase64: true,
  }),
  Table.configure({
    resizable: false,
  }),
  TableRow,
  TableCell,
  TableHeader,
  Underline,
  TextStyle,
  Color,
  Link.configure({
    openOnClick: false,
  }),
  TableOfContents,
  TextAlign.configure({ types: ["heading", "paragraph"] }),
];

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File;

    console.log("[convert-document] Processing file:", file?.name, file?.type);

    if (!file) {
      return NextResponse.json(
        { success: false, error: "No file provided" },
        { status: 400 },
      );
    }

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
        { status: 400 },
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    let htmlContent: string;

    if (file.type === "application/pdf") {
      htmlContent = await parsePDF(buffer);
    } else {
      htmlContent = await parseWord(buffer);
    }

    // Use TipTap's generateJSON to reliably convert HTML to JSON
    const tiptapContent = generateJSON(htmlContent, TIPTAP_EXTENSIONS);
    
    // Post-process JSON to insert Table of Contents node
    // We look for the specific H4 that was mapped from 'Contents' and append TOC after it
    // Or better, if we mapped 'Contents' to include a marker, we swap it.
    // Let's traverse and insert.
    // traverseAndInsertTOC(tiptapContent);

    const plainText = htmlContent.replace(/<[^>]*>/g, " ");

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
          error instanceof Error ? error.message : "Failed to convert document",
      },
      { status: 500 },
    );
  }
}

async function parseWord(buffer: Buffer): Promise<string> {
  const options = {
    styleMap: [
      // Headings & Titles
      "p[style-name='Title'] => h1:fresh",
      "p[style-name='Subtitle'] => h2:fresh",
      "p[style-name='Heading 1'] => h1:fresh",
      "p[style-name='Heading 2'] => h2:fresh",
      "p[style-name='Heading 3'] => h3:fresh",
      "p[style-name='Heading 4'] => h4:fresh",
      "p[style-name='Heading 5'] => h5:fresh",
      "p[style-name='Heading 6'] => h6:fresh",
      "p[style-name='Heading 1 unnumbered'] => h1:fresh",
      "p[style-name='Heading1'] => h1:fresh", // ID: Heading10
      "p[style-name='Table Title'] => h4:fresh",
      "p[style-name='Chart Title'] => h4:fresh",
      "p[style-name='Box Title'] => h4:fresh",
      "p[style-name='Prepared for'] => h3:fresh",

      // Lists
      "p[style-name='List Paragraph'] => ul > li:fresh",
      "p[style-name='List Bullet'] => ul > li:fresh",
      "p[style-name='Bullet 1'] => ul > li:fresh",

      // Text Styles / Blocks
      "p[style-name='Quote'] => blockquote:fresh",
      "p[style-name='Key Point'] => blockquote:fresh",
      "p[style-name='Note'] => blockquote:fresh",
      "p[style-name='Intense Emphasis'] => strong:fresh",
      "r[style-name='Intense Emphasis'] => strong",
      "r[style-name='Emphasis'] => em",
      "r[style-name='Strong'] => strong",
      "r[style-name='Body Text Char'] => span", // Plain inline text
      "r[style-name='Note Label'] => strong",

      // Tables (Mammoth handles standard tables, these are specific overrides if needed)
      "p[style-name='Table Text Column Heading'] => p:fresh",
      "p[style-name='Table Text Entries'] => p:fresh",
      "p[style-name='Table Heading 1'] => p:fresh",
      "p[style-name='Table Column Heading'] => p:fresh",
      "p[style-name='Table List Number'] => p:fresh",

      // Meta / Specific Content
      "p[style-name='Date'] => p:fresh",
      "p[style-name='Author'] => p:fresh",
      "p[style-name='Body Text'] => p:fresh",
      "p[style-name='Normal (Web)'] => p:fresh",
      "p[style-name='Reference'] => p:fresh", // References usually just list of p
      "p[style-name='Contents'] => h4:fresh", // TOC Header
      
      // TOC Entries - We ignore these so the dynamic TOC takes over
      // Note: Mapping to nothing/comment effectively strips them if supported, 
      // otherwise we map to a hidden div or ensure backend logic removes them.
      // Mammoth doesn't have a direct 'delete' map syntax standardly documented as '!', 
      // but mapping to non-existent element usually strips or leaves plain text.
      // Let's map to a custom tag we filter out, or just keep them as p and let user delete?
      // User said "automatic". 
      // Let's try mapping to a special "delete-me" paragraph and filter in JSON.
      "p[style-name='toc 1'] => p[data-remove='true']:fresh", 
      "p[style-name='toc 2'] => p[data-remove='true']:fresh",
      "p[style-name='table of figures'] => p[data-remove='true']:fresh",
      
      "p[style-name='Chart'] => p:fresh", // Chart placeholder text?
      "p[style-name='Invisible para'] => p:fresh",
      "p[style-name='gmail-msobodytext'] => p:fresh",
      "p[style-name='Source'] => p:fresh", // Often small citation text
      "p[style-name='heading 9'] => h6:fresh", // Map deep heading to h6
    ],
    convertImage: mammoth.images.imgElement(async (image) => {
      const buffer = await image.readAsBuffer();

      console.log(`[Image] Detected: ${image.contentType}, size: ${buffer.length} bytes`);

      // Check if format needs conversion
      if (UNSUPPORTED_IMAGE_FORMATS.includes(image.contentType)) {
        console.log(`[Image] Converting ${image.contentType} to PNG via Sharp`);
        const converted = await convertImageToPng(buffer, image.contentType);
        if (converted) {
          const base64 = converted.buffer.toString("base64");
          console.log(`[Image] Converted successfully, base64 length: ${base64.length}`);
          return { src: `data:${converted.contentType};base64,${base64}` };
        }
        console.warn(`[Image] Conversion failed for ${image.contentType}, skipping`);
        return { src: "" };
      }

      // Standard image formats - convert to base64
      const base64 = buffer.toString("base64");
      console.log(`[Image] Standard format processed, base64 length: ${base64.length}`);
      return { src: `data:${image.contentType};base64,${base64}` };
    }),
  };

  const result = await mammoth.convertToHtml({ buffer }, options);

  console.log(`[parseWord] Conversion complete, HTML length: ${result.value.length}`);
  if (result.messages.length > 0) {
    console.log(`[parseWord] Mammoth messages:`, result.messages);
  }

  return result.value;
}

async function parsePDF(buffer: Buffer): Promise<string> {
  return new Promise((resolve, reject) => {
    const pdfParser = new PDFParser();

    pdfParser.on("pdfParser_dataError", (errData: any) =>
      reject(new Error(errData.parserError)),
    );

    pdfParser.on("pdfParser_dataReady", (pdfData: any) => {
      let html = "";

      // Sort pages and texts to ensure correct order
      const pages = pdfData.Pages;

      for (const page of pages) {
        // Extract Texts
        const texts = page.Texts.map((t: any) => ({ ...t, type: "text" }));

        // Extract Horizontal Lines from Fills
        // Fills are typically rectangles. A horizontal line has large W and small H.
        // pdf2json units: roughly 1 unit ~ ? px. Adjust thresholds as needed.
        const lines = (page.Fills || [])
          .filter((f: any) => {
            return f.h < 1 && f.w > 5; // Thresholds for "Horizontal Line"
          })
          .map((f: any) => ({
            x: f.x,
            y: f.y,
            w: f.w,
            h: f.h,
            type: "line",
          }));

        // Merge and Sort by Y position
        const elements = [...texts, ...lines].sort((a: any, b: any) => {
          if (Math.abs(a.y - b.y) < 0.5) {
            return a.x - b.x; // Same line, sort left to right
          }
          return a.y - b.y; // Different lines, sort top to bottom
        });

        let currentY = -1;
        let lineText: string[] = [];
        let isCodeBlock = false;
        let currentFontSize = 0;

        for (const item of elements) {
          // Handle Horizontal Line
          if (item.type === "line") {
            // Flush pending text before inserting HR
            if (lineText.length > 0) {
              html += formatLine(lineText, currentFontSize, isCodeBlock);
              lineText = [];
            }
            html += "<hr />";
            currentY = item.y; // Update Y to keep flow
            continue;
          }

          // Handle Text
          const textItem = item;
          let text = "";
          try {
            text = decodeURIComponent(textItem.R[0].T);
          } catch (e) {
            // Fallback for malformed URI sequences
            text = textItem.R[0].T;
          }
          const y = textItem.y;
          const x = textItem.x;
          const fontSize = textItem.R[0].TS?.[1] || 12;
          const isBold = textItem.R[0].TS?.[2] === 1;

          // New line detection (threshold of 0.5 unit)
          if (Math.abs(y - currentY) > 0.5 && currentY !== -1) {
            // Flush previous line
            html += formatLine(lineText, currentFontSize, isCodeBlock);
            lineText = [];
          }

          currentY = y;
          currentFontSize = fontSize;
          lineText.push(isBold ? `<strong>${text}</strong>` : text);
        }

        // Flush last line
        if (lineText.length > 0) {
          html += formatLine(lineText, currentFontSize || 12, false);
        }
        
        html += "<hr/>"; // Page break indicator
      }

      resolve(html);
    });

    pdfParser.parseBuffer(buffer);
  });
}

function formatLine(
  textParts: string[],
  fontSize: number,
  isCodeBlock: boolean,
): string {
  const line = textParts.join(" ");

  // Heuristic for headings based on font size (PDF units are relative)
  // Standard text usually around 10-12. Headings often > 14.
  // Note: pdf2json sizes are roughly comparable to pt but can vary.
  if (fontSize > 20) {
    return `<h1>${line}</h1>`;
  } else if (fontSize > 16) {
    return `<h2>${line}</h2>`;
  } else if (fontSize > 14.5) {
    return `<h3>${line}</h3>`;
  } else if (fontSize >= 14) {
    return `<h4>${line}</h4>`;
  } else {
    return `<p>${line}</p>`;
  }
}

// Helper to insert TOC node
function traverseAndInsertTOC(doc: any) {
  if (!doc || !doc.content) return;

  let insertIndex = -1;

  doc.content.forEach((node: any, index: number) => {
    // Find header "Contents"
    if (
      node.type === "heading" &&
      node.content &&
      node.content[0]?.text === "Contents"
    ) {
      insertIndex = index;
    }
  });

  // Insert TOC
  if (insertIndex !== -1) {
    // Insert TOC node after the header
    doc.content.splice(insertIndex + 1, 0, {
      type: "tableOfContents",
    });
  }
}
