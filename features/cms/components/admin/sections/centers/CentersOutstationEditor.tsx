"use client";

import React from "react";
import { MapPin, Plus, FileText, ListChecks } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { BilingualArrayControls } from "@features/cms/components/admin/BilingualArrayControls";
import type { SectionEditorProps } from "@features/cms/types/cms-editor.types";

export function CentersOutstationEditor(props: SectionEditorProps) {
  const {
    activeLang,
    activeContent,
    setField,
    handleAddArrayItem,
    handleRemoveArrayItem,
    handleMoveArrayItem,
    handleUpdateArrayItemField,
  } = props;

  const sections: any[] = Array.isArray(activeContent?.sections) ? activeContent.sections : [];

  return (
    <div className="space-y-6">
      {/* 1. Outstation Support Header */}
      <div className="p-4 rounded-xl border border-border/70 bg-card space-y-4">
        <div className="flex items-center gap-2 pb-2 border-b">
          <MapPin className="w-4 h-4 text-primary" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
            {activeLang === "en" ? "Outstation Support Header" : "बाहरी रोगी सहायता शीर्षक"}
          </h3>
        </div>

        <div>
          <Label className="text-xs font-semibold">
            {activeLang === "en" ? "Page Headline" : "मुख्य शीर्षक"}
          </Label>
          <Input
            value={activeContent?.heroTitle || ""}
            onChange={(e) => setField("heroTitle", e.target.value)}
            placeholder="Your Care Journey, Coordinated."
            className={`h-9 mt-1 text-xs font-medium ${activeLang === "hi" ? "font-hindi" : ""}`}
          />
        </div>

        <div>
          <Label className="text-xs font-semibold">
            {activeLang === "en" ? "Page Subtitle" : "उपशीर्षक"}
          </Label>
          <Textarea
            rows={2}
            value={activeContent?.heroSubtitle || ""}
            onChange={(e) => setField("heroSubtitle", e.target.value)}
            placeholder="Coming to Gorakhpur from another city or town? Our team helps coordinate your visit..."
            className={`mt-1 text-xs resize-y ${activeLang === "hi" ? "font-hindi" : ""}`}
          />
        </div>
      </div>

      {/* 2. Journey Steps & Outreach Sections */}
      <div className="p-4 rounded-xl border border-border/70 bg-card space-y-4">
        <div className="flex items-center justify-between pb-2 border-b">
          <div className="flex items-center gap-2">
            <FileText className="w-4 h-4 text-primary" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
              {activeLang === "en"
                ? `Journey Steps & Outreach (${sections.length})`
                : `यात्रा चरण एवं आउटरीच (${sections.length})`}
            </h3>
          </div>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() =>
              handleAddArrayItem("sections", {
                title: "New Step",
                description: [""],
                items: [],
              })
            }
            className="h-8 text-xs flex items-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Step</span>
          </Button>
        </div>

        <div className="space-y-4">
          {sections.map((sec: any, idx: number) => {
            const descText = Array.isArray(sec?.description)
              ? sec.description.join("\n\n")
              : sec?.description || "";
            const itemsList: string[] = Array.isArray(sec?.items) ? sec.items : [];

            return (
              <div key={idx} className="p-3.5 bg-muted/30 border rounded-xl space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded bg-primary/10 text-primary shrink-0">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  <Input
                    value={sec?.title || ""}
                    onChange={(e) =>
                      handleUpdateArrayItemField("sections", idx, "title", e.target.value)
                    }
                    placeholder="Step Title (e.g. BEFORE YOU TRAVEL)"
                    className={`h-8 text-xs font-bold flex-1 ${activeLang === "hi" ? "font-hindi" : ""}`}
                  />
                  <BilingualArrayControls
                    index={idx}
                    total={sections.length}
                    onMoveUp={() => handleMoveArrayItem("sections", idx, "up")}
                    onMoveDown={() => handleMoveArrayItem("sections", idx, "down")}
                    onRemove={() => handleRemoveArrayItem("sections", idx)}
                  />
                </div>

                <div>
                  <Label className="text-[11px] text-muted-foreground">Description</Label>
                  <Textarea
                    rows={2}
                    value={descText}
                    onChange={(e) =>
                      handleUpdateArrayItemField(
                        "sections",
                        idx,
                        "description",
                        e.target.value
                          .split("\n\n")
                          .map((p) => p.trim())
                          .filter(Boolean)
                      )
                    }
                    className={`mt-1 text-xs resize-y ${activeLang === "hi" ? "font-hindi" : ""}`}
                  />
                </div>

                <div>
                  <Label className="text-[11px] text-muted-foreground flex items-center gap-1 mb-1">
                    <ListChecks className="w-3 h-3" />
                    <span>Checklist Items (one per line)</span>
                  </Label>
                  <Textarea
                    rows={3}
                    value={itemsList.join("\n")}
                    onChange={(e) =>
                      handleUpdateArrayItemField(
                        "sections",
                        idx,
                        "items",
                        e.target.value
                          .split("\n")
                          .map((s) => s.trim())
                          .filter(Boolean)
                      )
                    }
                    placeholder="One checklist item per line..."
                    className={`text-xs resize-y ${activeLang === "hi" ? "font-hindi" : ""}`}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
