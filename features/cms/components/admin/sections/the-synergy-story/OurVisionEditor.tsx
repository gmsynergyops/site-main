"use client";

import React from "react";
import { Eye, FileText, CheckCircle2, ShieldAlert, Sparkles, Image as ImageIcon, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import ImageKitUploader from "@features/media/components/admin/ImageKitUploader";
import { BilingualArrayControls } from "@features/cms/components/admin/BilingualArrayControls";
import type { SectionEditorProps } from "@features/cms/types/cms-editor.types";

export function OurVisionEditor(props: SectionEditorProps) {
  const {
    activeLang,
    activeContent,
    setField,
    setNested,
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

  const visionPoints: string[] = Array.isArray(activeContent?.visionPoints)
    ? activeContent.visionPoints
    : [];

  const coreValuesList: string[] = Array.isArray(activeContent?.coreValues?.values)
    ? activeContent.coreValues.values
    : [];

  return (
    <div className="space-y-6">
      {/* 1. Section Headline / Title */}
      <div className="p-4 rounded-xl border border-border/70 bg-card space-y-4">
        <div className="flex items-center gap-2 pb-2 border-b">
          <Eye className="w-4 h-4 text-primary" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
            {activeLang === "en" ? "Section Headline & Vision Title" : "अनुभाग मुख्य शीर्षक (हैडिंग)"}
          </h3>
        </div>

        <div>
          <Label className="text-xs font-semibold">
            {activeLang === "en" ? "Section Headline / Title (English)" : "शीर्षक / हैडिंग (हिन्दी)"}
          </Label>
          <Input
            value={activeContent?.title || ""}
            onChange={(e) => setField("title", e.target.value)}
            placeholder={
              activeLang === "en"
                ? "Synergy Super Specialty Hospital & Cancer Institute: A Beacon of Hope in the Fight Against Cancer"
                : "सिनर्जी सुपर स्पेशलिटी अस्पताल और कैंसर संस्थान: कैंसर के खिलाफ लड़ाई में आशा की एक किरण"
            }
            className={`h-9 mt-1 text-xs font-medium ${activeLang === "hi" ? "font-hindi" : ""}`}
          />
        </div>
      </div>

      {/* 2. Vision Narrative Paragraphs (Ordered Array) */}
      <div className="p-4 rounded-xl border border-border/70 bg-card space-y-4">
        <div className="flex items-center justify-between pb-2 border-b">
          <div className="flex items-center gap-2">
            <FileText className="w-4 h-4 text-primary" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
              {activeLang === "en"
                ? `Vision Narrative Paragraphs (${paragraphs.length})`
                : `विजन विवरण पैराग्राफ्स (${paragraphs.length})`}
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
              ? "No narrative paragraphs configured yet. Click \"Add Paragraph\" above."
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
                        ? "Enter vision narrative paragraph..."
                        : "विजन का विवरण पैराग्राफ दर्ज करें..."
                    }
                    className={`text-xs leading-relaxed resize-y ${activeLang === "hi" ? "font-hindi" : ""}`}
                  />
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 3. Core Vision Principles / Directives (Bullet Points) */}
      <div className="p-4 rounded-xl border border-border/70 bg-card space-y-4">
        <div className="flex items-center justify-between pb-2 border-b">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-primary" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
              {activeLang === "en"
                ? `Core Vision Principles & Directives (${visionPoints.length})`
                : `मूल विजन सिद्धांत एवं बिंदु (${visionPoints.length})`}
            </h3>
          </div>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => {
              handleAddArrayItem("visionPoints", "");
            }}
            className="h-8 text-xs flex items-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{activeLang === "en" ? "Add Principle" : "सिद्धांत जोड़ें"}</span>
          </Button>
        </div>

        {visionPoints.length === 0 ? (
          <div className="p-4 text-center border border-dashed rounded-lg text-xs text-muted-foreground">
            {activeLang === "en"
              ? "No bullet points added yet. Click \"Add Principle\" above."
              : "अभी तक कोई बिंदु नहीं जोड़ा गया है।"}
          </div>
        ) : (
          <div className="space-y-2">
            {visionPoints.map((pointText: string, idx: number) => {
              const value = typeof pointText === "string" ? pointText : (pointText as any)?.text || "";
              return (
                <div key={idx} className="flex items-center gap-2 p-2.5 bg-muted/30 border rounded-lg">
                  <span className="text-xs font-mono font-bold text-primary w-6 text-center shrink-0">
                    {idx + 1}.
                  </span>
                  <Input
                    value={value}
                    onChange={(e) =>
                      handleUpdateArrayItemField("visionPoints", idx, "", e.target.value)
                    }
                    placeholder={
                      activeLang === "en"
                        ? "Enter vision bullet point statement..."
                        : "विजन का बुलेट पॉइंट दर्ज करें..."
                    }
                    className={`h-8 text-xs flex-1 ${activeLang === "hi" ? "font-hindi" : ""}`}
                  />
                  <BilingualArrayControls
                    index={idx}
                    total={visionPoints.length}
                    onMoveUp={() => handleMoveArrayItem("visionPoints", idx, "up")}
                    onMoveDown={() => handleMoveArrayItem("visionPoints", idx, "down")}
                    onRemove={() => handleRemoveArrayItem("visionPoints", idx)}
                  />
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 4. Institutional Core Values (SYNERGY Acronym) */}
      <div className="p-4 rounded-xl border border-border/70 bg-card space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b">
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-primary" />
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                {activeLang === "en"
                  ? "Institutional Core Values (SYNERGY Acronym)"
                  : "संस्थागत मूल मूल्य (SYNERGY एक्रोनियम)"}
              </h3>
            </div>
          </div>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => {
              handleAddArrayItem("coreValues.values", "");
            }}
            className="h-8 text-xs flex items-center gap-1.5 shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{activeLang === "en" ? "Add Value" : "मूल्य जोड़ें"}</span>
          </Button>
        </div>

        <div>
          <Label className="text-xs font-semibold">
            {activeLang === "en" ? "Values Box Header Title" : "मूल्यों का शीर्षक"}
          </Label>
          <Input
            value={activeContent?.coreValues?.title || ""}
            onChange={(e) => setNested("coreValues", "title", e.target.value)}
            placeholder={activeLang === "en" ? "Our core values:" : "हमारे मूल मूल्य:"}
            className={`h-9 mt-1 text-xs max-w-sm ${activeLang === "hi" ? "font-hindi" : ""}`}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {coreValuesList.map((val: string, idx: number) => {
            const letter = val.trim().charAt(0).toUpperCase() || "•";
            return (
              <div key={idx} className="flex items-center gap-2 p-2 bg-muted/30 border rounded-lg">
                <span className="w-6 h-6 rounded-md bg-primary/10 text-primary font-mono font-bold text-xs flex items-center justify-center shrink-0">
                  {letter}
                </span>
                <Input
                  value={val}
                  onChange={(e) =>
                    handleUpdateArrayItemField("coreValues.values", idx, "", e.target.value)
                  }
                  className={`h-8 text-xs flex-1 font-semibold ${activeLang === "hi" ? "font-hindi" : ""}`}
                  placeholder="Value name (e.g. Saviour, Excellence)..."
                />
                <BilingualArrayControls
                  index={idx}
                  total={coreValuesList.length}
                  onMoveUp={() => handleMoveArrayItem("coreValues.values", idx, "up")}
                  onMoveDown={() => handleMoveArrayItem("coreValues.values", idx, "down")}
                  onRemove={() => handleRemoveArrayItem("coreValues.values", idx)}
                />
              </div>
            );
          })}
        </div>
      </div>

      {/* 5. Conclusion Statements & Motto */}
      <div className="p-4 rounded-xl border border-border/70 bg-card space-y-4">
        <div className="flex items-center gap-2 pb-2 border-b">
          <Sparkles className="w-4 h-4 text-primary" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
            {activeLang === "en" ? "Conclusion Statements & Motto" : "निष्कर्ष वाक्य एवं आदर्श वाक्य (मोटो)"}
          </h3>
        </div>

        <div className="space-y-4">
          <div>
            <Label className="text-xs font-semibold">
              {activeLang === "en" ? "Concluding Statement 1" : "निष्कर्ष कथन 1"}
            </Label>
            <Textarea
              rows={2}
              value={activeContent?.conclusion1 || ""}
              onChange={(e) => setField("conclusion1", e.target.value)}
              placeholder={
                activeLang === "en"
                  ? "Together, we envision a healthier tomorrow—where healing is driven by compassion, excellence..."
                  : "साथ मिलकर, हम एक स्वस्थ कल की कल्पना करते हैं..."
              }
              className={`mt-1 text-xs resize-y ${activeLang === "hi" ? "font-hindi" : ""}`}
            />
          </div>

          <div>
            <Label className="text-xs font-semibold">
              {activeLang === "en"
                ? "Concluding Statement 2 (Hospital Motto / Tagline)"
                : "अस्पताल का आदर्श वाक्य (टैगलाइन)"}
            </Label>
            <Input
              value={activeContent?.conclusion2 || ""}
              onChange={(e) => setField("conclusion2", e.target.value)}
              placeholder={
                activeLang === "en"
                  ? "Saving Lives. Restoring Hope. Caring Beyond Boundaries."
                  : "जीवन बचाना। आशा को पुनर्स्थापित करना। सीमाओं से परे देखभाल।"
              }
              className={`h-9 mt-1 text-xs font-semibold text-primary ${activeLang === "hi" ? "font-hindi" : ""}`}
            />
          </div>
        </div>
      </div>

      {/* 6. Featured Vision Image & Graphic */}
      <div className="p-4 rounded-xl border border-border/70 bg-card space-y-4">
        <div className="flex items-center gap-2 pb-2 border-b">
          <ImageIcon className="w-4 h-4 text-primary" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
            {activeLang === "en" ? "Featured Vision Image & Graphic" : "विजन की मुख्य तस्वीर एवं ग्राफिक"}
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
                  ? "Our Vision at Synergy Hospital"
                  : "सिनर्जी अस्पताल में हमारा विजन"
              }
              className={`h-9 mt-1 text-xs ${activeLang === "hi" ? "font-hindi" : ""}`}
            />
            <p className="text-[11px] text-muted-foreground mt-1.5">
              {activeLang === "en"
                ? "Displayed alongside the vision narrative on the Synergy Story page."
                : "सिनर्जी स्टोरी पेज पर विजन विवरण के साथ प्रदर्शित होता है।"}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

