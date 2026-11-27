"use client";

import React from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

interface CommonNarrativeFieldsProps {
  activeLang: "en" | "hi";
  activeContent: Record<string, any>;
  setField: (field: string, val: any) => void;
}

export function CommonNarrativeFields({
  activeLang,
  activeContent,
  setField,
}: CommonNarrativeFieldsProps) {
  const narrativeVal = Array.isArray(activeContent?.paragraphs)
    ? activeContent.paragraphs.join("\n\n")
    : activeContent?.subtitle ||
      activeContent?.description ||
      activeContent?.content ||
      "";

  return (
    <div className="space-y-4 pt-2 border-t">
      {/* 1. Section Headline / Title */}
      <div>
        <Label className="text-xs font-semibold">
          {activeLang === "en" ? "Section Headline / Title (English)" : "शीर्षक / हैडिंग (हिन्दी)"}
        </Label>
        <Input
          value={activeContent?.title || ""}
          onChange={(e) => setField("title", e.target.value)}
          placeholder="Enter section headline..."
          className={`h-9 mt-1 text-xs font-medium ${activeLang === "hi" ? "font-hindi" : ""}`}
        />
      </div>

      {/* 2. Subheading / Description Narrative (Textarea) */}
      <div>
        <Label className="text-xs font-semibold">
          {activeLang === "en" ? "Subheading / Description Paragraph (English)" : "उपशीर्षक / विवरण (हिन्दी)"}
        </Label>
        <Textarea
          rows={3}
          value={narrativeVal}
          onChange={(e) => {
            const val = e.target.value;
            if (Array.isArray(activeContent?.paragraphs)) {
              setField(
                "paragraphs",
                val
                  .split("\n\n")
                  .map((p) => p.trim())
                  .filter(Boolean)
              );
            } else {
              // Update subtitle (used by faqs and other sections)
              if (activeContent?.subtitle !== undefined || activeContent?.description === undefined) {
                setField("subtitle", val);
              }
              // Update description (used by highlights, ayushman, etc.)
              if (activeContent?.description !== undefined || activeContent?.subtitle === undefined) {
                setField("description", val);
              }
              if (activeContent?.content !== undefined) {
                setField("content", val);
              }
            }
          }}
          placeholder={
            activeLang === "en"
              ? "Enter section subheading or description narrative..."
              : "अनुभाग का उपशीर्षक या विवरण दर्ज करें..."
          }
          className={`mt-1 text-xs leading-relaxed resize-y ${activeLang === "hi" ? "font-hindi" : ""}`}
        />
      </div>
    </div>
  );
}
