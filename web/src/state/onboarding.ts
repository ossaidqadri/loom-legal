import { atom, computed } from "nanostores";

const STORAGE_KEY = "loom-legal-onboarding-completed";
const STARTED_KEY = "loom-legal-onboarding-started";
const SKIPPED_KEY = "loom-legal-onboarding-skipped";

export const onboardingState = atom({
  isActive: false,
  currentStep: "welcome",
  completedSteps: [] as string[],
  hasCompletedOnboarding: false,
});

export const isOnboardingActive = computed(
  onboardingState,
  (s) => s.isActive && !s.hasCompletedOnboarding,
);

export const onboardingActions = {
  start: () => {
    onboardingState.set({ ...onboardingState.get(), isActive: true });
    if (typeof window !== "undefined") {
      localStorage.setItem(STARTED_KEY, "true");
    }
  },

  complete: () => {
    onboardingState.set({
      ...onboardingState.get(),
      isActive: false,
      hasCompletedOnboarding: true,
    });
    if (typeof window !== "undefined") {
      localStorage.setItem(STORAGE_KEY, "true");
    }
  },

  skip: () => {
    onboardingState.set({
      ...onboardingState.get(),
      isActive: false,
      hasCompletedOnboarding: true,
    });
    if (typeof window !== "undefined") {
      localStorage.setItem(STORAGE_KEY, "true");
      localStorage.setItem(SKIPPED_KEY, "true");
    }
  },

  restart: () => {
    if (typeof window !== "undefined") {
      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem(STARTED_KEY);
      localStorage.removeItem(SKIPPED_KEY);
    }
    onboardingState.set({
      isActive: true,
      currentStep: "welcome",
      completedSteps: [],
      hasCompletedOnboarding: false,
    });
  },

  hasCompleted: (): boolean => {
    if (typeof window !== "undefined") {
      return localStorage.getItem(STORAGE_KEY) === "true";
    }
    return false;
  },
};
