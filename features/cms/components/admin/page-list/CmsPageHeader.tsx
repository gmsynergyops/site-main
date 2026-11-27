"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import { Layers, RotateCcw, ExternalLink } from "lucide-react";
import type { AvailablePage } from "@features/cms/constants/cms-pages";

interface CmsPageHeaderProps {
  currentPageObj: AvailablePage;
  resyncing: boolean;
  onResync: () => void;
}

export function CmsPageHeader({
  currentPageObj,
  resyncing,
  onResync,
}: CmsPageHeaderProps) {
  return (
    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-border/50 pb-5">
      <div>
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-primary/10 text-primary border border-primary/20">
            <Layers className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Per-Page Visual CMS Studio</h1>
            <p className="text-sm text-muted-foreground">
              Manage Section Blocks, Videos, Metrics, FAQs, and Schemes directly mapped to MongoDB CMS collections
            </p>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2.5">
        <Button
          variant="outline"
          size="sm"
          onClick={onResync}
          disabled={resyncing}
          className="text-xs h-9 flex items-center gap-1.5"
          title="Reload latest data directly from MongoDB collections"
        >
          <RotateCcw className={`w-3.5 h-3.5 ${resyncing ? "animate-spin" : ""}`} />
          <span>{resyncing ? "Syncing..." : "Resync from MongoDB"}</span>
        </Button>

        <Button variant="outline" size="sm" asChild className="h-9">
          <a
            href={currentPageObj.livePath}
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-1.5 text-xs"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>Preview Live {currentPageObj.label}</span>
          </a>
        </Button>
      </div>
    </div>
  );
}

