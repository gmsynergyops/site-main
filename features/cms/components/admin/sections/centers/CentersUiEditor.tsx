"use client";

import React from "react";
import { LayoutGrid } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { SectionEditorProps } from "@features/cms/types/cms-editor.types";

const UI_FIELDS: Array<{ key: string; label: string; multiline?: boolean }> = [
  { key: "ourCentres", label: "Network Eyebrow Tag" },
  { key: "careWhereItMatters", label: "Network Main Heading" },
  { key: "centresIntro", label: "Network Intro Paragraph", multiline: true },
  { key: "findCenterTag", label: "Find Centre Eyebrow Tag" },
  { key: "findCenterTitle", label: "Find Centre Main Heading" },
  { key: "findCenterSubtitle", label: "Find Centre Subtitle", multiline: true },
  { key: "comprehensiveCareTitle", label: "Main Hospital Card Title" },
  { key: "mainHospitalDesc", label: "Main Hospital Card Description", multiline: true },
  { key: "radiationDayCareTitle", label: "Radiation Centre Card Title" },
  { key: "radiationCenterDesc", label: "Radiation Centre Card Description", multiline: true },
  { key: "outstationTag", label: "Outstation Eyebrow Tag" },
  { key: "outstationTitle", label: "Outstation Main Heading" },
  { key: "outstationSubtitle", label: "Outstation Subtitle", multiline: true },
  { key: "ctaNotSureTitle", label: "CTA Title (Network)" },
  { key: "ctaFindCenterTitle", label: "CTA Title (Find Centre)" },
  { key: "ctaOutstationTitle", label: "CTA Title (Outstation)" },
  { key: "ctaDefaultDesc", label: "CTA Default Description", multiline: true },
  { key: "ctaOutstationDesc", label: "CTA Outstation Description", multiline: true },
  { key: "talkToCareTeam", label: "CTA Primary Button Label" },
  { key: "viewOurCentres", label: "CTA Secondary Button Label" },
];

export function CentersUiEditor(props: SectionEditorProps) {
  const { activeLang, activeContent, setField } = props;

  return (
    <div className="p-4 rounded-xl border border-border/70 bg-card space-y-4">
      <div className="flex items-center gap-2 pb-2 border-b">
        <LayoutGrid className="w-4 h-4 text-primary" />
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
          {activeLang === "en" ? "Shared Centres UI Headings & CTAs" : "साझा केंद्र शीर्षक एवं CTA"}
        </h3>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {UI_FIELDS.map(({ key, label, multiline }) => (
          <div key={key} className={multiline ? "md:col-span-2" : ""}>
            <Label className="text-xs font-semibold">{label}</Label>
            {multiline ? (
              <Textarea
                rows={2}
                value={activeContent?.[key] || ""}
                onChange={(e) => setField(key, e.target.value)}
                className={`mt-1 text-xs resize-y ${activeLang === "hi" ? "font-hindi" : ""}`}
              />
            ) : (
              <Input
                value={activeContent?.[key] || ""}
                onChange={(e) => setField(key, e.target.value)}
                className={`h-9 mt-1 text-xs ${activeLang === "hi" ? "font-hindi" : ""}`}
              />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
