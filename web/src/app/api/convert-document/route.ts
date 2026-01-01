import { NextResponse } from "next/server";
import { API } from "@/lib/env";
import jwt from "jsonwebtoken";
import { validateTipTapDocument } from "@/lib/tiptap-validation";
import {
  categorizeConversionError,
  getErrorMessage,
} from "@/lib/conversion-errors";
import { extractImagesFromDocx } from "@/lib/docx-image-extractor";
import { postProcessTipTapContent } from "@/lib/docx-post-processor";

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

    const allowedTypes = [
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    ];

    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json(
        {
          success: false,
          error: "Invalid file type. Only Word documents (.doc, .docx) are supported.",
        },
        { status: 400 }
      );
    }

    if (!API.TIPTAP_APP_ID || !API.TIPTAP_SECRET_KEY) {
      console.error("[convert-document] Missing TipTap credentials:", {
        hasAppId: !!API.TIPTAP_APP_ID,
        hasSecretKey: !!API.TIPTAP_SECRET_KEY,
        conversionUrl: API.TIPTAP_CONVERSION_URL,
      });
      throw new Error(
        "TipTap API credentials not configured. Please set TIPTAP_APP_ID and TIPTAP_SECRET_KEY environment variables.",
      );
    }

    const jwtToken = jwt.sign(
      {
        appId: API.TIPTAP_APP_ID,
      },
      API.TIPTAP_SECRET_KEY,
      {
        expiresIn: "1h",
      },
    );

    const MAX_RETRIES = 2;
    const BASE_DELAY = 1000;
    const MAX_DELAY = 10000;

    const protocol =
      process.env.NODE_ENV === "production"
        ? request.headers.get("x-forwarded-proto") || "https"
        : "http";

    const host =
      process.env.NODE_ENV === "production"
        ? request.headers.get("host")
        : "localhost:3000";

    const imageCallbackUrl = `${protocol}://${host}/api/upload-docx-image`;

    console.log("[convert-document] Starting conversion:", {
      fileName: file.name,
      fileSize: file.size,
      fileType: file.type,
      imageCallbackUrl,
      conversionUrl: API.TIPTAP_CONVERSION_URL,
      nodeEnv: process.env.NODE_ENV,
    });

    // Pre-extract images from DOCX as fallback
    console.log("[convert-document] Pre-extracting images...");
    const fileArrayBuffer = await file.arrayBuffer();
    const extractionResult = await extractImagesFromDocx(fileArrayBuffer);
    console.log("[convert-document] Image extraction complete:", {
      imageCount: extractionResult.images.size,
      relationshipCount: extractionResult.relationships.size,
      errors: extractionResult.errors,
    });

    let lastError: any;
    let attempt = 0;

    while (attempt <= MAX_RETRIES) {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 300000);

      try {
        const tiptapFormData = new FormData();
        tiptapFormData.append("file", file);
        tiptapFormData.append("imageUploadCallbackUrl", imageCallbackUrl);
        tiptapFormData.append("verbose", "7");

        const response = await fetch(
          `${API.TIPTAP_CONVERSION_URL}/v2/convert/import`,
          {
            method: "POST",
            headers: {
              Authorization: `Bearer ${jwtToken}`,
              "X-App-Id": API.TIPTAP_APP_ID,
            },
            body: tiptapFormData,
            signal: controller.signal,
          },
        );

        clearTimeout(timeoutId);

        if (!response.ok) {
          let errorMessage = `TipTap conversion error: ${response.status}`;
          let errorDetails;

          try {
            const errorJson = await response.json();
            errorMessage = errorJson.error || errorJson.message || errorMessage;
            errorDetails = errorJson;
          } catch (e) {
            // JSON parse failed, use status text
          }

          const error = new Error(errorMessage);
          (error as any).statusCode = response.status;
          (error as any).details = errorDetails;
          throw error;
        }

        const result = await response.json();

        if (result.logs) {
          if (result.logs.info?.length > 0) {
            console.log("[convert-document] Info:", result.logs.info);
          }
          if (result.logs.warn?.length > 0) {
            console.warn("[convert-document] Warnings:", result.logs.warn);
          }
          if (result.logs.error?.length > 0) {
            console.error("[convert-document] Errors:", result.logs.error);
          }
        }

        if (!result.data || !result.data.content) {
          throw new Error("Invalid response from TipTap: missing data.content");
        }

        const tiptapContent = result.data.content;

        const validationResult = validateTipTapDocument(tiptapContent);

        if (!validationResult.valid) {
          console.error(
            "[convert-document] Validation errors:",
            validationResult.errors,
          );
          throw new Error(
            `Invalid TipTap structure: ${validationResult.errors.join(", ")}`,
          );
        }

        if (validationResult.warnings.length > 0) {
          console.warn(
            "[convert-document] Validation warnings:",
            validationResult.warnings,
          );
        }

        // Post-process to inject any missing images
        const postProcessed = postProcessTipTapContent(
          tiptapContent,
          extractionResult.images
        );

        console.log("[convert-document] Post-processing result:", {
          imagesRestored: postProcessed.imagesRestored,
          imagesAlreadyPresent: postProcessed.imagesAlreadyPresent,
          warnings: postProcessed.warnings,
        });

        const finalContent = postProcessed.content;
        const wordCount = countWords(finalContent);

        return NextResponse.json({
          success: true,
          data: {
            content: finalContent,
            wordCount: wordCount,
            fileName: file.name,
            metadata: {
              wordCount,
              ...validationResult.metadata,
            },
            details: {},
            piiDetections: [],
            html: "",
            plainText: "",
          },
        });
      } catch (fetchError: any) {
        clearTimeout(timeoutId);
        lastError = fetchError;

        console.error(`[convert-document] Attempt ${attempt + 1} failed:`, {
          error: fetchError instanceof Error ? fetchError.message : String(fetchError),
          statusCode: fetchError?.statusCode,
          name: fetchError?.name,
        });

        const conversionError = categorizeConversionError(fetchError);

        if (attempt < MAX_RETRIES && conversionError.retryable) {
          const delay = Math.min(BASE_DELAY * Math.pow(2, attempt), MAX_DELAY);
          console.log(
            `[convert-document] Retrying after ${delay}ms (attempt ${attempt + 1}/${MAX_RETRIES})`,
          );
          await new Promise((resolve) => setTimeout(resolve, delay));
          attempt++;
          continue;
        }

        console.error("[convert-document] Max retries reached or non-retryable error");
        break;
      }
    }

    throw lastError;

  } catch (error) {
    console.error("[convert-document] Conversion failed:", {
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
