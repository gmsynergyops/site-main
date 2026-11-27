"use client";

import React from "react";
import { Award, FileText, HelpCircle, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { BilingualArrayControls } from "@features/cms/components/admin/BilingualArrayControls";
import type { SectionEditorProps } from "@features/cms/types/cms-editor.types";

export function ExcellenceEditor(props: SectionEditorProps) {
  const {
    activeLang,
    activeContent,
    setField,
    handleAddArrayItem,
    handleRemoveArrayItem,
    handleMoveArrayItem,
    handleUpdateArrayItemField,
  } = props;

  const items: any[] = Array.isArray(activeContent?.items) ? activeContent.items : [];

  return (
    <div className="space-y-6">
      {/* 1. SECTION HEADLINE & SUBTITLE */}
      <div className="p-4 rounded-xl border border-border/70 bg-card space-y-4">
        <div className="flex items-center gap-2 pb-2 border-b">
          <Award className="w-4 h-4 text-primary" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
            {activeLang === "en" ? "Section Headline & Subtitle" : "अनुभाग मुख्य शीर्षक एवं उपशीर्षक"}
          </h3>
        </div>

        <div className="space-y-4">
          <div>
            <Label className="text-xs font-semibold">
              {activeLang === "en" ? "Section Headline / Title (English)" : "शीर्षक / हैडिंग (हिन्दी)"}
            </Label>
            <Input
              value={activeContent?.title || ""}
              onChange={(e) => setField("title", e.target.value)}
              placeholder={activeLang === "en" ? "Synergy Excellence" : "सिनर्जी उत्कृष्टता"}
              className={`h-9 mt-1 text-xs font-semibold ${activeLang === "hi" ? "font-hindi" : ""}`}
            />
          </div>

          <div>
            <Label className="text-xs font-semibold">
              {activeLang === "en" ? "Section Subtitle / Tagline" : "उपशीर्षक / टैगलाइन"}
            </Label>
            <Input
              value={activeContent?.subtitle || ""}
              onChange={(e) => setField("subtitle", e.target.value)}
              placeholder={
                activeLang === "en"
                  ? "A Journey of Compassion, Quality, and Comprehensive Cancer Care"
                  : "दया, गुणवत्ता, और व्यापक कैंसर देखभाल की एक यात्रा"
              }
              className={`h-9 mt-1 text-xs ${activeLang === "hi" ? "font-hindi" : ""}`}
            />
          </div>
        </div>
      </div>

      {/* 2. MAIN NARRATIVE DESCRIPTION */}
      <div className="p-4 rounded-xl border border-border/70 bg-card space-y-4">
        <div className="flex items-center gap-2 pb-2 border-b">
          <FileText className="w-4 h-4 text-primary" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
            {activeLang === "en" ? "Main Body Narrative / Overview" : "मुख्य विवरण / परिचय पैराग्राफ"}
          </h3>
        </div>

        <div>
          <Label className="text-xs font-semibold">
            {activeLang === "en" ? "Excellence Overview Narrative" : "उत्कृष्टता विवरण पैराग्राफ"}
          </Label>
          <Textarea
            rows={3}
            value={activeContent?.description || ""}
            onChange={(e) => setField("description", e.target.value)}
            placeholder={
              activeLang === "en"
                ? "Synergy Super Speciality Hospital and Cancer Institute (SSSHCI) is committed to offering world-class, affordable, and comprehensive cancer care..."
                : "सिनर्जी सुपर स्पेशलिटी हॉस्पिटल और कैंसर संस्थान (एसएसएएसआई) का संकल्प है कि विश्व-स्तरीय, सस्ती, और व्यापक कैंसर देखभाल प्रदान करें..."
            }
            className={`mt-1 text-xs leading-relaxed resize-y ${activeLang === "hi" ? "font-hindi" : ""}`}
          />
        </div>
      </div>

      {/* 3. CLINICAL EXCELLENCE & ACCREDITATION Q&A ACCORDION ITEMS */}
      <div className="p-4 rounded-xl border border-border/70 bg-card space-y-4">
        <div className="flex items-center justify-between pb-2 border-b">
          <div className="flex items-center gap-2">
            <HelpCircle className="w-4 h-4 text-primary" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
              {activeLang === "en"
                ? `Clinical Quality & Accreditation Q&A (${items.length})`
                : `क्लिनिकल गुणवत्ता एवं मान्यता प्रश्नोत्तर (${items.length})`}
            </h3>
          </div>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => {
              handleAddArrayItem("items", {
                question: "",
                answer: "",
              });
            }}
            className="h-8 text-xs flex items-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{activeLang === "en" ? "Add Q&A Item" : "प्रश्नोत्तर जोड़ें"}</span>
          </Button>
        </div>

        {items.length === 0 ? (
          <div className="p-6 text-center border border-dashed rounded-lg text-xs text-muted-foreground">
            {activeLang === "en"
              ? "No Q&A items configured yet. Click \"Add Q&A Item\" above."
              : "अभी तक कोई प्रश्नोत्तर नहीं जोड़ा गया है। ऊपर दिए बटन पर क्लिक करें।"}
          </div>
        ) : (
          <div className="space-y-3">
            {items.map((item: any, idx: number) => (
              <div key={idx} className="p-3 bg-muted/30 border rounded-lg space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 flex-1">
                    <span className="font-mono bg-primary/10 text-primary px-1.5 py-0.5 rounded text-[11px] font-bold shrink-0">
                      Q{idx + 1}
                    </span>
                    <Input
                      value={item?.question || ""}
                      onChange={(e) =>
                        handleUpdateArrayItemField("items", idx, "question", e.target.value)
                      }
                      placeholder={
                        activeLang === "en"
                          ? "Enter clinical excellence question..."
                          : "क्लिनिकल गुणवत्ता का प्रश्न दर्ज करें..."
                      }
                      className={`h-8 text-xs font-semibold flex-1 ${activeLang === "hi" ? "font-hindi" : ""}`}
                    />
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
                  <Textarea
                    rows={2}
                    value={item?.answer || ""}
                    onChange={(e) =>
                      handleUpdateArrayItemField("items", idx, "answer", e.target.value)
                    }
                    placeholder={
                      activeLang === "en"
                        ? "Enter detailed evidence-based answer / clinical protocol explanation..."
                        : "विस्तृत साक्ष्य-आधारित उत्तर अथवा क्लिनिकल प्रोटोकॉल का विवरण दर्ज करें..."
                    }
                    className={`text-xs leading-relaxed resize-y ${activeLang === "hi" ? "font-hindi" : ""}`}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
