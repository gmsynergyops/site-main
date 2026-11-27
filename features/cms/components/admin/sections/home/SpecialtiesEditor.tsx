"use client";

import React from "react";
import Link from "next/link";
import { Hospital, ExternalLink, ArrowRight, FileText } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import type { SectionEditorProps } from "@features/cms/types/cms-editor.types";

export function SpecialtiesEditor(props: SectionEditorProps) {
  const { activeLang, activeContent, setField } = props;

  return (
    <div className="space-y-6">
      {/* Informational Banner about Department Module Linking */}
      <div className="p-4 rounded-xl border border-teal-200/80 dark:border-teal-800/60 bg-teal-50/60 dark:bg-teal-950/40 text-teal-950 dark:text-teal-200 space-y-3">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <div className="p-2 rounded-lg bg-teal-100 dark:bg-teal-900/60 text-teal-700 dark:text-teal-300 shrink-0 mt-0.5">
              <Hospital className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <h4 className="text-xs font-bold uppercase tracking-wider text-teal-800 dark:text-teal-300">
                Department Module Integration
              </h4>
              <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                Specialty cards in the homepage slider are dynamically populated from your{" "}
                <span className="font-semibold text-teal-800 dark:text-teal-200">Departments Module</span>.
                To control which departments appear here, simply toggle the{" "}
                <span className="font-semibold text-teal-800 dark:text-teal-200">&quot;Featured&quot;</span> switch on any department.
              </p>
            </div>
          </div>
          <Link
            href="/admin/departments"
            target="_blank"
            rel="noopener noreferrer"
            className="shrink-0"
          >
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="h-8 text-xs font-medium gap-1.5 border-teal-300 dark:border-teal-700 bg-white dark:bg-slate-900 text-teal-800 dark:text-teal-200 hover:bg-teal-100/50 dark:hover:bg-teal-900/40"
            >
              <span>Manage Departments</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Button>
          </Link>
        </div>
      </div>

      {/* Section Headings & Narrative */}
      <div className="p-4 rounded-xl border border-border/70 bg-card space-y-4">
        <div className="flex items-center gap-2 pb-2 border-b">
          <FileText className="w-4 h-4 text-primary" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
            {activeLang === "en" ? "Section Heading & Narrative" : "अनुभाग शीर्षक एवं विवरण"}
          </h3>
        </div>

        {/* Section Heading / Title */}
        <div>
          <Label className="text-xs font-semibold">
            {activeLang === "en" ? "Section Headline / Title (English)" : "शीर्षक / हैडिंग (हिन्दी)"}
          </Label>
          <Input
            value={activeContent?.title || ""}
            onChange={(e) => setField("title", e.target.value)}
            placeholder={
              activeLang === "en"
                ? "Discover Our Centres of Clinical Excellence"
                : "हमारे क्लीनिकल उत्कृष्टता केंद्रों की खोज करें"
            }
            className={`h-9 mt-1 text-xs font-medium ${activeLang === "hi" ? "font-hindi" : ""}`}
          />
        </div>

        {/* Section Subheading / Description */}
        <div>
          <Label className="text-xs font-semibold">
            {activeLang === "en"
              ? "Subheading / Description Paragraph (English)"
              : "उपशीर्षक / विवरण (हिन्दी)"}
          </Label>
          <Textarea
            value={activeContent?.description || activeContent?.subtitle || ""}
            onChange={(e) => setField("description", e.target.value)}
            rows={3}
            placeholder={
              activeLang === "en"
                ? "At Synergy Superspecialty Hospital and Cancer Institute, we are committed to delivering world-class healthcare..."
                : "सिनर्जी सुपरस्पेशलिटी हॉस्पिटल और कैंसर इंस्टिट्यूट में, हम विश्व-स्तरीय स्वास्थ्य सेवा..."
            }
            className={`mt-1 text-xs resize-y leading-relaxed ${activeLang === "hi" ? "font-hindi" : ""}`}
          />
        </div>
      </div>

      {/* Action Button & Navigation Link */}
      <div className="p-4 rounded-xl border border-border/70 bg-card space-y-4">
        <div className="flex items-center gap-2 pb-2 border-b">
          <ArrowRight className="w-4 h-4 text-primary" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
            {activeLang === "en" ? "Section Call to Action (CTA)" : "कॉल टू एक्शन बटन"}
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <Label className="text-xs font-semibold">
              {activeLang === "en" ? "Button Label / Text" : "बटन का नाम (टेक्स्ट)"}
            </Label>
            <Input
              value={activeContent?.viewAllLabel || ""}
              onChange={(e) => setField("viewAllLabel", e.target.value)}
              placeholder={activeLang === "en" ? "View all Specialties" : "सभी विशेषताएं देखें"}
              className={`h-9 mt-1 text-xs ${activeLang === "hi" ? "font-hindi" : ""}`}
            />
          </div>
          <div>
            <Label className="text-xs font-semibold">
              {activeLang === "en" ? "Target Link / URL" : "टारगेट लिंक / यूआरएल"}
            </Label>
            <Input
              value={activeContent?.viewAllHref || "/services/all"}
              onChange={(e) => setField("viewAllHref", e.target.value)}
              placeholder="/services/all"
              className="h-9 mt-1 text-xs font-mono"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
