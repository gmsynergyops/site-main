"use client";

import React from "react";
import { ShieldCheck, Plus, Tag, Eye, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { BilingualArrayControls } from "@features/cms/components/admin/BilingualArrayControls";
import type { SectionEditorProps } from "@features/cms/types/cms-editor.types";

export function CentreOfExcellenceEditor(props: SectionEditorProps) {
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

  const items: string[] = Array.isArray(activeContent?.items) ? activeContent.items : [];

  return (
    <div className="space-y-6">
      {/* 1. SECTION BADGE, HEADLINE & CLINICAL DESCRIPTION */}
      <div className="p-4 rounded-xl border border-border/70 bg-card space-y-4">
        <div className="flex items-center gap-2 pb-2 border-b">
          <ShieldCheck className="w-4 h-4 text-primary" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
            {activeLang === "en"
              ? "Centre of Excellence Header & Narrative"
              : "उत्कृष्टता केंद्र शीर्षक एवं विवरण"}
          </h3>
        </div>

        <div className="space-y-4">
          <div>
            <div className="flex items-center gap-1.5 mb-1">
              <Tag className="w-3.5 h-3.5 text-primary" />
              <Label className="text-xs font-semibold">
                {activeLang === "en" ? "Eyebrow / Badge Tag" : "आईब्रो / बैज टैग"}
              </Label>
            </div>
            <Input
              value={activeContent?.badge || ""}
              onChange={(e) => setField("badge", e.target.value)}
              placeholder={activeLang === "en" ? "A CENTRE OF EXCELLENCE" : "एक उत्कृष्टता केंद्र"}
              className={`h-9 text-xs uppercase tracking-wider font-semibold ${
                activeLang === "hi" ? "font-hindi" : ""
              }`}
            />
            <p className="text-[11px] text-muted-foreground mt-1">
              {activeLang === "en"
                ? "Small uppercase badge shown directly above the main title."
                : "मुख्य शीर्षक के ऊपर प्रदर्शित होने वाला छोटा बैज टैग।"}
            </p>
          </div>

          <div>
            <Label className="text-xs font-semibold">
              {activeLang === "en" ? "Section Headline / Title (English)" : "शीर्षक / हैडिंग (हिन्दी)"}
            </Label>
            <Textarea
              rows={2}
              value={activeContent?.title || ""}
              onChange={(e) => setField("title", e.target.value)}
              placeholder={
                activeLang === "en"
                  ? "Growing with purpose.\nCaring with excellence."
                  : "उद्देश्य के साथ प्रगति।\nउत्कृष्टता के साथ देखभाल।"
              }
              className={`mt-1 text-xs font-bold resize-y ${
                activeLang === "hi" ? "font-hindi" : ""
              }`}
            />
            <p className="text-[11px] text-muted-foreground mt-1">
              {activeLang === "en"
                ? "Enter line breaks where you want text to break on the left blue showcase card."
                : "नीले कार्ड पर लाइन ब्रेक के लिए नई लाइन में टाइप करें।"}
            </p>
          </div>

          <div>
            <Label className="text-xs font-semibold">
              {activeLang === "en"
                ? "Clinical Overview Narrative / Description"
                : "क्लिनिकल परिचयात्मक विवरण"}
            </Label>
            <Textarea
              rows={2}
              value={activeContent?.description || ""}
              onChange={(e) => setField("description", e.target.value)}
              placeholder={
                activeLang === "en"
                  ? "Synergy Super Speciality Hospital & Cancer Institute has evolved into one of Eastern Uttar Pradesh's leading tertiary care institutions."
                  : "सिनर्जी सुपर स्पेशलिटी अस्पताल और कैंसर संस्थान पूर्वी उत्तर प्रदेश के अग्रणी तृतीयक देखभाल संस्थानों में से एक बन गया है।"
              }
              className={`mt-1 text-xs leading-relaxed resize-y ${
                activeLang === "hi" ? "font-hindi" : ""
              }`}
            />
          </div>
        </div>
      </div>

      {/* 2. INSTITUTIONAL HIGHLIGHTS & ACCREDITATIONS (2-COLUMN BULLETS ON PUBLIC PAGE) */}
      <div className="p-4 rounded-xl border border-border/70 bg-card space-y-4">
        <div className="flex items-center justify-between pb-2 border-b">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-primary" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
              {activeLang === "en"
                ? `Institutional Highlights & Features (${items.length})`
                : `संस्थागत मुख्य विशेषताएं एवं हाइलाइट्स (${items.length})`}
            </h3>
          </div>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => {
              handleAddArrayItem("items", "");
            }}
            className="h-8 text-xs flex items-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{activeLang === "en" ? "Add Highlight" : "विशेषता जोड़ें"}</span>
          </Button>
        </div>

        {items.length === 0 ? (
          <div className="p-6 text-center border border-dashed rounded-lg text-xs text-muted-foreground">
            {activeLang === "en"
              ? "No institutional highlights added yet. Click \"Add Highlight\" above."
              : "अभी तक कोई विशेषता नहीं जोड़ी गई है।"}
          </div>
        ) : (
          <div className="space-y-2">
            {items.map((feat: string, idx: number) => {
              const val = typeof feat === "string" ? feat : (feat as any)?.text || "";
              return (
                <div
                  key={idx}
                  className="flex items-center gap-2 p-2 bg-muted/30 border border-border/70 rounded-lg"
                >
                  <span className="text-xs font-mono font-bold text-primary w-6 text-center shrink-0">
                    {idx + 1}.
                  </span>
                  <Input
                    value={val}
                    onChange={(e) => handleUpdateArrayItemField("items", idx, "", e.target.value)}
                    className={`h-8 text-xs flex-1 ${activeLang === "hi" ? "font-hindi" : ""}`}
                    placeholder={
                      activeLang === "en"
                        ? "e.g. 100+ Bedded Super Speciality Hospital..."
                        : "उदा. 100+ बिस्तरों वाला सुपर स्पेशियलिटी अस्पताल..."
                    }
                  />
                  <BilingualArrayControls
                    index={idx}
                    total={items.length}
                    onMoveUp={() => handleMoveArrayItem("items", idx, "up")}
                    onMoveDown={() => handleMoveArrayItem("items", idx, "down")}
                    onRemove={() => handleRemoveArrayItem("items", idx)}
                  />
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 3. VISION FOR THE FUTURE (BOTTOM CARD ON PUBLIC PAGE) */}
      <div className="p-4 rounded-xl border border-sky-200/80 dark:border-sky-800/60 bg-sky-50/40 dark:bg-sky-950/20 space-y-4">
        <div className="flex items-center gap-2 pb-2 border-b border-sky-200/60 dark:border-sky-800/60">
          <Eye className="w-4 h-4 text-sky-700 dark:text-sky-300" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-sky-900 dark:text-sky-200">
            {activeLang === "en"
              ? "Vision for the Future (Bottom Banner)"
              : "भविष्य का विजन (निचला बैनर)"}
          </h3>
        </div>

        <div className="space-y-3">
          <div>
            <Label className="text-xs font-semibold text-sky-950 dark:text-sky-200">
              {activeLang === "en" ? "Future Vision Badge Tag" : "भविष्य विजन बैज टैग"}
            </Label>
            <Input
              value={activeContent?.futureVision?.badge || ""}
              onChange={(e) => setNested("futureVision", "badge", e.target.value)}
              placeholder={activeLang === "en" ? "VISION FOR THE FUTURE" : "भविष्य का विजन"}
              className={`h-9 mt-1 text-xs uppercase tracking-wider font-semibold bg-white dark:bg-slate-900 ${
                activeLang === "hi" ? "font-hindi" : ""
              }`}
            />
          </div>

          <div>
            <Label className="text-xs font-semibold text-sky-950 dark:text-sky-200">
              {activeLang === "en" ? "Future Vision Narrative Statement" : "भविष्य विजन वक्तव्य"}
            </Label>
            <Textarea
              rows={3}
              value={activeContent?.futureVision?.description || ""}
              onChange={(e) => setNested("futureVision", "description", e.target.value)}
              placeholder={
                activeLang === "en"
                  ? "Continuing to expand advanced healthcare infrastructure, academic programs, and innovative treatment technologies, Synergy aims to become India's most trusted destination for comprehensive super speciality and cancer care..."
                  : "उन्नत स्वास्थ्य सेवा के बुनियादी ढांचे, शैक्षणिक कार्यक्रमों और नवीन उपचार प्रौद्योगिकियों का लगातार विस्तार करते हुए..."
              }
              className={`mt-1 text-xs leading-relaxed resize-y bg-white dark:bg-slate-900 ${
                activeLang === "hi" ? "font-hindi" : ""
              }`}
            />
            <p className="text-[11px] text-muted-foreground mt-1">
              {activeLang === "en"
                ? "This narrative is displayed inside the dedicated future roadmap box right below the Centre of Excellence."
                : "यह विवरण उत्कृष्टता केंद्र के ठीक नीचे भविष्य के रोडमैप बॉक्स में प्रदर्शित होता है।"}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
