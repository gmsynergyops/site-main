"use client";

import React, { createContext, useContext, useEffect, useState, useCallback } from "react";

interface AdminCountsState {
  callbacks: number;
  appointments: number;
  emergency: number;
  isLoading: boolean;
  refreshCounts: () => Promise<void>;
  decrementCallbacks: (by?: number) => void;
  decrementAppointments: (by?: number) => void;
  decrementEmergency: (by?: number) => void;
  clearEmergency: () => void;
  setCounts: (counts: { callbacks?: number; appointments?: number; emergency?: number }) => void;
}

const AdminCountsContext = createContext<AdminCountsState | null>(null);

export function AdminCountsProvider({
  children,
  initialUser,
}: {
  children: React.ReactNode;
  initialUser?: any;
}) {
  const [counts, setLocalCounts] = useState({
    callbacks: 0,
    appointments: 0,
    emergency: 0,
  });
  const [isLoading, setIsLoading] = useState(false);

  const refreshCounts = useCallback(async () => {
    try {
      setIsLoading(true);
      const [apptRes, cbRes] = await Promise.allSettled([
        fetch("/api/admin/appointments?limit=1"),
        fetch("/api/admin/callbacks?limit=1"),
      ]);

      let newAppts = 0;
      let newEmergency = 0;
      let newCallbacks = 0;

      if (apptRes.status === "fulfilled" && apptRes.value.ok) {
        const apptData = await apptRes.value.json();
        if (apptData?.stats) {
          newAppts = apptData.stats.pending || 0;
          newEmergency = apptData.stats.emergency || 0;
        }
      }

      if (cbRes.status === "fulfilled" && cbRes.value.ok) {
        const cbData = await cbRes.value.json();
        if (cbData?.stats) {
          newCallbacks = cbData.stats.pending || 0;
        }
      }

      setLocalCounts({
        appointments: newAppts,
        emergency: newEmergency,
        callbacks: newCallbacks,
      });
    } catch {
      // Background count fetch failure handled silently
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Initial fetch and 60-second visibility-aware interval
  useEffect(() => {
    refreshCounts();

    const intervalId = setInterval(() => {
      if (typeof document !== "undefined" && document.visibilityState === "visible") {
        refreshCounts();
      }
    }, 60_000);

    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        refreshCounts();
      }
    };

    const handleCustomRefresh = () => {
      refreshCounts();
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("admin:refresh-counts", handleCustomRefresh);

    return () => {
      clearInterval(intervalId);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("admin:refresh-counts", handleCustomRefresh);
    };
  }, [refreshCounts]);

  const decrementCallbacks = useCallback((by = 1) => {
    setLocalCounts((prev) => ({
      ...prev,
      callbacks: Math.max(0, prev.callbacks - by),
    }));
  }, []);

  const decrementAppointments = useCallback((by = 1) => {
    setLocalCounts((prev) => ({
      ...prev,
      appointments: Math.max(0, prev.appointments - by),
    }));
  }, []);

  const decrementEmergency = useCallback((by = 1) => {
    setLocalCounts((prev) => ({
      ...prev,
      emergency: Math.max(0, prev.emergency - by),
    }));
  }, []);

  const clearEmergency = useCallback(() => {
    setLocalCounts((prev) => ({
      ...prev,
      emergency: 0,
    }));
  }, []);

  const setCounts = useCallback(
    (newCounts: { callbacks?: number; appointments?: number; emergency?: number }) => {
      setLocalCounts((prev) => ({
        ...prev,
        ...newCounts,
      }));
    },
    []
  );

  return (
    <AdminCountsContext.Provider
      value={{
        ...counts,
        isLoading,
        refreshCounts,
        decrementCallbacks,
        decrementAppointments,
        decrementEmergency,
        clearEmergency,
        setCounts,
      }}
    >
      {children}
    </AdminCountsContext.Provider>
  );
}

export function useAdminCounts() {
  const context = useContext(AdminCountsContext);
  if (!context) {
    throw new Error("useAdminCounts must be used within an AdminCountsProvider");
  }
  return context;
}
