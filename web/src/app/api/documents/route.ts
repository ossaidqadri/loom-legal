import { auth } from "@clerk/nextjs/server";
import { nanoid } from "nanoid";
import { NextResponse } from "next/server";
import { adminDb } from "@/lib/firebase/admin";

type CreateDocumentRequest = {
  title?: unknown;
  folderId?: unknown;
  location?: unknown;
  parents?: unknown;
  initialContent?: unknown;
  format?: unknown;
  tags?: unknown;
  sharing?: unknown;
  permissions?: unknown;
  meta?: unknown;
};

function textWordCount(value: unknown): number {
  const text = String(value ?? "")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  return text ? text.split(/\s+/).filter(Boolean).length : 0;
}

export async function POST(request: Request) {
  try {
    const { isAuthenticated, userId } = await auth();

    if (!isAuthenticated || !userId) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 },
      );
    }

    const body = (await request.json()) as CreateDocumentRequest;
    const title = typeof body.title === "string" ? body.title.trim() : "";

    if (!title) {
      return NextResponse.json(
        { success: false, error: "Document title is required" },
        { status: 400 },
      );
    }

    const id = nanoid();
    const now = new Date().toISOString();
    const parentFolder =
      typeof body.location === "string"
        ? body.location
        : typeof body.folderId === "string"
          ? body.folderId
          : userId;
    const parents =
      Array.isArray(body.parents) && body.parents.length > 0
        ? body.parents.filter(
            (parent): parent is string => typeof parent === "string",
          )
        : [parentFolder];
    const initialContent = body.initialContent ?? "";
    const format = typeof body.format === "string" ? body.format : "docx";
    const tags = Array.isArray(body.tags)
      ? body.tags.filter((tag): tag is string => typeof tag === "string")
      : [];

    const document = {
      _id: id,
      title,
      owner: userId,
      pages: [
        {
          id: nanoid(),
          content: initialContent || "",
          format,
          pageNumber: 1,
        },
      ],
      currentPage: 1,
      wordCount: textWordCount(initialContent),
      sharing:
        body.sharing && typeof body.sharing === "object"
          ? body.sharing
          : {
              isShared: false,
              sharedWith: [],
              settings: {
                allowEditorsShare: false,
                editorsCanDownload: false,
                viewersCanDownload: false,
              },
            },
      permissions:
        body.permissions && typeof body.permissions === "object"
          ? body.permissions
          : {
              canRead: true,
              canWrite: true,
              canDelete: true,
              canShare: true,
            },
      location: parentFolder,
      parents,
      tags,
      meta:
        body.meta && typeof body.meta === "object"
          ? body.meta
          : {
              type: { mime: "application/octet-stream", extension: "docx" },
              size: 0,
            },
      createdAt: now,
      updatedAt: now,
      lastSaved: now,
      timestamp: { createdAt: now, updatedAt: now },
    };

    await adminDb.collection("users").doc(userId).collection("documents").doc(id).set(document);

    return NextResponse.json(
      { success: true, id, data: document },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    console.error("[Documents API] create failed:", error);
    return NextResponse.json(
      { success: false, error: "Failed to create document" },
      { status: 500 },
    );
  }
}
