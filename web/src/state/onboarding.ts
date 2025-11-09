import { atom, computed } from "nanostores";

export type OnboardingStep = 0 | 1 | 2 | 3 | 4;

export interface OnboardingState {
  currentStep: OnboardingStep;
  isActive: boolean;
  hasCompletedOnboarding: boolean;
  isLoading: boolean;
}

const initialState: OnboardingState = {
  currentStep: 0,
  isActive: false,
  hasCompletedOnboarding: false,
  isLoading: false,
};

export const $onboarding = atom<OnboardingState>(initialState);

export const $onboardingProgress = computed($onboarding, (state) => {
  const totalSteps = 4;
  return {
    current: state.currentStep,
    total: totalSteps,
    percentage: state.currentStep > 0 ? (state.currentStep / totalSteps) * 100 : 0,
  };
});

export const onboardingActions = {
  startTour(): void {
    const state = $onboarding.get();
    console.log("Onboarding: Starting tour");
    $onboarding.set({
      ...state,
      isActive: true,
      currentStep: 1,
      hasCompletedOnboarding: false,
    });
  },

  nextStep(): void {
    const state = $onboarding.get();
    if (state.currentStep < 4) {
      const nextStep = (state.currentStep + 1) as OnboardingStep;
      console.log(`Onboarding: Moving to step ${nextStep}`);
      $onboarding.set({
        ...state,
        currentStep: nextStep,
      });
    } else {
      this.completeTour();
    }
  },

  completeStep(stepNumber: OnboardingStep): void {
    const state = $onboarding.get();
    if (state.currentStep === stepNumber) {
      this.nextStep();
    }
  },

  skipTour(): void {
    console.log("Onboarding: Tour skipped by user");
    this.completeTour();
  },

  completeTour(): void {
    console.log("Onboarding: Tour completed");
    $onboarding.set({
      currentStep: 0,
      isActive: false,
      hasCompletedOnboarding: true,
      isLoading: false,
    });
  },

  restartTour(): void {
    const state = $onboarding.get();
    console.log("Onboarding: Restarting tour from Quick Start");
    $onboarding.set({
      ...state,
      isActive: true,
      currentStep: 1,
    });
  },

  setLoading(loading: boolean): void {
    const state = $onboarding.get();
    $onboarding.set({
      ...state,
      isLoading: loading,
    });
  },

  reset(): void {
    console.log("Onboarding: Resetting state");
    $onboarding.set(initialState);
  },

  setState(newState: Partial<OnboardingState>): void {
    const state = $onboarding.get();
    $onboarding.set({
      ...state,
      ...newState,
    });
  },
};
