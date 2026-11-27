"use client";

import React from "react";
import { AlertCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface CmsDraftAlertProps {
  draftBlockKeys: Set<string>;
}

export function CmsDraftAlert({ draftBlockKeys }: CmsDraftAlertProps) {
  if (draftBlockKeys.size === 0) return null;

  return (
    <div className="bg-amber-500/10 border border-amber-500/30 text-amber-900 dark:text-amber-200 px-4 py-3 rounded-lg flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs sm:text-sm shadow-xs">
      <div className="flex items-center gap-2">
        <AlertCircle className="w-4 h-4 sm:w-5 sm:h-5 text-amber-600 dark:text-amber-400 shrink-0" />
        <span>
          You have {draftBlockKeys.size} saved local draft{draftBlockKeys.size > 1 ? "s" : ""} for this page (
          <span className="font-mono font-semibold">{Array.from(draftBlockKeys).join(", ")}</span>). Click &ldquo;Edit Section&rdquo; on the card to review or restore.
        </span>
      </div>
      <Badge variant="outline" className="text-xs bg-amber-500/20 text-amber-800 dark:text-amber-200 border-amber-400 shrink-0">
        {draftBlockKeys.size} Saved Draft{draftBlockKeys.size > 1 ? "s" : ""}
      </Badge>
    </div>
  );
}

