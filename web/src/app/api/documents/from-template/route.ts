import { auth } from "@clerk/nextjs/server";
import { nanoid } from "nanoid";
import { NextResponse } from "next/server";
import { adminDb } from "@/lib/firebase/admin";
import { getTemplateById } from "@/lib/templates/catalog";
import type { TiptapJsonDocument } from "@shared-types/api/templates";

type CreateFromTemplateRequest = {
  templateId?: unknown;
  folderId?: unknown;
};

function textFromNode(node: unknown): string {
  if (!node || typeof node !== "object") return "";
  const value = node as {
    text?: unknown;
    content?: unknown;
  };

  const ownText = typeof value.text === "string" ? value.text : "";
  const childText = Array.isArray(value.content)
    ? value.content.map(textFromNode).join(" ")
    : "";

  return `${ownText} ${childText}`.trim();
}

function tiptapWordCount(content: TiptapJsonDocument): number {
  const text = textFromNode(content).replace(/\s+/g, " ").trim();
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

    const body = (await request.json()) as CreateFromTemplateRequest;
    const templateId =
      typeof body.templateId === "string" ? body.templateId.trim() : "";

    if (!templateId) {
      return NextResponse.json(
        { success: false, error: "Template id is required" },
        { status: 400 },
      );
    }

    const template = getTemplateById(templateId);

    if (!template) {
      return NextResponse.json(
        { success: false, error: "Template not found" },
        { status: 404 },
      );
    }

    const id = nanoid();
    const now = new Date().toISOString();
    const parentFolder =
      typeof body.folderId === "string" && body.folderId.trim()
        ? body.folderId.trim()
        : userId;

    const document = {
      _id: id,
      title: template.name,
      owner: userId,
      pages: [
        {
          id: nanoid(),
          content: template.content,
          format: "tiptap-json",
          pageNumber: 1,
        },
      ],
      currentPage: 1,
      wordCount: tiptapWordCount(template.content),
      sharing: {
        isShared: false,
        sharedWith: [],
        settings: {
          allowEditorsShare: false,
          editorsCanDownload: false,
          viewersCanDownload: false,
        },
      },
      permissions: {
        canRead: true,
        canWrite: true,
        canDelete: true,
        canShare: true,
      },
      location: parentFolder,
      parents: [parentFolder],
      tags: template.tags,
      meta: {
        type: { mime: "application/json", extension: "json" },
        size: JSON.stringify(template.content).length,
        templateId: template.id,
      },
      createdAt: now,
      updatedAt: now,
      lastSaved: now,
      timestamp: { createdAt: now, updatedAt: now },
    };

    await adminDb
      .collection("users")
      .doc(userId)
      .collection("documents")
      .doc(id)
      .set(document);

    return NextResponse.json(
      { success: true, id, data: document },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    console.error("[Documents API] create from template failed:", error);
    return NextResponse.json(
      { success: false, error: "Failed to create document from template" },
      { status: 500 },
    );
  }
}
