"use client";

import React from "react";
import Link from "next/link";
import { Image as ImageIcon, ExternalLink, FileText } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import type { SectionEditorProps } from "@features/cms/types/cms-editor.types";

export function GalleryMarqueeEditor(props: SectionEditorProps) {
  const { activeLang, activeContent, setField } = props;

  return (
    <div className="space-y-6">
      {/* Informational Banner about Media Center Module Linking */}
      <div className="p-4 rounded-xl border border-teal-200/80 dark:border-teal-800/60 bg-teal-50/60 dark:bg-teal-950/40 text-teal-950 dark:text-teal-200 space-y-3">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <div className="p-2 rounded-lg bg-teal-100 dark:bg-teal-900/60 text-teal-700 dark:text-teal-300 shrink-0 mt-0.5">
              <ImageIcon className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <h4 className="text-xs font-bold uppercase tracking-wider text-teal-800 dark:text-teal-300">
                Media Center Gallery Integration
              </h4>
              <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                Photos and video slides featured in the marquee showcase are dynamically managed in your{" "}
                <span className="font-semibold text-teal-800 dark:text-teal-200">Media Center Module</span>.
                To upload new photos, manage categories, or reorder gallery items, use the Media Gallery tab.
              </p>
            </div>
          </div>
          <Link
            href="/admin/media-center?tab=gallery"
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
              <span>Manage Media Gallery</span>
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
                ? "MEDIA GALLERY"
                : "मीडिया गैलरी"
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
            value={activeContent?.subtitle || activeContent?.description || ""}
            onChange={(e) => {
              setField("subtitle", e.target.value);
              setField("description", e.target.value);
            }}
            rows={3}
            placeholder={
              activeLang === "en"
                ? "Explore our collection of photos and videos showcasing hospital facilities, medical advancements, community events, and patient stories."
                : "अस्पताल की सुविधाओं, चिकित्सा प्रगति, सामुदायिक कार्यक्रमों और रोगी कहानियों को प्रदर्शित करने वाले हमारे फोटो और वीडियो संग्रह का अन्वेषण करें।"
            }
            className={`mt-1 text-xs resize-y leading-relaxed ${activeLang === "hi" ? "font-hindi" : ""}`}
          />
        </div>
      </div>
    </div>
  );
}
