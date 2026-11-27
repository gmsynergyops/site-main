"use client";

import React, { createContext, useContext, useMemo } from "react";

type CmsDataStore = Record<string, any>;

const CmsDataContext = createContext<CmsDataStore>({});

export function CmsDataProvider({
  initialData,
  children,
}: {
  initialData: CmsDataStore;
  children: React.ReactNode;
}) {
  const parentData = useContext(CmsDataContext);
  const merged = useMemo(
    () => ({ ...parentData, ...initialData }),
    [parentData, initialData]
  );

  return (
    <CmsDataContext.Provider value={merged}>
      {children}
    </CmsDataContext.Provider>
  );
}

/**
 * Hook to retrieve DB-hydrated CMS page data for a given pageSlug.
 * Returns null if not provided in the current context tree.
 */
export function useCmsData<T = any>(pageSlug: string): T | null {
  const data = useContext(CmsDataContext);
  return (data[pageSlug] as T) || null;
}

