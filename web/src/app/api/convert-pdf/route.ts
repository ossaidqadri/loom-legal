import { NextResponse } from "next/server";
import { ExtendClient } from "extend-ai";
import { API } from "@/lib/env";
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

    if (!API.EXTEND_AI_TOKEN) {
      console.error("[convert-pdf] Missing Extend AI token");
      throw new Error(
        "Extend AI token not configured. Please set EXTEND_AI_TOKEN environment variable.",
      );
    }

    console.log("[convert-pdf] Starting conversion:", {
      fileName: file.name,
      fileSize: file.size,
      fileType: file.type,
    });

    const client = new ExtendClient({
      token: API.EXTEND_AI_TOKEN,
      extendApiVersion: "2025-04-21",
    });

    const fileBuffer = await file.arrayBuffer();
    const fileBlob = new Blob([fileBuffer], { type: file.type });

    console.log("[convert-pdf] Uploading file to Extend AI...");

    const uploadResult = await client.file.upload(fileBlob);

    if (!uploadResult.success || !uploadResult.file) {
      throw new Error("File upload failed: Invalid response from Extend AI");
    }

    const fileId = uploadResult.file.id;

    console.log("[convert-pdf] File uploaded:", { fileId });

    console.log("[convert-pdf] Starting PDF parsing with maximum capability...");
    const parseResult = await client.parse({
      responseType: "json",
      file: {
        fileId,
        fileName: file.name,
      },
      config: {
        target: "markdown",
        chunkingStrategy: {
          type: "section",
          options: {
            minCharacters: 100,
            maxCharacters: 4000,
          },
        },
        blockOptions: {
          figures: {
            enabled: true,
            figureImageClippingEnabled: true,
          },
          tables: {
            enabled: true,
            targetFormat: "markdown",
            tableHeaderContinuationEnabled: true,
          },
          text: {
            signatureDetectionEnabled: true,
          },
        },
        advancedOptions: {
          pageRotationEnabled: true,
          agenticOcrEnabled: true,
        },
      },
    });

    console.log("[convert-pdf] Parsing complete:", {
      chunks: parseResult.chunks?.length || 0,
    });

    if (!parseResult.chunks || parseResult.chunks.length === 0) {
      throw new Error("No content extracted from PDF");
    }

    console.log("[convert-pdf] Extracting images from blocks...");
    const images: Array<{ url: string; alt: string }> = [];
    for (const chunk of parseResult.chunks) {
      if (chunk.blocks) {
        for (const block of chunk.blocks) {
          if (block.type === "figure" && (block.details as any)?.imageUrl) {
            images.push({
              url: (block.details as any).imageUrl,
              alt: block.content || "Figure from PDF",
            });
          }
        }
      }
    }

    console.log("[convert-pdf] Found images:", { count: images.length });

    console.log("[convert-pdf] Converting markdown to TipTap...");
    const tiptapResult = chunksToTipTap(parseResult.chunks, images);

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
      chunks: parseResult.chunks.length,
    });

    return NextResponse.json({
      success: true,
      data: {
        content: tiptapContent,
        wordCount: wordCount,
        fileName: file.name,
        metadata: {
          wordCount,
          chunks: parseResult.chunks.length,
          ...validationResult.metadata,
        },
        details: {
          fileId,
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
