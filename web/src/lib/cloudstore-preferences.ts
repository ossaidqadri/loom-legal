import cloudStore, { $cloudStoreReady } from "@/lib/cloudstore";
import type { OnboardingStep } from "@/state/onboarding";

export interface UserPreferences {
  userId: string;
  onboardingCompleted: boolean;
  onboardingStep: OnboardingStep;
  lastOnboardingDate?: string;
  theme?: "light" | "dark" | "system";
  language?: string;
  notifications?: {
    email: boolean;
    push: boolean;
    desktop: boolean;
  };
  timestamp: {
    createdAt: string;
    updatedAt: string;
  };
}

const PREFERENCES_COLLECTION = "userPreferences";

export const cloudStorePreferences = {
  async getUserPreferences(userId: string): Promise<UserPreferences | null> {
    if (!$cloudStoreReady.get()) {
      console.warn("CloudStore not ready");
      return null;
    }

    try {
      const collection = cloudStore.collection(PREFERENCES_COLLECTION);
      const preferences = await collection.get(userId);
      return preferences as UserPreferences | null;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      if (errorMessage.includes("does not exist")) {
        console.log("UserPreferences collection doesn't exist yet - will be created on first insert");
        return null;
      }
      console.error("Failed to get user preferences:", error);
      return null;
    }
  },

  async initializeUserPreferences(userId: string): Promise<boolean> {
    if (!$cloudStoreReady.get()) {
      console.warn("CloudStore not ready");
      return false;
    }

    try {
      const collection = cloudStore.collection(PREFERENCES_COLLECTION);

      let existingPrefs = null;
      try {
        existingPrefs = await collection.get(userId);
      } catch (getError) {
        const errorMessage = getError instanceof Error ? getError.message : String(getError);
        if (!errorMessage.includes("does not exist")) {
          throw getError;
        }
      }

      if (existingPrefs) {
        console.log("User preferences already exist, skipping initialization");
        return true;
      }

      const now = new Date().toISOString();
      const defaultPreferences: UserPreferences = {
        userId,
        onboardingCompleted: false,
        onboardingStep: 0,
        theme: "system",
        language: "en",
        notifications: {
          email: true,
          push: false,
          desktop: false,
        },
        timestamp: {
          createdAt: now,
          updatedAt: now,
        },
      };

      await collection.set(userId, defaultPreferences);
      console.log("User preferences initialized successfully - collection created");
      return true;
    } catch (error) {
      console.error("Failed to initialize user preferences:", error);
      return false;
    }
  },

  async updateOnboardingStatus(
    userId: string,
    completed: boolean,
    step: OnboardingStep = 0
  ): Promise<boolean> {
    if (!$cloudStoreReady.get()) {
      console.warn("CloudStore not ready");
      return false;
    }

    try {
      const collection = cloudStore.collection(PREFERENCES_COLLECTION);

      let currentPrefs = null;
      try {
        currentPrefs = await collection.get(userId);
      } catch (getError) {
        const errorMessage = getError instanceof Error ? getError.message : String(getError);
        if (!errorMessage.includes("does not exist")) {
          throw getError;
        }
      }

      if (!currentPrefs) {
        console.warn("User preferences not found, initializing first");
        await this.initializeUserPreferences(userId);
      }

      const updatedPreferences: Partial<UserPreferences> = {
        userId,
        onboardingCompleted: completed,
        onboardingStep: step,
        lastOnboardingDate: completed ? new Date().toISOString() : undefined,
        timestamp: {
          createdAt: currentPrefs?.timestamp?.createdAt || new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
      };

      await collection.set(userId, {
        ...currentPrefs,
        ...updatedPreferences,
      });

      console.log(`Onboarding status updated: completed=${completed}, step=${step}`);
      return true;
    } catch (error) {
      console.error("Failed to update onboarding status:", error);
      return false;
    }
  },

  async updatePreference(
    userId: string,
    key: keyof Omit<UserPreferences, "userId" | "timestamp">,
    value: any
  ): Promise<boolean> {
    if (!$cloudStoreReady.get()) {
      console.warn("CloudStore not ready");
      return false;
    }

    try {
      const collection = cloudStore.collection(PREFERENCES_COLLECTION);

      let currentPrefs = null;
      try {
        currentPrefs = await collection.get(userId);
      } catch (getError) {
        const errorMessage = getError instanceof Error ? getError.message : String(getError);
        if (!errorMessage.includes("does not exist")) {
          throw getError;
        }
      }

      if (!currentPrefs) {
        console.warn("User preferences not found");
        return false;
      }

      const updatedPreferences = {
        ...currentPrefs,
        [key]: value,
        timestamp: {
          createdAt: currentPrefs.timestamp.createdAt,
          updatedAt: new Date().toISOString(),
        },
      };

      await collection.set(userId, updatedPreferences);
      console.log(`Preference ${key} updated successfully`);
      return true;
    } catch (error) {
      console.error(`Failed to update preference ${key}:`, error);
      return false;
    }
  },

  watchUserPreferences(
    userId: string,
    callback: (preferences: UserPreferences | null) => void
  ): (() => void) | null {
    if (!$cloudStoreReady.get()) {
      console.warn("CloudStore not ready");
      return null;
    }

    try {
      const collection = cloudStore.collection(PREFERENCES_COLLECTION);
      const unwatch = collection.watch(
          cloudStore.query.where("userId", "EQUAL", userId),
          (data) => {
            const preferences = data?.[0] as UserPreferences | undefined;
            callback(preferences || null);
          }
        );

      return unwatch;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      if (errorMessage.includes("does not exist")) {
        console.log("UserPreferences collection doesn't exist yet - watch will be established after collection is created");
        return null;
      }
      console.error("Failed to watch user preferences:", error);
      return null;
    }
  },
};
