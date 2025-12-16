import { NextResponse, NextRequest } from "next/server";
import templatesData from "@/data/templates.json";
import { getUserPlanFromRequest } from "@/lib/auth/api-middleware";
import {
  canAccessTemplate,
  filterTemplatesByPlan,
} from "@/lib/templates/access-control";
import type { TemplateTier, UserPlan } from "@shared-types/api/templates";

export interface Template {
  id: string;
  name: string;
  description: string;
  content: string;
  group: string;
  tags: string[];
  isPublic: boolean;
  createdAt: string;
  tier?: TemplateTier;
}

// GET /api/templates
export async function GET(request: NextRequest) {
  try {
    // Use nextUrl.searchParams instead of new URL(request.url)
    const searchParams = request.nextUrl.searchParams;
    const group = searchParams.get("group");
    const search = searchParams.get("search");
    const tag = searchParams.get("tag");
    const page = searchParams.get("page");
    const limit = searchParams.get("limit");

    // Get user plan from cookies (PRIMARY SECURITY LAYER)
    const userPlan: UserPlan = await getUserPlanFromRequest();

    let templates = (templatesData as Template[]).filter((template) => {
      // Default to "pro" tier for safety if tier is not specified
      const templateTier = template.tier || ("pro" as TemplateTier);
      return canAccessTemplate(userPlan, templateTier);
    });

    // Filter by group if provided
    if (group) {
      templates = templates.filter((t) => t.group === group);
    }

    // Filter by tag if provided
    if (tag) {
      templates = templates.filter((t) => t.tags.includes(tag));
    }

    // Search by name or description if provided
    if (search) {
      const searchLower = search.toLowerCase();
      templates = templates.filter(
        (t) =>
          t.name.toLowerCase().includes(searchLower) ||
          t.description.toLowerCase().includes(searchLower) ||
          t.tags.some((tag) => tag.toLowerCase().includes(searchLower)),
      );
    }

    // Total count after filtering (before pagination)
    const totalCount = templates.length;

    // Apply pagination if page and limit are provided
    if (page && limit) {
      const pageNum = parseInt(page, 10);
      const limitNum = parseInt(limit, 10);
      const offset = (pageNum - 1) * limitNum;
      templates = templates.slice(offset, offset + limitNum);
    } else if (limit) {
      // Legacy support: just limit without pagination
      templates = templates.slice(0, parseInt(limit, 10));
    }

    // Extract all unique tags for filtering UI
    const allTags = Array.from(
      new Set(
        (templatesData as Template[]).flatMap((template) => template.tags),
      ),
    ).sort();

    return NextResponse.json(
      {
        success: true,
        data: templates,
        count: templates.length,
        total: totalCount,
        page: page ? parseInt(page, 10) : 1,
        limit: limit ? parseInt(limit, 10) : totalCount,
        allTags,
        userPlan, // Include for client-side edge case handling
      },
      {
        // Opt out of caching with Cache-Control header
        headers: {
          "Cache-Control": "no-store, max-age=0",
        },
      },
    );
  } catch (error) {
    console.error("Error fetching templates:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Failed to fetch templates",
      },
      {
        status: 500,
        headers: {
          "Cache-Control": "no-store, max-age=0",
        },
      },
    );
  }
}
