import type { IUserProfile } from "@shared-types";
import { authApi } from "./api-client";
import { AUTH_ENDPOINTS } from "@/lib/endpoints";

export interface UpdateSubscriptionRequest {
  plan: "free" | "pro" | "enterprise";
  status?: string;
}

export interface UpdateSubscriptionResponse {
  success: boolean;
  message?: string;
  user?: IUserProfile;
  error?: string;
}

export class SubscriptionAPIService {
  /**
   * Update user subscription plan (dev/admin only)
   * This endpoint is only available in development/staging environments
   */
  async updateUserSubscription(
    userId: string,
    request: UpdateSubscriptionRequest,
  ): Promise<UpdateSubscriptionResponse> {
    try {
      const endpoint = AUTH_ENDPOINTS.UPDATE_SUBSCRIPTION(userId);
      const response = await authApi.put<UpdateSubscriptionResponse>(
        endpoint,
        request,
      );
      return response;
    } catch (error) {
      return {
        success: false,
        error:
          error instanceof Error ? error.message : "Failed to update subscription",
      };
    }
  }
}

export const subscriptionApi = new SubscriptionAPIService();
