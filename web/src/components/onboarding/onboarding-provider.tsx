"use client";

import { useEffect, useState } from "react";
import { useStore } from "@nanostores/react";
import { $auth } from "@/state/auth";
import { $cloudStoreReady } from "@/lib/cloudstore";
import { onboardingActions } from "@/state/onboarding";
import { cloudStorePreferences } from "@/lib/cloudstore-preferences";
import { GuidedTour } from "./guided-tour";

export function OnboardingProvider({ children }: { children?: React.ReactNode }) {
  const authState = useStore($auth);
  const cloudStoreReady = useStore($cloudStoreReady);
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    if (!authState.isAuthenticated || !authState.user?.id || !authState.isInitialized) {
      return;
    }

    if (!cloudStoreReady) {
      console.log("OnboardingProvider: Waiting for CloudStore to be ready");
      return;
    }

    const initializeOnboarding = async () => {
      try {
        onboardingActions.setLoading(true);

        const preferences = await cloudStorePreferences.getUserPreferences(
          authState.user!.id
        );

        if (!preferences) {
          console.log("No preferences found, initializing for new user");
          await cloudStorePreferences.initializeUserPreferences(authState.user!.id);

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

    const unwatch = cloudStorePreferences.watchUserPreferences(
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
  }, [authState.isAuthenticated, authState.user?.id, authState.isInitialized, cloudStoreReady]);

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
