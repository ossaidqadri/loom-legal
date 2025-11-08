"use client";

import { useEffect } from "react";
import { useStore } from "@nanostores/react";
import { $onboarding, onboardingActions } from "@/state/onboarding";
import { $auth } from "@/state/auth";
import { onboardingToast, onboardingSteps } from "@/lib/onboarding-toast";
import { cloudStorePreferences } from "@/lib/cloudstore-preferences";

export function GuidedTour() {
  const onboardingState = useStore($onboarding);
  const authState = useStore($auth);

  useEffect(() => {
    if (!onboardingState.isActive || !authState.isAuthenticated) {
      onboardingToast.dismiss();
      return;
    }

    const { currentStep } = onboardingState;

    const handleNext = () => {
      onboardingActions.nextStep();
    };

    const handleSkip = async () => {
      onboardingActions.skipTour();
      if (authState.user?.id) {
        await cloudStorePreferences.updateOnboardingStatus(
          authState.user.id,
          true,
          0
        );
      }
    };

    const saveProgress = async (step: number) => {
      if (authState.user?.id) {
        await cloudStorePreferences.updateOnboardingStatus(
          authState.user.id,
          false,
          step as any
        );
      }
    };

    switch (currentStep) {
      case 1:
        saveProgress(1);
        onboardingToast.show({
          step: 1,
          title: onboardingSteps.step1.title,
          description: onboardingSteps.step1.description,
          onNext: handleNext,
          onSkip: handleSkip,
        });
        break;

      case 2:
        saveProgress(2);
        onboardingToast.show({
          step: 2,
          title: onboardingSteps.step2.title,
          description: onboardingSteps.step2.description,
          onNext: handleNext,
          onSkip: handleSkip,
        });
        break;

      case 3:
        saveProgress(3);
        onboardingToast.show({
          step: 3,
          title: onboardingSteps.step3.title,
          description: onboardingSteps.step3.description,
          onNext: handleNext,
          onSkip: handleSkip,
        });
        break;

      case 4:
        saveProgress(4);
        onboardingToast.show({
          step: 4,
          title: onboardingSteps.step4.title,
          description: onboardingSteps.step4.description,
          actionLabel: "Finish Tour",
          onAction: async () => {
            onboardingActions.completeTour();
            if (authState.user?.id) {
              await cloudStorePreferences.updateOnboardingStatus(
                authState.user.id,
                true,
                0
              );
            }
          },
          onSkip: handleSkip,
        });
        break;

      default:
        onboardingToast.dismiss();
        break;
    }

    return () => {
      if (currentStep === 0) {
        onboardingToast.dismiss();
      }
    };
  }, [onboardingState.currentStep, onboardingState.isActive, authState.isAuthenticated, authState.user?.id]);

  return null;
}
