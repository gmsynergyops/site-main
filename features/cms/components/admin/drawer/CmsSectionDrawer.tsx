"use client";

import React from "react";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import {
  Layers,
  Save,
  Loader2,
  CheckCircle2,
  AlertCircle,
  RotateCcw,
  Sparkles,
  Code2,
} from "lucide-react";
import {
  getBilingualArrayDiscrepancies,
  harmonizeHindiArray,
} from "@features/cms/lib/cms-bilingual-sync";
import type { CmsDrawerForm, SectionEditorProps } from "@features/cms/types/cms-editor.types";
import { SectionEditorRouter } from "../sections/SectionEditorRouter";

export interface CmsSectionDrawerProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (e: React.FormEvent) => void;
  drawerForm: CmsDrawerForm;
  setDrawerForm: React.Dispatch<React.SetStateAction<any>>;
  selectedPage: string;
  editorMode: "visual" | "raw";
  handleModeSwitch: (mode: "visual" | "raw") => void;
  activeLang: "en" | "hi";
  handleLangSwitch: (lang: "en" | "hi") => void;
  rawJsonText: string;
  rawJsonError: string | null;
  handleRawJsonChange: (val: string) => void;
  drawerHasDraft: boolean;
  handleRestoreDraft: () => void;
  handleDiscardDraft: () => void;
  handleSaveDraft: () => void;
  handleDrawerCloseAttempt: () => void;
  saving: boolean;

  // Editor mutation handlers
  setField: (field: string, val: any) => void;
  setNested: (parent: string, child: string, val: any) => void;
  handleAddArrayItem: (arrayPath: string, itemEn: any, itemHi?: any) => void;
  handleRemoveArrayItem: (arrayPath: string, index: number) => void;
  handleMoveArrayItem: (arrayPath: string, fromIndex: number, direction: "up" | "down") => void;
  handleUpdateArrayItemField: (arrayPath: string, index: number, field: string, value: any) => void;
}

export function CmsSectionDrawer({
  isOpen,
  onOpenChange,
  onSubmit,
  drawerForm,
  setDrawerForm,
  selectedPage,
  editorMode,
  handleModeSwitch,
  activeLang,
  handleLangSwitch,
  rawJsonText,
  rawJsonError,
  handleRawJsonChange,
  drawerHasDraft,
  handleRestoreDraft,
  handleDiscardDraft,
  handleSaveDraft,
  handleDrawerCloseAttempt,
  saving,
  setField,
  setNested,
  handleAddArrayItem,
  handleRemoveArrayItem,
  handleMoveArrayItem,
  handleUpdateArrayItemField,
}: CmsSectionDrawerProps) {
  const bilingualDiscrepancies = getBilingualArrayDiscrepancies(
    drawerForm.contentEn,
    drawerForm.contentHi
  );
  const isBilingualInSync = bilingualDiscrepancies.length === 0;
  const activeContent = activeLang === "en" ? drawerForm.contentEn : drawerForm.contentHi;

  const editorProps: SectionEditorProps = {
    selectedPage,
    sectionKey: drawerForm.sectionKey,
    activeLang,
    activeContent,
    drawerForm,
    setField,
    setNested,
    handleAddArrayItem,
    handleRemoveArrayItem,
    handleMoveArrayItem,
    handleUpdateArrayItemField,
  };

  return (
    <Sheet
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) handleDrawerCloseAttempt();
        else onOpenChange(true);
      }}
    >
      <SheetContent className="w-full sm:w-[65vw] sm:max-w-[65vw] max-w-[65vw] overflow-y-auto p-0 flex flex-col">
        <form onSubmit={onSubmit} className="flex flex-col h-full">
          {/* Header */}
          <SheetHeader className="p-5 border-b border-border/50 sticky top-0 bg-background/95 backdrop-blur z-10 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <SheetTitle className="text-lg font-bold flex items-center gap-2">
                  <Layers className="w-5 h-5 text-primary" />
                  <span>Section Studio: {drawerForm.title || drawerForm.sectionKey}</span>
                </SheetTitle>
                <SheetDescription className="text-xs text-muted-foreground mt-0.5">
                  Page: <code className="text-xs font-mono font-bold text-foreground">{selectedPage}</code> ·
                  Key: <code className="text-xs font-mono">{drawerForm.sectionKey}</code>
                </SheetDescription>
              </div>

              <div className="flex items-center gap-2">
                {isBilingualInSync ? (
                  <Badge
                    variant="outline"
                    className="text-[10px] text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border-emerald-300 dark:border-emerald-800 flex items-center gap-1 font-mono py-1 px-2"
                    title="All arrays between English and Hindi have matching lengths"
                  >
                    <CheckCircle2 className="w-3 h-3 text-emerald-500" />
                    <span>Bilingual Parity OK</span>
                  </Badge>
                ) : (
                  <div className="flex items-center gap-1.5">
                    <Badge
                      variant="outline"
                      className="text-[10px] text-amber-700 dark:text-amber-300 bg-amber-500/10 border-amber-300 dark:border-amber-800 flex items-center gap-1 font-mono py-1 px-2"
                      title={`Array drift: ${bilingualDiscrepancies.map((d) => d.path).join(", ")}`}
                    >
                      <AlertCircle className="w-3 h-3 text-amber-500" />
                      <span>{bilingualDiscrepancies.length} Parity Drift</span>
                    </Badge>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        let updatedHi = drawerForm.contentHi;
                        bilingualDiscrepancies.forEach((d) => {
                          updatedHi = harmonizeHindiArray(drawerForm.contentEn, updatedHi, d.path);
                        });
                        setDrawerForm((prev: any) => ({ ...prev, contentHi: updatedHi }));
                        toast.success("Harmonized Hindi array lengths to match English!");
                      }}
                      className="h-7 text-[10px] px-2 border-amber-400 text-amber-700 hover:bg-amber-100 dark:text-amber-300 dark:hover:bg-amber-950/40"
                    >
                      Harmonize Hindi
                    </Button>
                  </div>
                )}

                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleSaveDraft}
                  className="text-xs h-8"
                >
                  <Save className="w-3.5 h-3.5 mr-1" />
                  Save Draft
                </Button>
              </div>
            </div>

            {/* Mode & Language Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              {/* Visual vs Raw JSON mode */}
              <div className="inline-flex rounded-lg bg-muted p-0.5 text-xs">
                <button
                  type="button"
                  onClick={() => handleModeSwitch("visual")}
                  className={`px-3 py-1 font-medium rounded-md transition-all flex items-center gap-1.5 ${
                    editorMode === "visual"
                      ? "bg-background text-foreground shadow-sm font-semibold"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5 text-primary" />
                  <span>Visual Schema Form</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleModeSwitch("raw")}
                  className={`px-3 py-1 font-medium rounded-md transition-all flex items-center gap-1.5 ${
                    editorMode === "raw"
                      ? "bg-background text-foreground shadow-sm font-semibold"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <Code2 className="w-3.5 h-3.5" />
                  <span>Raw JSON Editor</span>
                </button>
              </div>

              {/* Language Switcher */}
              <div className="flex items-center gap-3">
                <div className="inline-flex rounded-lg bg-muted p-0.5 text-xs">
                  <button
                    type="button"
                    onClick={() => handleLangSwitch("en")}
                    className={`px-3 py-1 font-medium rounded-md transition-all ${
                      activeLang === "en"
                        ? "bg-background text-foreground shadow-sm font-semibold"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    English Content
                  </button>
                  <button
                    type="button"
                    onClick={() => handleLangSwitch("hi")}
                    className={`px-3 py-1 font-medium rounded-md transition-all ${
                      activeLang === "hi"
                        ? "bg-background text-foreground shadow-sm font-semibold"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    हिन्दी कंटेंट 
                  </button>
                </div>

                <div className="flex items-center gap-1.5">
                  <Label className="text-xs font-medium">Order</Label>
                  <Input
                    type="number"
                    value={drawerForm.order}
                    onChange={(e) => setDrawerForm({ ...drawerForm, order: Number(e.target.value) })}
                    className="w-16 h-8 text-xs font-mono"
                  />
                </div>
              </div>
            </div>
          </SheetHeader>

          {/* Scoped Local Draft Banner */}
          {drawerHasDraft && (
            <div className="bg-amber-500/10 border-b border-amber-500/30 text-amber-900 dark:text-amber-200 px-6 py-2.5 flex items-center justify-between text-xs shadow-xs">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                <span>An unsaved local draft exists for this section in your browser.</span>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={handleRestoreDraft}
                  className="h-7 text-xs border-amber-500/40 hover:bg-amber-500/20"
                >
                  <RotateCcw className="w-3 h-3 mr-1" />
                  Restore Draft
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  onClick={handleDiscardDraft}
                  className="h-7 text-xs text-muted-foreground hover:text-foreground"
                >
                  Discard
                </Button>
              </div>
            </div>
          )}

          {/* Body */}
          <div className="p-6 space-y-5 flex-1">
            <div>
              <Label className="text-xs font-semibold">Section Administrative Title</Label>
              <Input
                value={drawerForm.title}
                onChange={(e) => setDrawerForm({ ...drawerForm, title: e.target.value })}
                placeholder="e.g. Hero Banner & Video"
                className="h-9 mt-1 text-xs"
                required
              />
            </div>

            {/* RAW JSON EDITOR MODE */}
            {editorMode === "raw" ? (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label className="text-xs font-semibold font-mono">
                    Raw JSON Object ({activeLang.toUpperCase()})
                  </Label>
                  {rawJsonError && (
                    <span className="text-[11px] text-destructive font-medium flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5" />
                      Invalid JSON Syntax
                    </span>
                  )}
                </div>
                <Textarea
                  rows={18}
                  value={rawJsonText}
                  onChange={(e) => handleRawJsonChange(e.target.value)}
                  className="font-mono text-xs leading-relaxed bg-muted/30 border-border/70"
                  placeholder="Enter valid JSON..."
                />
                <p className="text-[11px] text-muted-foreground">
                  Directly edits the schema for <code>content{activeLang.toUpperCase()}</code>. Any custom keys will be saved to MongoDB and synced to disk.
                </p>
              </div>
            ) : (
              /* VISUAL SCHEMA-AWARE FORM ROUTER */
              <SectionEditorRouter {...editorProps} />
            )}
          </div>

          {/* Footer */}
          <SheetFooter className="p-4 border-t border-border/50 sticky bottom-0 bg-background/95 backdrop-blur z-10 flex flex-row items-center justify-between sm:justify-between">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleDrawerCloseAttempt}
              disabled={saving}
              className="text-xs"
            >
              Cancel
            </Button>

            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={handleSaveDraft}
                disabled={saving}
                className="text-xs"
              >
                <Save className="w-3.5 h-3.5 mr-1" />
                Save Draft
              </Button>

              <Button
                type="submit"
                size="sm"
                disabled={saving}
                className="text-xs bg-primary text-primary-foreground font-semibold px-4"
              >
                {saving ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />
                    Saving &amp; Syncing...
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5 mr-1.5" />
                    Save &amp; Sync Section
                  </>
                )}
              </Button>
            </div>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  );
}

