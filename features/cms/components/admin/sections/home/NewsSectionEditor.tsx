"use client";

import React from "react";
import Link from "next/link";
import { Tv, ExternalLink, FileText } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import type { SectionEditorProps } from "@features/cms/types/cms-editor.types";

export function NewsSectionEditor(props: SectionEditorProps) {
  const { activeLang, activeContent, setField } = props;

  const currentHeading = activeContent?.heading || activeContent?.title || "";

  return (
    <div className="space-y-6">
      {/* Informational Banner about Media Center (Synergy in the News) Linking */}
      <div className="p-4 rounded-xl border border-sky-200/80 dark:border-sky-800/60 bg-sky-50/60 dark:bg-sky-950/40 text-sky-950 dark:text-sky-200 space-y-3">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <div className="p-2 rounded-lg bg-sky-100 dark:bg-sky-900/60 text-sky-700 dark:text-sky-300 shrink-0 mt-0.5">
              <Tv className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <h4 className="text-xs font-bold uppercase tracking-wider text-sky-800 dark:text-sky-300">
                Media Center (Synergy in the News) Integration
              </h4>
              <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                Video news coverage, TV broadcasts, and media articles shown in the homepage news slider are dynamically managed in your{" "}
                <span className="font-semibold text-sky-800 dark:text-sky-200">Media Center Module</span>.
                To add, edit, or remove news video broadcasts, use the Synergy in the News tab.
              </p>
            </div>
          </div>
          <Link
            href="/admin/media-center?tab=news"
            target="_blank"
            rel="noopener noreferrer"
            className="shrink-0"
          >
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="h-8 text-xs font-medium gap-1.5 border-sky-300 dark:border-sky-700 bg-white dark:bg-slate-900 text-sky-800 dark:text-sky-200 hover:bg-sky-100/50 dark:hover:bg-sky-900/40"
            >
              <span>Manage News Broadcasts</span>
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
            value={currentHeading}
            onChange={(e) => {
              setField("heading", e.target.value);
              setField("title", e.target.value);
            }}
            placeholder={
              activeLang === "en"
                ? "What's New At Synergy"
                : "सिनर्जी में नया क्या है"
            }
            className={`h-9 mt-1 text-xs font-medium ${activeLang === "hi" ? "font-hindi" : ""}`}
          />
          <p className="text-[11px] text-muted-foreground mt-1.5">
            {activeLang === "en"
              ? "This headline appears directly above the news video cards slider on the homepage."
              : "यह शीर्षक होमपेज पर न्यूज़ वीडियो कार्ड्स स्लाइडर के ठीक ऊपर प्रदर्शित होता है।"}
          </p>
        </div>
      </div>
    </div>
  );
}

