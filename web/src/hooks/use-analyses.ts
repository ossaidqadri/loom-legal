/**
 * useAnalyses — Analysis CRUD operations
 *
 * Now uses Firestore via firestore-service.ts instead of CloudStore.
 * Analyses are stored in $collections via the Firestore onSnapshot watcher in collections.ts.
 */

import { useStore } from "@nanostores/react";
import type { IAnalysis, IAnalysisCreateInput } from "@shared-types";
import { useCallback, useMemo } from "react";
import { $auth } from "@/state/auth";
import { $collections } from "@/state/collections";
import { createAnalysis, deleteAnalysis } from "@/lib/firestore-service";

export function useAnalyses(documentId: string) {
  const { user } = useStore($auth);
  const collections = useStore($collections);

  // Analyses for this document
  const analyses = useMemo(() => {
    if (!collections?.analyses) return [];
    return (collections.analyses as IAnalysis[])
      .filter((a) => a.documentId === documentId)
      .sort(
        (a, b) =>
          new Date(b.timestamp.createdAt).getTime() -
          new Date(a.timestamp.createdAt).getTime(),
      );
  }, [collections?.analyses, documentId]);

  const isLoading = collections?.isLoading?.analyses ?? true;

  // Create a new analysis
  const create = useCallback(
    async (input: IAnalysisCreateInput): Promise<string | null> => {
      if (!user) return null;
      return createAnalysis(input, user.id);
    },
    [user],
  );

  // Delete an analysis
  const remove = useCallback(async (analysisId: string): Promise<boolean> => {
    return deleteAnalysis(analysisId);
  }, []);

  // Get a specific analysis by ID
  const getAnalysis = useCallback(
    (analysisId: string): IAnalysis | null => {
      return analyses.find((a) => a.id === analysisId) ?? null;
    },
    [analyses],
  );

  return {
    analyses,
    isLoading,
    createAnalysis: create,
    deleteAnalysis: remove,
    getAnalysis,
  };
}
