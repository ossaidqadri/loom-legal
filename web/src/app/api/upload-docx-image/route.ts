import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  const startTime = Date.now();
  const requestId = Math.random().toString(36).substring(7);

  console.log(`[upload-docx-image][${requestId}] Callback received:`, {
    contentType: request.headers.get("content-type"),
    contentLength: request.headers.get("content-length"),
    fileName: request.headers.get("file-name"),
  });

  try {
    const formData = await request.formData();
    const file = formData.get("file") as File;

    if (!file) {
      console.error(`[upload-docx-image][${requestId}] No file`);
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    console.log(`[upload-docx-image][${requestId}] File:`, {
      name: file.name,
      type: file.type,
      size: file.size,
    });

    if (!file.type.startsWith("image/")) {
      console.error(`[upload-docx-image][${requestId}] Invalid type: ${file.type}`);
      return NextResponse.json(
        { error: "File is not an image" },
        { status: 400 },
      );
    }

    const MAX_SIZE = 10 * 1024 * 1024;
    if (file.size > MAX_SIZE) {
      console.error(`[upload-docx-image][${requestId}] Too large: ${file.size}`);
      return NextResponse.json(
        { error: "Image too large (max 10MB)" },
        { status: 413 },
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const base64 = buffer.toString("base64");
    const dataUrl = `data:${file.type};base64,${base64}`;

    const duration = Date.now() - startTime;
    console.log(`[upload-docx-image][${requestId}] Success in ${duration}ms:`, {
      fileName: file.name,
      sizeKB: Math.round(file.size / 1024),
      dataUrlLength: dataUrl.length,
    });

    return NextResponse.json({ url: dataUrl });
  } catch (error) {
    const duration = Date.now() - startTime;
    console.error(`[upload-docx-image][${requestId}] Error (${duration}ms):`,
      error instanceof Error ? error.message : String(error)
    );
    return NextResponse.json(
      { error: "Failed to process image" },
      { status: 500 },
    );
  }
}
