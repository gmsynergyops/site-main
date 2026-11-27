"use client";

import React from "react";
import Link from "next/link";
import { MessageSquareQuote, ExternalLink, FileText } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import type { SectionEditorProps } from "@features/cms/types/cms-editor.types";

export function PatientTestimonialsEditor(props: SectionEditorProps) {
  const { activeLang, activeContent, setField } = props;

  return (
    <div className="space-y-6">
      {/* Informational Banner about Testimonials Module Linking */}
      <div className="p-4 rounded-xl border border-indigo-200/80 dark:border-indigo-800/60 bg-indigo-50/60 dark:bg-indigo-950/40 text-indigo-950 dark:text-indigo-200 space-y-3">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <div className="p-2 rounded-lg bg-indigo-100 dark:bg-indigo-900/60 text-indigo-700 dark:text-indigo-300 shrink-0 mt-0.5">
              <MessageSquareQuote className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <h4 className="text-xs font-bold uppercase tracking-wider text-indigo-800 dark:text-indigo-300">
                Patient Testimonials Module Integration
              </h4>
              <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                Patient reviews, recovery stories, star ratings, and treatment outcomes displayed in this homepage marquee are dynamically managed in your{" "}
                <span className="font-semibold text-indigo-800 dark:text-indigo-200">Testimonials Module</span>.
                To add new stories, verify reviews, or edit patient details, use the dedicated management portal.
              </p>
            </div>
          </div>
          <Link
            href="/admin/testimonials"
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
              <span>Manage Testimonials</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Button>
          </Link>
        </div>
      </div>

      {/* Section Heading / Title */}
      <div className="p-4 rounded-xl border border-border/70 bg-card space-y-4">
        <div className="flex items-center gap-2 pb-2 border-b">
          <FileText className="w-4 h-4 text-primary" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
            {activeLang === "en" ? "Section Heading & Title" : "अनुभाग शीर्षक (हैडिंग)"}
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
                ? "See What Our Patients Say"
                : "जानिए हमारे मरीज क्या कहते हैं"
            }
            className={`h-9 mt-1 text-xs font-medium ${activeLang === "hi" ? "font-hindi" : ""}`}
          />
          <p className="text-[11px] text-muted-foreground mt-1.5">
            {activeLang === "en"
              ? "This headline appears directly above the patient testimonial reviews marquee on the homepage."
              : "यह शीर्षक होमपेज पर रोगी प्रशंसापत्र समीक्षा मार्की के ठीक ऊपर प्रदर्शित होता है।"}
          </p>
        </div>
      </div>
    </div>
  );
}

