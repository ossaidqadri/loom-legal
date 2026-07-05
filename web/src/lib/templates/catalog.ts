import templatesData from "@/data/templates.json";
import type {
  ITemplate,
  ITemplateSummary,
  TiptapJsonDocument,
} from "@shared-types/api/templates";

type RawTemplate = Omit<ITemplate, "content"> & {
  content: TiptapJsonDocument;
};

const templates = templatesData as RawTemplate[];

export function getTemplates(): ITemplate[] {
  return templates.map((template) => ({
    id: template.id,
    name: template.name,
    description: template.description,
    content: template.content,
    group: template.group,
    tags: template.tags,
    isPublic: template.isPublic,
    createdAt: template.createdAt,
  }));
}

export function getTemplateById(id: string): ITemplate | null {
  return getTemplates().find((template) => template.id === id) ?? null;
}

export function toTemplateSummary(template: ITemplate): ITemplateSummary {
  const { content: _content, ...summary } = template;
  return summary;
}

export function getTemplateSummaries(): ITemplateSummary[] {
  return getTemplates().map(toTemplateSummary);
}

export function getTemplateGroups(): string[] {
  return [...new Set(templates.map((template) => template.group))].sort();
}

export function getTemplateTags(): string[] {
  return [...new Set(templates.flatMap((template) => template.tags))].sort();
}
