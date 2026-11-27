"use client";

import React from "react";
import { Plus, Award } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { BilingualArrayControls } from "@features/cms/components/admin/BilingualArrayControls";
import type { SectionEditorProps } from "@features/cms/types/cms-editor.types";

export function HospitalHighlightsEditor(props: SectionEditorProps) {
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
            <Award className="w-4 h-4 text-primary" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
              Impact Metrics & Milestones ({items.length})
            </h3>
          </div>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => {
              handleAddArrayItem("items", {
                id: `stat-${Date.now()}`,
                icon: "🏥",
                number: "1,000+",
                title: "New Metric",
                description: "Description of medical accomplishment",
              });
            }}
            className="h-8 text-xs flex items-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Metric</span>
          </Button>
        </div>

        <div className="space-y-3">
          {items.map((item: any, idx: number) => (
            <div key={item.id || idx} className="p-3 bg-muted/30 border rounded-lg space-y-2">
              <div className="flex items-center justify-between gap-2">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 flex-1">
                  <div>
                    <Label className="text-[10px] text-muted-foreground">Emoji / Icon</Label>
                    <Input
                      placeholder="🏥"
                      value={item.icon || ""}
                      onChange={(e) =>
                        handleUpdateArrayItemField("items", idx, "icon", e.target.value)
                      }
                      className="h-8 text-xs font-mono mt-0.5"
                    />
                  </div>
                  <div>
                    <Label className="text-[10px] text-muted-foreground">Number / Stat</Label>
                    <Input
                      placeholder="1,00,000+"
                      value={item.number || ""}
                      onChange={(e) =>
                        handleUpdateArrayItemField("items", idx, "number", e.target.value)
                      }
                      className="h-8 text-xs font-bold mt-0.5"
                    />
                  </div>
                  <div>
                    <Label className="text-[10px] text-muted-foreground">Title</Label>
                    <Input
                      placeholder="Patients Treated"
                      value={item.title || ""}
                      onChange={(e) =>
                        handleUpdateArrayItemField("items", idx, "title", e.target.value)
                      }
                      className={`h-8 text-xs font-medium mt-0.5 ${activeLang === "hi" ? "font-hindi" : ""}`}
                    />
                  </div>
                </div>
                <BilingualArrayControls
                  index={idx}
                  total={items.length}
                  onMoveUp={() => handleMoveArrayItem("items", idx, "up")}
                  onMoveDown={() => handleMoveArrayItem("items", idx, "down")}
                  onRemove={() => handleRemoveArrayItem("items", idx)}
                />
              </div>
              <div>
                <Label className="text-[10px] text-muted-foreground">Description Narrative</Label>
                <Input
                  placeholder="Description narrative of milestone..."
                  value={item.description || ""}
                  onChange={(e) =>
                    handleUpdateArrayItemField("items", idx, "description", e.target.value)
                  }
                  className={`h-8 text-xs text-muted-foreground mt-0.5 ${activeLang === "hi" ? "font-hindi" : ""}`}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
