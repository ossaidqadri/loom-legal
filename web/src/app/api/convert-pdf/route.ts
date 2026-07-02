import { NextResponse } from "next/server";
import { generateText } from "ai";
import { openaiProvider } from "@/lib/ai/providers";
import { validateTipTapDocument } from "@/lib/tiptap-validation";
import { chunksToTipTap } from "@/lib/markdown-to-tiptap";
import {
  categorizeConversionError,
  getErrorMessage,
} from "@/lib/conversion-errors";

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

    const allowedTypes = ["application/pdf"];

    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json(
        {
          success: false,
          error: "Invalid file type. Only PDF documents are supported.",
        },
        { status: 400 }
      );
    }

    console.log("[convert-pdf] Starting conversion:", {
      fileName: file.name,
      fileSize: file.size,
      fileType: file.type,
    });

    // Extract text from PDF using pdfjs-dist (dynamic import to avoid DOMMatrix SSR errors)
    console.log("[convert-pdf] Loading PDF with pdfjs-dist...");
    const { getDocument } = await import("pdfjs-dist");
    const fileBuffer = await file.arrayBuffer();

    const pdf = await getDocument({ data: new Uint8Array(fileBuffer) }).promise;
    const pages: string[] = [];

    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const content = await page.getTextContent();
      const pageText = content.items
        .map((item: { str?: string }) => item.str ?? "")
        .join(" ");
      pages.push(pageText);
    }

    const extractedText = pages.join("\n\n--- Page Break ---\n\n");
    console.log("[convert-pdf] PDF loaded, pages:", pdf.numPages);

    if (!extractedText || extractedText.trim().length === 0) {
      throw new Error("No text extracted from PDF");
    }

    console.log("[convert-pdf] Extracted text length:", extractedText.length);

    // Convert text to markdown using GPT-4o-mini
    console.log("[convert-pdf] Converting to markdown with gpt-4o-mini...");
    const result = await generateText({
      model: openaiProvider("gpt-4o-mini"),
      messages: [
        {
          role: "user",
          content: [
            {
              type: "text",
              text: `Convert the following document to clean markdown. Preserve headings, lists, tables, and formatting. Remove any OCR artifacts or garbled text. If there are sections, use proper markdown headers.\n\n${extractedText}`,
            },
          ],
        },
      ],
      maxOutputTokens: 8192,
    });

    const markdownContent = result.text;

    console.log("[convert-pdf] Markdown generated, length:", markdownContent.length);

    // Convert markdown to chunks format (simulating Extend AI chunk structure)
    const chunks = [
      {
        id: "chunk-1",
        content: markdownContent,
        blocks: [],
      },
    ];

    // Extract images from markdown (basic extraction - Extend AI provided figure blocks)
    const images: Array<{ url: string; alt: string }> = [];

    // For now, we'll skip image extraction since we're not getting figure blocks from LLM
    // A more sophisticated implementation could use vision capabilities

    console.log("[convert-pdf] Found images:", { count: images.length });

    console.log("[convert-pdf] Converting markdown to TipTap...");
    const tiptapResult = chunksToTipTap(chunks, images);

    if (!tiptapResult.success) {
      throw new Error(
        `Markdown to TipTap conversion failed: ${tiptapResult.error}`
      );
    }

    const tiptapContent = tiptapResult.content;

    const validationResult = validateTipTapDocument(tiptapContent);

    if (!validationResult.valid) {
      console.error(
        "[convert-pdf] Validation errors:",
        validationResult.errors,
      );
      throw new Error(
        `Invalid TipTap structure: ${validationResult.errors.join(", ")}`,
      );
    }

    if (validationResult.warnings.length > 0) {
      console.warn(
        "[convert-pdf] Validation warnings:",
        validationResult.warnings,
      );
    }

    const wordCount = countWords(tiptapContent);

    console.log("[convert-pdf] Conversion successful:", {
      wordCount,
      chunks: chunks.length,
    });

    return NextResponse.json({
      success: true,
      data: {
        content: tiptapContent,
        wordCount: wordCount,
        fileName: file.name,
        metadata: {
          wordCount,
          chunks: chunks.length,
          ...validationResult.metadata,
        },
        details: {
          fileId: `pdf-${Date.now()}`,
        },
      },
    });
  } catch (error) {
    console.error("[convert-pdf] Conversion failed:", {
      error: error instanceof Error ? error.message : String(error),
      stack: error instanceof Error ? error.stack : undefined,
      errorObject: error,
    });

    const conversionError = categorizeConversionError(error);
    const errorMessage = getErrorMessage(conversionError.type);

    return NextResponse.json(
      {
        success: false,
        error: errorMessage.title,
        description: errorMessage.description,
        suggestion: errorMessage.suggestion,
        retryable: conversionError.retryable,
        technical: error instanceof Error ? error.message : String(error),
        details: conversionError.details,
      },
      { status: conversionError.statusCode || 500 },
    );
  }
}

function countWords(tiptapContent: any): number {
  let count = 0;

  function traverse(node: any) {
    if (node.type === "text" && node.text) {
      count += node.text.split(/\s+/).filter((word: string) => word.length > 0).length;
    }
    if (node.content && Array.isArray(node.content)) {
      node.content.forEach(traverse);
    }
  }

  traverse(tiptapContent);
  return count;
}
