import { NextResponse } from 'next/server';
import templatesData from '@/data/templates.json';

export interface Template {
  id: string;
  name: string;
  description: string;
  content: string;
  group: string;
  tags: string[];
  isPublic: boolean;
  createdAt: string;
}

// GET /api/templates
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const group = searchParams.get('group');
    const search = searchParams.get('search');
    const limit = searchParams.get('limit');

    let templates = templatesData as Template[];

    // Filter by group if provided
    if (group) {
      templates = templates.filter(t => t.group === group);
    }

    // Search by name or description if provided
    if (search) {
      const searchLower = search.toLowerCase();
      templates = templates.filter(
        t =>
          t.name.toLowerCase().includes(searchLower) ||
          t.description.toLowerCase().includes(searchLower) ||
          t.tags.some(tag => tag.toLowerCase().includes(searchLower))
      );
    }

    // Limit results if provided
    if (limit) {
      templates = templates.slice(0, parseInt(limit, 10));
    }

    return NextResponse.json({
      success: true,
      data: templates,
      count: templates.length,
    });
  } catch (error) {
    console.error('Error fetching templates:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to fetch templates',
      },
      { status: 500 }
    );
  }
}

// GET /api/templates/groups - Get all unique groups
export async function GET_GROUPS() {
  try {
    const templates = templatesData as Template[];
    const groups = [...new Set(templates.map(t => t.group))].sort();

    return NextResponse.json({
      success: true,
      data: groups,
      count: groups.length,
    });
  } catch (error) {
    console.error('Error fetching template groups:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to fetch template groups',
      },
      { status: 500 }
    );
  }
}
