"use client";

import React from "react";
import { Video, FileText, MousePointerClick } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import ImageKitUploader from "@features/media/components/admin/ImageKitUploader";
import type { SectionEditorProps } from "@features/cms/types/cms-editor.types";

export function HeroSectionEditor(props: SectionEditorProps) {
  const { selectedPage, activeLang, activeContent, setField } = props;

  return (
    <div className="space-y-6">
      {/* 1. Hero Headline & Narrative (not rendered on homepage banner) */}
      {selectedPage !== "home" && (
        <div className="p-4 rounded-xl border border-border/70 bg-card space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b">
            <FileText className="w-4 h-4 text-primary" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
              {activeLang === "en" ? "Hero Headline & Narrative" : "मुख्य शीर्षक एवं विवरण"}
            </h3>
          </div>

          <div>
            <Label className="text-xs font-semibold">
              {activeLang === "en" ? "Section Headline / Title (English)" : "शीर्षक / हैडिंग (हिन्दी)"}
            </Label>
            <Input
              placeholder="Comprehensive Cancer Care With Compassion & Clinical Excellence"
              value={activeContent?.title || ""}
              onChange={(e) => setField("title", e.target.value)}
              className={`h-9 mt-1 text-xs font-medium ${activeLang === "hi" ? "font-hindi" : ""}`}
            />
          </div>

          <div>
            <Label className="text-xs font-semibold">
              {activeLang === "en"
                ? "Subheading / Description Paragraph (English)"
                : "उपशीर्षक / विवरण (हिन्दी)"}
            </Label>
            <Textarea
              rows={2}
              placeholder="Equipped with advanced robotic surgery, precision linear accelerator, and North India's premier oncologists."
              value={activeContent?.subtitle || ""}
              onChange={(e) => setField("subtitle", e.target.value)}
              className={`mt-1 text-xs resize-y leading-relaxed ${activeLang === "hi" ? "font-hindi" : ""}`}
            />
          </div>
        </div>
      )}

      {/* 2. Hero Video & Media Assets */}
      <div className="p-4 rounded-xl border border-border/70 bg-card space-y-4">
        <div className="flex items-center gap-2 pb-2 border-b">
          <Video className="w-4 h-4 text-primary" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
            Hero Video & Banner Assets
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <Label className="text-xs font-medium">Desktop Video URL (MP4 / ImageKit)</Label>
            <div className="mt-1">
              <ImageKitUploader
                value={activeContent?.videoUrl || activeContent?.videos?.desktop}
                onChange={(val: any) =>
                  setField("videoUrl", typeof val === "string" ? val : val?.url || "")
                }
                compact={true}
                folder="/hospital-cms/hero"
                accept="video/*"
              />
            </div>
          </div>

          <div>
            <Label className="text-xs font-medium">Mobile Video URL</Label>
            <div className="mt-1">
              <ImageKitUploader
                value={activeContent?.mobileVideoUrl || activeContent?.videos?.mobile}
                onChange={(val: any) =>
                  setField("mobileVideoUrl", typeof val === "string" ? val : val?.url || "")
                }
                compact={true}
                folder="/hospital-cms/hero"
                accept="video/*"
              />
            </div>
          </div>

          <div>
            <Label className="text-xs font-medium">Poster / Fallback Image</Label>
            <div className="mt-1">
              <ImageKitUploader
                value={activeContent?.poster || activeContent?.videos?.poster}
                onChange={(val: any) =>
                  setField("poster", typeof val === "string" ? val : val?.url || "")
                }
                compact={true}
                folder="/hospital-cms/hero"
                accept="image/*"
              />
            </div>
          </div>
        </div>
      </div>

      {/* 3. Call to Action Button */}
      <div className="p-4 rounded-xl border border-border/70 bg-card space-y-4">
        <div className="flex items-center gap-2 pb-2 border-b">
          <MousePointerClick className="w-4 h-4 text-primary" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
            Hero Call to Action (CTA) Button
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <Label className="text-xs font-medium">CTA Button Label</Label>
            <Input
              placeholder="Explore More"
              value={activeContent?.ctaText || activeContent?.cta?.label || ""}
              onChange={(e) => setField("ctaText", e.target.value)}
              className="h-9 mt-1 text-xs"
            />
          </div>

          <div>
            <Label className="text-xs font-medium">CTA Button Link URL</Label>
            <Input
              placeholder="#specialties or /contact"
              value={activeContent?.ctaHref || activeContent?.cta?.href || ""}
              onChange={(e) => setField("ctaHref", e.target.value)}
              className="h-9 mt-1 text-xs font-mono"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
