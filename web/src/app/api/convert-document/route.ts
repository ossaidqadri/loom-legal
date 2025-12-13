import { NextResponse } from "next/server";
import { API } from "@/lib/env";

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
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "application/vnd.openxmlformats-officedocument.presentationml.presentation",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    ];

    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json(
        {
          success: false,
          error: "Invalid file type. Only PDF, Word, Excel, and PowerPoint documents are supported.",
        },
        { status: 400 }
      );
    }

    // Convert file to base64
    const arrayBuffer = await file.arrayBuffer();
    const base64 = Buffer.from(arrayBuffer).toString("base64");

    // Call Docling service
    console.log(`[convert-document] Calling Docling service at ${API.DOCLING_URL}`);
    
    // Set a longer timeout for the fetch request as conversion can take time
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 300000); // 5 minutes

    try {
        const response = await fetch(`${API.DOCLING_URL}/convert`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            file: base64,
            filename: file.name,
            mimetype: file.type,
            options: {
              extract_images: true,
              ocr_enabled: false, // Default to false, could be configurable
              ocr_lang: "en",
              enable_formula_enrichment: true,
              enable_code_enrichment: true,
              picture_classification: false,
              picture_description: false,
              max_pages: 500,
              max_file_size_mb: 100,
              document_timeout_sec: 300,
              detect_pii: false,
              redact_pii: false,
              export_format: "tiptap_json" // Default remains tiptap_json
            }
          }),
          signal: controller.signal
        });
        clearTimeout(timeoutId);

        if (!response.ok) {
            let errorMessage = `Docling service error: ${response.status}`;
            try {
                const errorJson = await response.json();
                if (errorJson.error) errorMessage = errorJson.error;
            } catch (e) {
                // ignore json parse error
            }
            throw new Error(errorMessage);
        }

        const result = await response.json();

        if (!result.success) {
          return NextResponse.json(
            { success: false, error: result.error },
            { status: 500 }
          );
        }

        return NextResponse.json({
          success: true,
          data: {
            content: result.data.content, // Changed from tiptapContent to content to match new API
            wordCount: result.data.metadata.wordCount,
            fileName: file.name,
            metadata: result.data.metadata,
            details: result.data.details, // New field with processing details
            piiDetections: result.data.piiDetections, // New optional field for PII detections when enabled
            // Legacy fields - kept empty as we've moved to direct TipTap JSON
            html: "",
            plainText: "",
          },
        });
    } catch (fetchError: any) {
        clearTimeout(timeoutId);
        if (fetchError.name === 'AbortError') {
             throw new Error("Document conversion timed out");
        }
        throw fetchError;
    }

  } catch (error) {
    console.error("Document conversion error:", error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Failed to convert document",
      },
      { status: 500 }
    );
  }
}