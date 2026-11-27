"use client";

import React from "react";
import { Plus, HelpCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { BilingualArrayControls } from "@features/cms/components/admin/BilingualArrayControls";
import type { SectionEditorProps } from "@features/cms/types/cms-editor.types";

export function FaqsSectionEditor(props: SectionEditorProps) {
  const {
    activeLang,
    activeContent,
    handleAddArrayItem,
    handleRemoveArrayItem,
    handleMoveArrayItem,
    handleUpdateArrayItemField,
  } = props;

  const items = Array.isArray(activeContent?.items) ? activeContent.items : [];

  return (
    <div className="space-y-6">
      <div className="p-4 rounded-xl border border-border/70 bg-card space-y-4">
        <div className="flex items-center justify-between pb-2 border-b">
          <div className="flex items-center gap-2">
            <HelpCircle className="w-4 h-4 text-primary" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
              Frequently Asked Questions ({items.length})
            </h3>
          </div>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => {
              handleAddArrayItem("items", {
                id: `faq-${Date.now()}`,
                question: "New Patient Question?",
                answer: "Comprehensive answer explaining the medical service.",
              });
            }}
            className="h-8 text-xs flex items-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Question</span>
          </Button>
        </div>

        <div className="space-y-3">
          {items.map((faq: any, idx: number) => (
            <div key={faq.id || idx} className="p-3 bg-muted/30 border rounded-lg space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-mono font-bold text-muted-foreground shrink-0 w-7">
                  Q{idx + 1}
                </span>
                <Input
                  placeholder="Enter FAQ Question..."
                  value={faq.question || faq.q || ""}
                  onChange={(e) =>
                    handleUpdateArrayItemField("items", idx, "question", e.target.value)
                  }
                  className={`h-8 text-xs font-semibold flex-1 ${activeLang === "hi" ? "font-hindi" : ""}`}
                />
                <BilingualArrayControls
                  index={idx}
                  total={items.length}
                  onMoveUp={() => handleMoveArrayItem("items", idx, "up")}
                  onMoveDown={() => handleMoveArrayItem("items", idx, "down")}
                  onRemove={() => handleRemoveArrayItem("items", idx)}
                />
              </div>
              <Textarea
                rows={2}
                placeholder="Enter FAQ Answer..."
                value={faq.answer || faq.a || ""}
                onChange={(e) =>
                  handleUpdateArrayItemField("items", idx, "answer", e.target.value)
                }
                className={`text-xs leading-relaxed resize-y ${activeLang === "hi" ? "font-hindi" : ""}`}
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
