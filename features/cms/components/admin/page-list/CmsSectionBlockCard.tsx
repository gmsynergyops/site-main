"use client";

import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Video, RotateCcw, Trash2, Edit2 } from "lucide-react";
import type { CmsBlock } from "@features/cms/types/cms-editor.types";

interface CmsSectionBlockCardProps {
  block: CmsBlock;
  hasDraft: boolean;
  isVacanciesPage: boolean;
  onEdit: (block: CmsBlock) => void;
  onDelete?: (block: CmsBlock) => void;
}

export function CmsSectionBlockCard({
  block,
  hasDraft,
  isVacanciesPage,
  onEdit,
  onDelete,
}: CmsSectionBlockCardProps) {
  return (
    <Card className="overflow-hidden border border-border/70 hover:shadow-sm transition-all group flex flex-col justify-between">
      <CardHeader className="bg-muted/20 border-b pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs bg-muted px-2 py-0.5 rounded font-bold text-foreground">
              #{block.order || 1}
            </span>
            <CardTitle className="text-sm font-bold truncate max-w-xs">{block.title}</CardTitle>
          </div>
          <div className="flex items-center gap-1.5">
            {hasDraft && (
              <Badge
                variant="outline"
                className="text-[10px] bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-300 dark:border-amber-700 flex items-center gap-1 font-medium"
              >
                <RotateCcw className="w-2.5 h-2.5" />
                <span>Draft Saved</span>
              </Badge>
            )}
            <Badge variant="outline" className="text-[10px] font-mono capitalize">
              {block.sectionKey}
            </Badge>
          </div>
        </div>
      </CardHeader>

      <CardContent className="p-4 flex-1 flex flex-col justify-between space-y-3">
        <div className="space-y-1.5 text-xs">
          {block.contentEn?.title && (
            <p className="font-semibold text-foreground line-clamp-1">{block.contentEn.title}</p>
          )}
          {block.contentEn?.subtitle && (
            <p className="text-muted-foreground line-clamp-1">{block.contentEn.subtitle}</p>
          )}
          {block.contentEn?.description && (
            <p className="text-muted-foreground/80 line-clamp-2 leading-relaxed">
              {block.contentEn.description}
            </p>
          )}
          {block.contentEn?.videoUrl && (
            <div className="flex items-center gap-1.5 text-[11px] text-primary font-mono truncate">
              <Video className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{block.contentEn.videoUrl}</span>
            </div>
          )}
          {Array.isArray(block.contentEn?.items) && (
            <p className="text-[11px] text-muted-foreground font-mono">
              • Contains {block.contentEn.items.length} structured items
            </p>
          )}
          {Array.isArray(block.contentEn?.paragraphs) && (
            <p className="text-[11px] text-muted-foreground font-mono">
              • {block.contentEn.paragraphs.length} paragraphs configured
            </p>
          )}
        </div>

        <div className="pt-3 border-t flex items-center justify-between">
          <span className="text-[11px] text-muted-foreground">
            Updated by {block.updatedBy || "Admin"}
          </span>
          <div className="flex items-center gap-2">
            {isVacanciesPage && onDelete && (
              <Button
                size="sm"
                variant="outline"
                onClick={() => onDelete(block)}
                className="h-8 text-xs text-destructive hover:bg-destructive/10 border-destructive/30 flex items-center gap-1"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete</span>
              </Button>
            )}
            <Button
              size="sm"
              onClick={() => onEdit(block)}
              className="h-8 text-xs bg-primary text-primary-foreground font-semibold flex items-center gap-1.5"
            >
              <Edit2 className="w-3.5 h-3.5" />
              <span>Edit Section</span>
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

