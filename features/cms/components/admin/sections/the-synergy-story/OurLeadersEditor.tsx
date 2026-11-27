"use client";

import React from "react";
import Link from "next/link";
import { Users, ExternalLink, FileText } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import type { SectionEditorProps } from "@features/cms/types/cms-editor.types";

export function OurLeadersEditor(props: SectionEditorProps) {
  const { activeLang, activeContent, setField } = props;

  return (
    <div className="space-y-6">
      {/* 1. INFORMATIONAL BANNER & DIRECT LINK TO LEADERSHIP MODULE */}
      <div className="p-4 rounded-xl border border-indigo-200/80 dark:border-indigo-800/60 bg-indigo-50/60 dark:bg-indigo-950/40 text-indigo-950 dark:text-indigo-200 space-y-3">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <div className="p-2 rounded-lg bg-indigo-100 dark:bg-indigo-900/60 text-indigo-700 dark:text-indigo-300 shrink-0 mt-0.5">
              <Users className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <h4 className="text-xs font-bold uppercase tracking-wider text-indigo-800 dark:text-indigo-300">
                {activeLang === "en" ? "Leadership Module Integration" : "लीडरशिप मॉड्यूल एकीकरण"}
              </h4>
              <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                {activeLang === "en" ? (
                  <>
                    Hospital leadership profile cards (e.g. Managing Director, CEO, Department Heads), qualifications,
                    photos, and full bio detail pages are dynamically managed in the{" "}
                    <span className="font-semibold text-indigo-800 dark:text-indigo-200">Leadership Management Module</span>.
                  </>
                ) : (
                  <>
                    अस्पताल के नेतृत्वकर्ता प्रोफाइल कार्ड (प्रबंध निदेशक, सीईओ, विभागाध्यक्ष), उनकी योग्यताएं,
                    तस्वीरें एवं विस्तृत बायो पृष्ठ समर्पित{" "}
                    <span className="font-semibold text-indigo-800 dark:text-indigo-200">लीडरशिप प्रबंधन मॉड्यूल</span> में प्रबंधित किए जाते हैं।
                  </>
                )}
              </p>
            </div>
          </div>
          <Link
            href="/admin/leadership"
            target="_blank"
            rel="noopener noreferrer"
            className="shrink-0"
          >
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="h-8 text-xs font-medium gap-1.5 border-indigo-300 dark:border-indigo-700 bg-white dark:bg-slate-900 text-indigo-800 dark:text-indigo-200 hover:bg-indigo-100/50 dark:hover:bg-indigo-900/40"
            >
              <span>{activeLang === "en" ? "Manage Leadership Profiles" : "लीडरशिप प्रोफाइल प्रबंधित करें"}</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Button>
          </Link>
        </div>
      </div>

      {/* 2. SECTION HEADLINE & SUBTITLE */}
      <div className="p-4 rounded-xl border border-border/70 bg-card space-y-4">
        <div className="flex items-center gap-2 pb-2 border-b">
          <FileText className="w-4 h-4 text-primary" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
            {activeLang === "en" ? "Section Headline & Subtitle" : "अनुभाग शीर्षक एवं उपशीर्षक"}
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
              placeholder={activeLang === "en" ? "Meet Our Leadership" : "हमारे लीडर्स से मिलें"}
              className={`h-9 mt-1 text-xs font-semibold ${activeLang === "hi" ? "font-hindi" : ""}`}
            />
            <p className="text-[11px] text-muted-foreground mt-1">
              {activeLang === "en"
                ? "This title is displayed as the primary heading above the leadership section."
                : "यह शीर्षक लीडरशिप सेक्शन के मुख्य शीर्षक के रूप में प्रदर्शित होता है।"}
            </p>
          </div>

          <div>
            <Label className="text-xs font-semibold">
              {activeLang === "en" ? "Section Subtitle / Tagline" : "उपशीर्षक / विवरण वाक्य"}
            </Label>
            <Textarea
              rows={2}
              value={activeContent?.subtitle || ""}
              onChange={(e) => setField("subtitle", e.target.value)}
              placeholder={
                activeLang === "en"
                  ? "Guided by a team of experienced professionals dedicated to driving innovation, compassion, and excellence in healthcare."
                  : "स्वास्थ्य सेवा में नवाचार, करुणा और उत्कृष्टता को बढ़ावा देने के लिए समर्पित अनुभवी पेशेवरों की एक टीम द्वारा मार्गदर्शित।"
              }
              className={`mt-1 text-xs leading-relaxed resize-y ${activeLang === "hi" ? "font-hindi" : ""}`}
            />
            <p className="text-[11px] text-muted-foreground mt-1">
              {activeLang === "en"
                ? "Appears immediately beneath the main headline."
                : "मुख्य शीर्षक के ठीक नीचे प्रदर्शित होता है।"}
            </p>
          </div>

          <div>
            <Label className="text-xs font-semibold">
              {activeLang === "en" ? "Additional Narrative / Description (Optional)" : "अतिरिक्त विवरण पैराग्राफ (वैकल्पिक)"}
            </Label>
            <Textarea
              rows={2}
              value={activeContent?.description || ""}
              onChange={(e) => setField("description", e.target.value)}
              placeholder={
                activeLang === "en"
                  ? "Synergy Super Speciality Hospital provides world-class, affordable cancer care with a team of passionate oncology specialists."
                  : "सिनर्जी सुपर स्पेशलिटी अस्पताल समर्पित ऑन्कोलॉजी विशेषज्ञों की टीम के साथ विश्व-स्तरीय, सस्ती और व्यापक कैंसर देखभाल प्रदान करता है।"
              }
              className={`mt-1 text-xs leading-relaxed resize-y ${activeLang === "hi" ? "font-hindi" : ""}`}
            />
            <p className="text-[11px] text-muted-foreground mt-1">
              {activeLang === "en"
                ? "Additional context paragraph rendered below the subtitle before the leadership cards."
                : "लीडरशिप कार्ड्स से पहले सबटाइटिल के नीचे आने वाला अतिरिक्त विवरण।"}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

