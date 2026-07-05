/**
 * Template System Types
 * App-owned legal template catalog types.
 */

export interface TiptapJsonNode {
  type: string;
  attrs?: Record<string, unknown> | null;
  content?: TiptapJsonNode[];
  marks?: Array<{
    type: string;
    attrs?: Record<string, unknown> | null;
  }>;
  text?: string;
}

export interface TiptapJsonDocument {
  type: "doc";
  content?: TiptapJsonNode[];
}

export interface ITemplate {
  id: string;
  name: string;
  description: string;
  content: TiptapJsonDocument;
  group: string;
  tags: string[];
  isPublic: boolean;
  createdAt: string;
}

export type ITemplateSummary = Omit<ITemplate, "content">;

export interface ITemplateAPIResponse {
  success: boolean;
  data: ITemplate;
}

export interface ITemplatesAPIResponse {
  success: boolean;
  data: ITemplateSummary[];
  count: number; // Templates returned on current page
  total: number; // Total templates matching filters
  page: number;
  limit: number;
  allTags: string[];
}
