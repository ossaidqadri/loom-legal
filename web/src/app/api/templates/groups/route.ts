import { NextResponse } from "next/server";
import { getTemplateGroups } from "@/lib/templates/catalog";

// GET /api/templates/groups
export async function GET() {
  try {
    const groups = getTemplateGroups();

    return NextResponse.json({
      success: true,
      data: groups,
      count: groups.length,
    });
  } catch (error) {
    console.error("Error fetching template groups:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Failed to fetch template groups",
      },
      { status: 500 },
    );
  }
}
