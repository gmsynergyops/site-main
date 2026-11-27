"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import { ChevronUp, ChevronDown, Trash2, Copy } from "lucide-react";

interface BilingualArrayControlsProps {
  index: number;
  total: number;
  onMoveUp?: () => void;
  onMoveDown?: () => void;
  onRemove: () => void;
  onDuplicate?: () => void;
  label?: string;
}

export function BilingualArrayControls({
  index,
  total,
  onMoveUp,
  onMoveDown,
  onRemove,
  onDuplicate,
  label,
}: BilingualArrayControlsProps) {
  return (
    <div className="flex items-center gap-1 shrink-0">
      {label && (
        <span className="text-[10px] font-mono font-bold bg-muted px-1.5 py-0.5 rounded text-muted-foreground mr-1">
          {label}
        </span>
      )}

      {/* Move Up */}
      {onMoveUp && (
        <Button
          type="button"
          size="sm"
          variant="ghost"
          onClick={onMoveUp}
          disabled={index === 0}
          title="Move up in both English & Hindi"
          className="h-7 w-7 p-0 text-muted-foreground hover:text-foreground disabled:opacity-25"
        >
          <ChevronUp className="w-3.5 h-3.5" />
        </Button>
      )}

      {/* Move Down */}
      {onMoveDown && (
        <Button
          type="button"
          size="sm"
          variant="ghost"
          onClick={onMoveDown}
          disabled={index === total - 1}
          title="Move down in both English & Hindi"
          className="h-7 w-7 p-0 text-muted-foreground hover:text-foreground disabled:opacity-25"
        >
          <ChevronDown className="w-3.5 h-3.5" />
        </Button>
      )}

      {/* Duplicate */}
      {onDuplicate && (
        <Button
          type="button"
          size="sm"
          variant="ghost"
          onClick={onDuplicate}
          title="Duplicate item across English & Hindi"
          className="h-7 w-7 p-0 text-muted-foreground hover:text-foreground"
        >
          <Copy className="w-3 h-3" />
        </Button>
      )}

      {/* Delete / Remove */}
      <Button
        type="button"
        size="sm"
        variant="ghost"
        onClick={onRemove}
        title="Remove item from both English & Hindi"
        className="h-7 w-7 p-0 text-destructive/70 hover:text-destructive hover:bg-destructive/10"
      >
        <Trash2 className="w-3.5 h-3.5" />
      </Button>
    </div>
  );
}

