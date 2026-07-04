import { auth } from "@clerk/nextjs/server";
import type { DocumentData } from "firebase-admin/firestore";
import { NextResponse } from "next/server";
import { adminDb } from "@/lib/firebase/admin";

function isSharedWithUser(
  document: DocumentData,
  userId: string,
  email?: string | null,
) {
  const sharedWith = document.sharing?.sharedWith;
  if (!Array.isArray(sharedWith)) return false;

  return sharedWith.some(
    (shared) =>
      shared?.status === "active" &&
      ((typeof shared.userId === "string" && shared.userId === userId) ||
        (email && typeof shared.email === "string" && shared.email === email)),
  );
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { isAuthenticated, userId, sessionClaims } = await auth();

    if (!isAuthenticated || !userId) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 },
      );
    }

    const { id } = await params;
    const snap = await adminDb.collectionGroup("documents").where("__name__", "==", id).limit(1).get();

    if (snap.empty) {
      return NextResponse.json(
        { success: false, error: "Document not found" },
        { status: 404 },
      );
    }

    const docSnap = snap.docs[0];
    const document = { _id: docSnap.id, ...docSnap.data() };
    const email =
      typeof sessionClaims?.email === "string" ? sessionClaims.email : null;

    if (
      document.owner !== userId &&
      !isSharedWithUser(document, userId, email)
    ) {
      return NextResponse.json(
        { success: false, error: "Forbidden" },
        { status: 403 },
      );
    }

    return NextResponse.json(
      { success: true, data: document },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    console.error("[Documents API] get failed:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch document" },
      { status: 500 },
    );
  }
}
