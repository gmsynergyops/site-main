"use client";

import { useEffect, useCallback, useState } from "react";

export interface UseUnsavedChangesOptions {
  isDirty: boolean;
  message?: string;
}

/**
 * Hook to guard against accidental data loss when a form has unsaved modifications.
 *
 * NOTE ON NEXT.JS APP ROUTER:
 * Next.js App Router does not provide a built-in `routeChangeStart` event like the Pages router.
 * This hook:
 * 1. Attaches a standard browser `beforeunload` listener to warn on tab close, window reload, or hard navigation.
 * 2. Provides `confirmLeave(onProceed)` for in-page actions (such as switching tabs or closing modal drawers).
 * 3. Provides `isDirty` status to show visual badges (dirty dots) on tabs/buttons.
 */
export function useUnsavedChanges({
  isDirty,
  message = "You have unsaved changes. Are you sure you want to leave without saving?",
}: UseUnsavedChangesOptions) {
  const [showPrompt, setShowPrompt] = useState(false);
  const [pendingAction, setPendingAction] = useState<(() => void) | null>(null);

  // Browser level beforeunload listener
  useEffect(() => {
    if (!isDirty) return;

    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      // Required for modern browsers
      e.returnValue = message;
      return message;
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [isDirty, message]);

  /**
   * Guards in-page tab switches or custom closures.
   * If form is dirty, opens a confirmation state. Otherwise, immediately executes onProceed().
   */
  const confirmLeave = useCallback(
    (onProceed: () => void) => {
      if (!isDirty) {
        onProceed();
        return;
      }
      setPendingAction(() => onProceed);
      setShowPrompt(true);
    },
    [isDirty]
  );

  const handleProceed = useCallback(() => {
    setShowPrompt(false);
    if (pendingAction) {
      pendingAction();
      setPendingAction(null);
    }
  }, [pendingAction]);

  const handleCancel = useCallback(() => {
    setShowPrompt(false);
    setPendingAction(null);
  }, []);

  return {
    isDirty,
    confirmLeave,
    showPrompt,
    handleProceed,
    handleCancel,
    message,
  };
}
