/**
 * API Middleware for Server-side Auth
 * Extracts user plan from request cookies for server-side template filtering
 */

import { cookies } from "next/headers";
import type { UserPlan } from "@shared-types/api/templates";

/**
 * Extract user plan from request cookies
 * Decodes the user data cookie and gets the plan from @meta
 * @returns User's subscription plan, or "free" if not authenticated
 */
export async function getUserPlanFromRequest(): Promise<UserPlan> {
  try {
    const cookieStore = await cookies();
    const userData = cookieStore.get("lexa_user_data")?.value;

    // If no user data cookie, return free tier (unauthenticated)
    if (!userData) {
      return "free";
    }

    // Decode the user data from URL encoding
    const decodedUserData = decodeURIComponent(userData);
    const user = JSON.parse(decodedUserData);

    // Extract plan from @meta, default to free if missing
    const plan = user["@meta"]?.plan || "free";

    // Validate that plan is a valid tier
    if (["free", "pro", "enterprise"].includes(plan)) {
      return plan as UserPlan;
    }

    return "free";
  } catch (error) {
    // If any error occurs during extraction, default to free tier
    // This ensures we never break the app due to auth parsing issues
    console.warn("Failed to extract user plan from cookies:", error);
    return "free";
  }
}

/**
 * Extract access token from request cookies
 * @returns Access token or null if not found
 */
export async function getAccessTokenFromRequest(): Promise<string | null> {
  try {
    const cookieStore = await cookies();
    return cookieStore.get("lexa_access_token")?.value || null;
  } catch {
    return null;
  }
}
