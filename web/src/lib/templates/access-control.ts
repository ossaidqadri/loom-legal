/**
 * Template Access Control Utilities
 * Determines user access to templates based on subscription plan
 */

import type { UserPlan, TemplateTier } from "@shared-types/api/templates";

/**
 * Tier hierarchy: free < pro < enterprise
 * User can access templates at or below their tier level
 */
const TIER_LEVELS: Record<UserPlan | TemplateTier, number> = {
  free: 0,
  pro: 1,
  enterprise: 2,
};

/**
 * Check if user can access a template based on their plan and template tier
 * @param userPlan - User's current subscription plan
 * @param templateTier - Template's required tier
 * @returns true if user can access the template
 */
export function canAccessTemplate(
  userPlan: UserPlan,
  templateTier: TemplateTier | undefined,
): boolean {
  // Default to pro tier for safety if tier is not specified
  const tier = templateTier || ("pro" as TemplateTier);

  const userLevel = TIER_LEVELS[userPlan];
  const requiredLevel = TIER_LEVELS[tier];

  return userLevel >= requiredLevel;
}

/**
 * Get the required tier to access a template
 * @param currentPlan - User's current subscription plan
 * @param templateTier - Template's required tier
 * @returns Required tier to upgrade to, or null if user already has access
 */
export function getRequiredUpgrade(
  currentPlan: UserPlan,
  templateTier: TemplateTier | undefined,
): TemplateTier | null {
  if (canAccessTemplate(currentPlan, templateTier)) {
    return null;
  }
  return templateTier || ("pro" as TemplateTier);
}

/**
 * Filter templates by user's plan
 * @param templates - Array of templates to filter
 * @param userPlan - User's current subscription plan
 * @returns Filtered array of templates user can access
 */
export function filterTemplatesByPlan<T extends { tier?: TemplateTier }>(
  templates: T[],
  userPlan: UserPlan,
): T[] {
  return templates.filter((template) =>
    canAccessTemplate(userPlan, template.tier),
  );
}

/**
 * Get plan upgrade path
 * Returns the next tier user should upgrade to, or null if already at max
 * @param currentPlan - User's current subscription plan
 * @returns Next recommended tier
 */
export function getNextTier(currentPlan: UserPlan): UserPlan | null {
  const tierOrder: UserPlan[] = ["free", "pro", "enterprise"];
  const currentIndex = tierOrder.indexOf(currentPlan);

  if (currentIndex < tierOrder.length - 1) {
    return tierOrder[currentIndex + 1];
  }

  return null;
}
