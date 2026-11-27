"use client";

import React from "react";
import { Target, FileText, Plus, Image as ImageIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import ImageKitUploader from "@features/media/components/admin/ImageKitUploader";
import { BilingualArrayControls } from "@features/cms/components/admin/BilingualArrayControls";
import type { SectionEditorProps } from "@features/cms/types/cms-editor.types";

export function OurMissionEditor(props: SectionEditorProps) {
  const {
    activeLang,
    activeContent,
    setField,
    handleAddArrayItem,
    handleRemoveArrayItem,
    handleMoveArrayItem,
    handleUpdateArrayItemField,
  } = props;

  // Extract paragraphs as array of strings, with fallback to description if needed
  const paragraphs: string[] = Array.isArray(activeContent?.paragraphs)
    ? activeContent.paragraphs
    : typeof activeContent?.description === "string" && activeContent.description.trim()
    ? activeContent.description
        .split("\n\n")
        .map((p: string) => p.trim())
        .filter(Boolean)
    : [];

  return (
    <div className="space-y-6">
      {/* 1. Section Headline / Title */}
      <div className="p-4 rounded-xl border border-border/70 bg-card space-y-4">
        <div className="flex items-center gap-2 pb-2 border-b">
          <Target className="w-4 h-4 text-primary" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
            {activeLang === "en" ? "Section Headline & Title" : "अनुभाग शीर्षक (हैडिंग)"}
          </h3>
        </div>

        <div>
          <Label className="text-xs font-semibold">
            {activeLang === "en" ? "Section Headline / Title (English)" : "शीर्षक / हैडिंग (हिन्दी)"}
          </Label>
          <Input
            value={activeContent?.title || ""}
            onChange={(e) => setField("title", e.target.value)}
            placeholder={activeLang === "en" ? "Our Mission" : "हमारा मिशन"}
            className={`h-9 mt-1 text-xs font-medium ${activeLang === "hi" ? "font-hindi" : ""}`}
          />
        </div>
      </div>

      {/* 2. Mission Narrative Paragraphs (Bilingual Ordered Array) */}
      <div className="p-4 rounded-xl border border-border/70 bg-card space-y-4">
        <div className="flex items-center justify-between pb-2 border-b">
          <div className="flex items-center gap-2">
            <FileText className="w-4 h-4 text-primary" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
              {activeLang === "en"
                ? `Mission Narrative Paragraphs (${paragraphs.length})`
                : `मिशन विवरण पैराग्राफ्स (${paragraphs.length})`}
            </h3>
          </div>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => {
              handleAddArrayItem("paragraphs", "");
            }}
            className="h-8 text-xs flex items-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{activeLang === "en" ? "Add Paragraph" : "पैराग्राफ जोड़ें"}</span>
          </Button>
        </div>

        {paragraphs.length === 0 ? (
          <div className="p-6 text-center border border-dashed rounded-lg text-xs text-muted-foreground">
            {activeLang === "en"
              ? "No paragraphs defined yet. Click \"Add Paragraph\" above to create the first statement."
              : "अभी तक कोई पैराग्राफ नहीं जोड़ा गया है। नया पैराग्राफ जोड़ने के लिए ऊपर दिए बटन पर क्लिक करें।"}
          </div>
        ) : (
          <div className="space-y-3">
            {paragraphs.map((paraText: string, idx: number) => {
              const value = typeof paraText === "string" ? paraText : (paraText as any)?.text || "";
              return (
                <div key={idx} className="p-3 bg-muted/30 border rounded-lg space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-primary flex items-center gap-1.5">
                      <span className="font-mono bg-primary/10 text-primary px-1.5 py-0.5 rounded text-[11px]">
                        P{idx + 1}
                      </span>
                      <span>
                        {activeLang === "en" ? `Paragraph ${idx + 1}` : `पैराग्राफ ${idx + 1}`}
                      </span>
                    </span>

                    <BilingualArrayControls
                      index={idx}
                      total={paragraphs.length}
                      onMoveUp={() => handleMoveArrayItem("paragraphs", idx, "up")}
                      onMoveDown={() => handleMoveArrayItem("paragraphs", idx, "down")}
                      onRemove={() => handleRemoveArrayItem("paragraphs", idx)}
                    />
                  </div>

                  <Textarea
                    rows={3}
                    value={value}
                    onChange={(e) =>
                      handleUpdateArrayItemField("paragraphs", idx, "", e.target.value)
                    }
                    placeholder={
                      activeLang === "en"
                        ? "Enter mission narrative paragraph..."
                        : "मिशन का विवरण पैराग्राफ दर्ज करें..."
                    }
                    className={`text-xs leading-relaxed resize-y ${activeLang === "hi" ? "font-hindi" : ""}`}
                  />
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 3. Featured Mission Image & Graphic */}
      <div className="p-4 rounded-xl border border-border/70 bg-card space-y-4">
        <div className="flex items-center gap-2 pb-2 border-b">
          <ImageIcon className="w-4 h-4 text-primary" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
            {activeLang === "en" ? "Featured Mission Image & Graphic" : "मिशन की मुख्य तस्वीर एवं ग्राफिक"}
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
          <div>
            <Label className="text-xs font-medium">
              {activeLang === "en" ? "Side Graphic / Photo" : "साइड ग्राफिक / फोटो"}
            </Label>
            <div className="mt-1">
              <ImageKitUploader
                value={activeContent?.image}
                onChange={(val: any) =>
                  setField("image", typeof val === "string" ? val : val?.url || "")
                }
                compact={true}
                folder="/hospital-cms/the-synergy-story"
              />
            </div>
          </div>

          <div>
            <Label className="text-xs font-medium">
              {activeLang === "en"
                ? "Image Alt Text (SEO & Accessibility)"
                : "इमेज ऑल्ट टेक्स्ट (SEO और स्क्रीन रीडर)"}
            </Label>
            <Input
              value={activeContent?.imageAlt || ""}
              onChange={(e) => setField("imageAlt", e.target.value)}
              placeholder={
                activeLang === "en"
                  ? "Doctors treating cancer patients at Synergy Hospital"
                  : "सिनर्जी अस्पताल में रोगियों का उपचार"
              }
              className={`h-9 mt-1 text-xs ${activeLang === "hi" ? "font-hindi" : ""}`}
            />
            <p className="text-[11px] text-muted-foreground mt-1.5">
              {activeLang === "en"
                ? "Displayed alongside the mission paragraphs on the Synergy Story page."
                : "सिनर्जी स्टोरी पेज पर मिशन पैराग्राफ के बगल में प्रदर्शित होता है।"}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

