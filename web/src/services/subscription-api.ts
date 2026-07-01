import type { IUserProfile } from "@shared-types";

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
   * Update user subscription plan.
   * Subscription management via Clerk is not yet implemented.
   * This is a stub that returns success=false.
   */
  async updateUserSubscription(
    _userId: string,
    _request: UpdateSubscriptionRequest,
  ): Promise<UpdateSubscriptionResponse> {
    return {
      success: false,
      error: "Subscription management not yet implemented with Clerk",
    };
  }
}

export const subscriptionApi = new SubscriptionAPIService();
