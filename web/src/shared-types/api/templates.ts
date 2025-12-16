/**
 * Template System Types
 * Defines template tiers, user plans, and template interfaces
 */

export type TemplateTier = "free" | "pro" | "enterprise";
export type UserPlan = "free" | "pro" | "enterprise";

export interface ITemplate {
  id: string;
  name: string;
  description: string;
  content: string;
  group: string;
  tags: string[];
  isPublic: boolean;
  createdAt: string;
  tier?: TemplateTier; // "free", "pro", "enterprise", or undefined (defaults to "pro")
}

export interface ITemplateAccessResponse {
  success: boolean;
  hasAccess: boolean;
  userPlan: UserPlan;
  templateTier: TemplateTier;
  upgradeRequired: boolean;
}

export interface ITemplatesAPIResponse {
  success: boolean;
  data: ITemplate[];
  count: number; // Templates returned on current page
  total: number; // Total templates matching filters
  page: number;
  limit: number;
  allTags: string[];
  userPlan?: UserPlan; // Included for client-side edge case handling
}
