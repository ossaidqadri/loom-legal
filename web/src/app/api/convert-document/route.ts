import { NextResponse } from "next/server";
import { API } from "@/lib/env";
import jwt from "jsonwebtoken";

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

    console.log(`[convert-document] Converting DOCX using TipTap API`);

    // Generate JWT token from secret key
    const jwtToken = jwt.sign(
      {
        appId: API.TIPTAP_APP_ID,
      },
      API.TIPTAP_SECRET_KEY,
      {
        expiresIn: "1h"
      }
    );

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 300000);

    try {
        const tiptapFormData = new FormData();
        tiptapFormData.append("file", file);

        const response = await fetch(`${API.TIPTAP_CONVERSION_URL}/v2/convert/import`, {
          method: "POST",
          headers: {
            "Authorization": `Bearer ${jwtToken}`,
            "X-App-Id": API.TIPTAP_APP_ID
          },
          body: tiptapFormData,
          signal: controller.signal
        });
        clearTimeout(timeoutId);

        if (!response.ok) {
            let errorMessage = `TipTap conversion error: ${response.status}`;
            try {
                const errorJson = await response.json();
                if (errorJson.error || errorJson.message) {
                  errorMessage = errorJson.error || errorJson.message;
                }
            } catch (e) {
                // ignore json parse error
            }
            throw new Error(errorMessage);
        }

        const result = await response.json();

        if (!result.data || !result.data.content) {
          throw new Error("Invalid response from TipTap conversion service");
        }

        const tiptapContent = result.data.content;
        const wordCount = countWords(tiptapContent);

        return NextResponse.json({
          success: true,
          data: {
            content: tiptapContent,
            wordCount: wordCount,
            fileName: file.name,
            metadata: { wordCount },
            details: {},
            piiDetections: [],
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
