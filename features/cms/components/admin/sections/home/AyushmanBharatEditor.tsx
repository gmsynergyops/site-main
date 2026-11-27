"use client";

import React from "react";
import { ShieldCheck, Image as ImageIcon, HeartHandshake, CheckCircle2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import ImageKitUploader from "@features/media/components/admin/ImageKitUploader";
import type { SectionEditorProps } from "@features/cms/types/cms-editor.types";

export function AyushmanBharatEditor(props: SectionEditorProps) {
  const { activeLang, activeContent, setField, setNested } = props;

  return (
    <div className="space-y-6">
      {/* 1. Scheme Branding & Imagery */}
      <div className="p-4 rounded-xl border border-border/70 bg-card space-y-4">
        <div className="flex items-center gap-2 pb-2 border-b">
          <ImageIcon className="w-4 h-4 text-primary" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
            PM-JAY Scheme Branding & Visuals
          </h3>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <div>
            <Label className="text-[11px] font-medium">PM-JAY Logo</Label>
            <div className="mt-1">
              <ImageKitUploader
                value={activeContent?.images?.pmjay}
                onChange={(val: any) =>
                  setNested("images", "pmjay", typeof val === "string" ? val : val?.url || "")
                }
                compact={true}
                folder="/hospital-cms/ayushman"
              />
            </div>
          </div>

          <div>
            <Label className="text-[11px] font-medium">Hon&apos;ble PM Image</Label>
            <div className="mt-1">
              <ImageKitUploader
                value={activeContent?.images?.modi}
                onChange={(val: any) =>
                  setNested("images", "modi", typeof val === "string" ? val : val?.url || "")
                }
                compact={true}
                folder="/hospital-cms/ayushman"
              />
            </div>
          </div>

          <div>
            <Label className="text-[11px] font-medium">Hon&apos;ble CM Image</Label>
            <div className="mt-1">
              <ImageKitUploader
                value={activeContent?.images?.yogi}
                onChange={(val: any) =>
                  setNested("images", "yogi", typeof val === "string" ? val : val?.url || "")
                }
                compact={true}
                folder="/hospital-cms/ayushman"
              />
            </div>
          </div>

          <div>
            <Label className="text-[11px] font-medium">Golden Card Mockup</Label>
            <div className="mt-1">
              <ImageKitUploader
                value={activeContent?.images?.cardImage}
                onChange={(val: any) =>
                  setNested("images", "cardImage", typeof val === "string" ? val : val?.url || "")
                }
                compact={true}
                folder="/hospital-cms/ayushman"
              />
            </div>
          </div>
        </div>
      </div>

      {/* 2. Scheme Benefits Narrative */}
      <div className="p-4 rounded-xl border border-border/70 bg-card space-y-4">
        <div className="flex items-center gap-2 pb-2 border-b">
          <ShieldCheck className="w-4 h-4 text-primary" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
            {activeLang === "en" ? "Scheme Benefits Narrative" : "योजना के लाभ विवरण"}
          </h3>
        </div>

        <div>
          <Label className="text-xs font-semibold">
            {activeLang === "en" ? "Benefits Section Heading" : "लाभ अनुभाग शीर्षक"}
          </Label>
          <Input
            placeholder="Ayushmaan Bharat Card Benefits"
            value={activeContent?.benefits?.title || ""}
            onChange={(e) => {
              const b = { ...(activeContent?.benefits || {}) };
              b.title = e.target.value;
              setField("benefits", b);
            }}
            className={`h-9 text-xs font-medium mt-1 ${activeLang === "hi" ? "font-hindi" : ""}`}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-3 bg-muted/30 border rounded-lg space-y-2">
            <Label className="text-xs font-medium flex items-center gap-1.5 text-primary">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Benefit 1 (e.g. What is PM-JAY?)</span>
            </Label>
            <Input
              placeholder="What is PM-JAY Card?"
              value={activeContent?.benefits?.whatIs?.title || ""}
              onChange={(e) => {
                const b = { ...(activeContent?.benefits || {}) };
                b.whatIs = { ...(b.whatIs || {}), title: e.target.value };
                setField("benefits", b);
              }}
              className={`h-8 text-xs font-medium ${activeLang === "hi" ? "font-hindi" : ""}`}
            />
            <Textarea
              rows={3}
              placeholder="Description..."
              value={activeContent?.benefits?.whatIs?.description || ""}
              onChange={(e) => {
                const b = { ...(activeContent?.benefits || {}) };
                b.whatIs = { ...(b.whatIs || {}), description: e.target.value };
                setField("benefits", b);
              }}
              className={`text-xs resize-y ${activeLang === "hi" ? "font-hindi" : ""}`}
            />
          </div>

          <div className="p-3 bg-muted/30 border rounded-lg space-y-2">
            <Label className="text-xs font-medium flex items-center gap-1.5 text-primary">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Benefit 2 (e.g. Availing Benefits)</span>
            </Label>
            <Input
              placeholder="Availing Benefits at Synergy"
              value={activeContent?.benefits?.availing?.title || ""}
              onChange={(e) => {
                const b = { ...(activeContent?.benefits || {}) };
                b.availing = { ...(b.availing || {}), title: e.target.value };
                setField("benefits", b);
              }}
              className={`h-8 text-xs font-medium ${activeLang === "hi" ? "font-hindi" : ""}`}
            />
            <Textarea
              rows={3}
              placeholder="Description..."
              value={activeContent?.benefits?.availing?.description || ""}
              onChange={(e) => {
                const b = { ...(activeContent?.benefits || {}) };
                b.availing = { ...(b.availing || {}), description: e.target.value };
                setField("benefits", b);
              }}
              className={`text-xs resize-y ${activeLang === "hi" ? "font-hindi" : ""}`}
            />
          </div>
        </div>
      </div>

      {/* 3. Get Covered Call to Action */}
      <div className="p-4 rounded-xl border border-border/70 bg-card space-y-4">
        <div className="flex items-center gap-2 pb-2 border-b">
          <HeartHandshake className="w-4 h-4 text-primary" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
            {activeLang === "en" ? "Get Covered Banner Call to Action" : "कवरेज कॉल टू एक्शन बैनर"}
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <Label className="text-xs font-medium">Get Covered CTA Title</Label>
            <Input
              placeholder="Get Covered Title"
              value={activeContent?.getCovered?.title || ""}
              onChange={(e) => setNested("getCovered", "title", e.target.value)}
              className={`h-9 text-xs font-medium mt-1 ${activeLang === "hi" ? "font-hindi" : ""}`}
            />
          </div>

          <div>
            <Label className="text-xs font-medium">Get Covered CTA Description</Label>
            <Textarea
              rows={2}
              placeholder="Get Covered Description"
              value={activeContent?.getCovered?.description || ""}
              onChange={(e) => setNested("getCovered", "description", e.target.value)}
              className={`text-xs mt-1 resize-y ${activeLang === "hi" ? "font-hindi" : ""}`}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
