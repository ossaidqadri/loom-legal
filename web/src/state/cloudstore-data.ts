// DEPRECATED: Use src/state/collections.ts instead
// This file is maintained for backward compatibility during migration
import { computed } from "nanostores";
import type { Document, IFolderItem } from "@shared-types";
import { $collections } from "./collections";

// Legacy exports for backward compatibility - using computed stores
export const $folders = computed(
  $collections,
  (collections) => collections.folders,
);
export const $documents = computed(
  $collections,
  (collections) => collections.documents,
);
export const $foldersLoading = computed(
  $collections,
  (collections) => collections.isLoading.folders,
);
export const $documentsLoading = computed(
  $collections,
  (collections) => collections.isLoading.documents,
);

// Legacy functions (will be removed after migration)
export function startGlobalWatchers(userId: string) {
  console.warn(
    "startGlobalWatchers is deprecated. Use initializeCollectionWatchers from collections.ts instead.",
  );
  // No-op - now handled by new unified system
}

export function stopGlobalWatchers() {
  console.warn(
    "stopGlobalWatchers is deprecated. Use cleanupCollectionWatchers from collections.ts instead.",
  );
  // No-op - now handled by new unified system
}
