import cloudStore from "@/lib/cloudstore";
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
    if (!cloudStore) {
      console.warn("CloudStore not initialized");
      return null;
    }

    try {
      const collection = cloudStore.collection(PREFERENCES_COLLECTION);
      const preferences = await collection.get(userId);
      return preferences as UserPreferences | null;
    } catch (error) {
      console.error("Failed to get user preferences:", error);
      return null;
    }
  },

  async initializeUserPreferences(userId: string): Promise<boolean> {
    if (!cloudStore) {
      console.warn("CloudStore not initialized");
      return false;
    }

    try {
      const collection = cloudStore.collection(PREFERENCES_COLLECTION);

      const existingPrefs = await collection.get(userId);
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
      console.log("User preferences initialized successfully");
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
    if (!cloudStore) {
      console.warn("CloudStore not initialized");
      return false;
    }

    try {
      const collection = cloudStore.collection(PREFERENCES_COLLECTION);
      const currentPrefs = await collection.get(userId);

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
    if (!cloudStore) {
      console.warn("CloudStore not initialized");
      return false;
    }

    try {
      const collection = cloudStore.collection(PREFERENCES_COLLECTION);
      const currentPrefs = await collection.get(userId);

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
    if (!cloudStore) {
      console.warn("CloudStore not initialized");
      return null;
    }

    try {
      const collection = cloudStore.collection(PREFERENCES_COLLECTION);

      const unwatch = cloudStore
        .collection(PREFERENCES_COLLECTION)
        .watch(
          cloudStore.query.where("userId", "EQUAL", userId),
          (data) => {
            const preferences = data?.[0] as UserPreferences | undefined;
            callback(preferences || null);
          }
        );

      return unwatch;
    } catch (error) {
      console.error("Failed to watch user preferences:", error);
      return null;
    }
  },
};
