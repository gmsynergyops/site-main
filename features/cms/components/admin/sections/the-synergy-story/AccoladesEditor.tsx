"use client";

import React from "react";
import { Award, Plus, Sparkles, Tag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { BilingualArrayControls } from "@features/cms/components/admin/BilingualArrayControls";
import type { SectionEditorProps } from "@features/cms/types/cms-editor.types";

export function AccoladesEditor(props: SectionEditorProps) {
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
      {/* 1. SECTION BADGE, HEADLINE & INTRODUCTORY NARRATIVE */}
      <div className="p-4 rounded-xl border border-border/70 bg-card space-y-4">
        <div className="flex items-center gap-2 pb-2 border-b">
          <Award className="w-4 h-4 text-primary" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
            {activeLang === "en"
              ? "Section Header & Eyebrow Badge"
              : "अनुभाग शीर्षक एवं आईब्रो बैज"}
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
              placeholder={activeLang === "en" ? "RECOGNITION & QUALITY" : "मान्यता एवं गुणवत्ता"}
              className={`h-9 text-xs uppercase tracking-wider font-semibold ${
                activeLang === "hi" ? "font-hindi" : ""
              }`}
            />
            <p className="text-[11px] text-muted-foreground mt-1">
              {activeLang === "en"
                ? "Small uppercase badge shown directly above the main section title."
                : "मुख्य शीर्षक के ठीक ऊपर प्रदर्शित होने वाला छोटा अपरकेस बैज।"}
            </p>
          </div>

          <div>
            <Label className="text-xs font-semibold">
              {activeLang === "en" ? "Section Headline / Title (English)" : "शीर्षक / हैडिंग (हिन्दी)"}
            </Label>
            <Input
              value={activeContent?.title || ""}
              onChange={(e) => setField("title", e.target.value)}
              placeholder={activeLang === "en" ? "Quality & Accolades" : "गुणवत्ता और सम्मान"}
              className={`h-9 mt-1 text-xs font-bold text-slate-900 dark:text-slate-100 ${
                activeLang === "hi" ? "font-hindi" : ""
              }`}
            />
          </div>

          <div>
            <Label className="text-xs font-semibold">
              {activeLang === "en"
                ? "Subheading / Introductory Narrative"
                : "उपशीर्षक / परिचयात्मक विवरण"}
            </Label>
            <Textarea
              rows={2}
              value={activeContent?.description || ""}
              onChange={(e) => setField("description", e.target.value)}
              placeholder={
                activeLang === "en"
                  ? "Milestones that reflect Synergy's commitment to standardized, quality-driven, and patient-centric healthcare."
                  : "वे उपलब्धियां जो मानकीकृत, गुणवत्ता-संचालित और रोगी-केंद्रित स्वास्थ्य सेवा के प्रति सिनर्जी की प्रतिबद्धता को दर्शाती हैं।"
              }
              className={`mt-1 text-xs leading-relaxed resize-y ${
                activeLang === "hi" ? "font-hindi" : ""
              }`}
            />
          </div>
        </div>
      </div>

      {/* 2. QUALITY ACCOLADES & RECOGNITION CARDS */}
      <div className="p-4 rounded-xl border border-border/70 bg-card space-y-4">
        <div className="flex items-center justify-between pb-2 border-b">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-primary" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
              {activeLang === "en"
                ? `Quality Accolades & Recognition Cards (${items.length})`
                : `गुणवत्ता पुरस्कार एवं मान्यता कार्ड्स (${items.length})`}
            </h3>
          </div>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => {
              handleAddArrayItem("items", {
                date: "",
                year: "",
                title: "",
                description: "",
              });
            }}
            className="h-8 text-xs flex items-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{activeLang === "en" ? "Add Accolade Card" : "नया कार्ड जोड़ें"}</span>
          </Button>
        </div>

        {items.length === 0 ? (
          <div className="p-6 text-center border border-dashed rounded-lg text-xs text-muted-foreground">
            {activeLang === "en"
              ? "No recognition cards configured yet. Click \"Add Accolade Card\" above."
              : "अभी तक कोई सम्मान कार्ड नहीं जोड़ा गया है। ऊपर दिए बटन पर क्लिक करें।"}
          </div>
        ) : (
          <div className="space-y-3">
            {items.map((item: any, idx: number) => (
              <div key={idx} className="p-3 bg-muted/30 border rounded-lg space-y-2.5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-2 flex-1">
                    <span className="font-mono bg-primary/10 text-primary px-2 py-0.5 rounded text-[11px] font-bold shrink-0">
                      Card {idx + 1}
                    </span>

                    <div className="relative w-36 shrink-0">
                      <Input
                        value={item?.date || item?.year || ""}
                        onChange={(e) =>
                          handleUpdateArrayItemField("items", idx, "date", e.target.value)
                        }
                        placeholder={activeLang === "en" ? "September 2025" : "सितंबर 2025"}
                        className={`h-8 text-xs font-semibold text-primary ${
                          activeLang === "hi" ? "font-hindi" : ""
                        }`}
                      />
                    </div>

                    <Input
                      value={item?.title || ""}
                      onChange={(e) =>
                        handleUpdateArrayItemField("items", idx, "title", e.target.value)
                      }
                      placeholder={
                        activeLang === "en"
                          ? "Accreditation title (e.g. QCI Empanelment)"
                          : "सम्मान शीर्षक (उदा. QCI पैनलबद्धता)"
                      }
                      className={`h-8 text-xs font-bold flex-1 ${
                        activeLang === "hi" ? "font-hindi" : ""
                      }`}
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
                    value={item?.description || ""}
                    onChange={(e) =>
                      handleUpdateArrayItemField("items", idx, "description", e.target.value)
                    }
                    placeholder={
                      activeLang === "en"
                        ? "Enter detailed recognition narrative and achievement details..."
                        : "विस्तृत मान्यता विवरण और उपलब्धि की जानकारी दर्ज करें..."
                    }
                    className={`text-xs leading-relaxed resize-y ${
                      activeLang === "hi" ? "font-hindi" : ""
                    }`}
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

