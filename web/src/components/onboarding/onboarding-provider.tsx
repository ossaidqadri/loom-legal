"use client";

import { useEffect, useState } from "react";
import { useStore } from "@nanostores/react";
import { $auth } from "@/state/auth";
import { onboardingActions } from "@/state/onboarding";
import { userPreferences } from "@/lib/user-preferences"
import { GuidedTour } from "./guided-tour";

export function OnboardingProvider({ children }: { children?: React.ReactNode }) {
  const authState = useStore($auth);
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    if (!authState.isAuthenticated || !authState.user?.id || !authState.isInitialized) {
      return;
    }

    const initializeOnboarding = async () => {
      try {
        onboardingActions.setLoading(true);

        const preferences = await userPreferences.getUserPreferences(
          authState.user!.id
        );

        if (!preferences) {
          console.log("No preferences found, initializing for new user");
          await userPreferences.initializeUserPreferences(authState.user!.id);

          onboardingActions.setState({
            hasCompletedOnboarding: false,
            currentStep: 0,
            isActive: false,
          });
        } else {
          onboardingActions.setState({
            hasCompletedOnboarding: preferences.onboardingCompleted,
            currentStep: preferences.onboardingStep,
            isActive: false,
          });
        }

        setIsInitialized(true);
        onboardingActions.setLoading(false);
      } catch (error) {
        console.error("Failed to initialize onboarding:", error);
        onboardingActions.setLoading(false);
      }
    };

    initializeOnboarding();

    const unwatch = userPreferences.watchUserPreferences(
      authState.user.id,
      (preferences) => {
        if (preferences) {
          onboardingActions.setState({
            hasCompletedOnboarding: preferences.onboardingCompleted,
            currentStep: preferences.onboardingStep,
          });
        }
      }
    );

    return () => {
      if (unwatch) {
        unwatch();
      }
    };
  }, [authState.isAuthenticated, authState.user?.id, authState.isInitialized]);

  useEffect(() => {
    return () => {
      onboardingActions.reset();
    };
  }, []);

  return (
    <>
      {children}
      <GuidedTour />
    </>
  );
}
