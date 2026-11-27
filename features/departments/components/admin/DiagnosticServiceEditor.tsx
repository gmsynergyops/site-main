"use client";

import React from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  Plus,
  ArrowUp,
  ArrowDown,
  Trash2,
  Sparkles,
  UserPlus,
  Copy,
} from "lucide-react";
import ImageKitUploader from "@features/media/components/admin/ImageKitUploader";

export interface DiagnosticFormShape {
  _id?: string;
  slug: string;
  nameEn: string;
  nameHi: string;
  category: string;
  icon?: string;
  heroImage?: string;
  bannerImage?: string;
  bannerImageMobile?: string;
  heroTitleEn?: string;
  heroTitleHi?: string;
  heroSubtitleEn?: string;
  heroSubtitleHi?: string;
  shortDescriptionEn?: string;
  shortDescriptionHi?: string;
  order?: number;
  isActive?: boolean;
  isFeatured?: boolean;
  overviewTitleEn?: string;
  overviewTitleHi?: string;
  overviewDescEn?: string;
  overviewDescHi?: string;
  additionalSections?: Array<{ titleEn: string; titleHi: string; itemsEn: string[]; itemsHi: string[] }>;
  treatmentsTitleEn?: string;
  treatmentsTitleHi?: string;
  treatments?: Array<{ titleEn: string; titleHi: string; descriptionEn: string; descriptionHi: string }>;
  statsTitleEn?: string;
  statsTitleHi?: string;
  stats?: Array<{ value: string; labelEn: string; labelHi: string }>;
  facilitiesTitleEn?: string;
  facilitiesTitleHi?: string;
  facilitiesDescEn?: string;
  facilitiesDescHi?: string;
  facilitiesFeaturesEn?: string[];
  facilitiesFeaturesHi?: string[];
  facilitiesImage?: string;
  teamTitleEn?: string;
  teamTitleHi?: string;
  teamMembers?: Array<{
    nameEn: string;
    nameHi: string;
    roleEn: string;
    roleHi: string;
    credentialsEn: string;
    credentialsHi: string;
    specialtyEn: string;
    specialtyHi: string;
    image: string;
  }>;
  ctaTitleEn?: string;
  ctaTitleHi?: string;
  ctaSubtitleEn?: string;
  ctaSubtitleHi?: string;
  ctaButtonTextEn?: string;
  ctaButtonTextHi?: string;
  [key: string]: any;
}

export interface DiagnosticServiceEditorProps {
  activeTab: string;
  formData: any;
  onChange: (updated: any) => void;
  editingDept: Record<string, unknown> | null;
  onPickDoctor?: () => void;
}

function move<T>(arr: T[], index: number, dir: "up" | "down"): T[] {
  const t = dir === "up" ? index - 1 : index + 1;
  if (t < 0 || t >= arr.length) return arr;
  const copy = [...arr];
  [copy[index], copy[t]] = [copy[t], copy[index]];
  return copy;
}

/**
 * Dedicated form structure for Diagnostic Laboratory pages
 * (diagnostic-imaging, dialysis, radiology, pathology, microbiology,
 * biochemistry). Edits the standard department fields, which the public
 * Single Service Page renders — with diagnostic-focused labels.
 */
export function DiagnosticServiceEditor({
  activeTab,
  formData,
  onChange,
  onPickDoctor,
}: DiagnosticServiceEditorProps) {
  const set = (patch: Partial<DiagnosticFormShape>) => onChange({ ...formData, ...patch });

  /* ------------------------- TAB: Basic Info ------------------------- */
  if (activeTab === "hero") {
    return (
      <div className="space-y-6">
        <div className="p-3.5 bg-blue-50/70 border border-blue-200/80 rounded-xl text-xs text-blue-900 flex items-start gap-2.5">
          <Sparkles className="size-4 text-blue-600 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <span className="font-semibold block">Diagnostic Services Page Configuration</span>
            <span className="text-blue-800/90 leading-relaxed block">
              Manages the diagnostic department page: identity, hero banner, tests &amp; services, highlights,
              facilities, consultant team and CTA — rendered at /services/{formData.slug || "slug"}.
            </span>
          </div>
        </div>

        {/* Identifiers */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold">Slug (URL identifier) *</Label>
            <Input
              placeholder="e.g. radiology"
              value={formData.slug}
              onChange={(e) => set({ slug: e.target.value })}
              disabled={!!formData._id}
              className="text-xs h-8 font-mono"
            />
            <span className="text-[10px] text-muted-foreground">Public route: /services/{formData.slug || "slug"}</span>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold">Icon (lucide key)</Label>
            <Input
              placeholder="e.g. Activity / Zap / FlaskConical"
              value={formData.icon || ""}
              onChange={(e) => set({ icon: e.target.value })}
              className="text-xs h-8 font-mono"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold">Name (English) *</Label>
            <Input
              placeholder="e.g. Radiology & Imaging"
              value={formData.nameEn}
              onChange={(e) => set({ nameEn: e.target.value })}
              className="text-xs h-8"
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold">Name (Hindi) *</Label>
            <Input
              placeholder="उदा. रेडियोलॉजी और इमेजिंग"
              value={formData.nameHi}
              onChange={(e) => set({ nameHi: e.target.value })}
              className="text-xs h-8"
            />
          </div>
        </div>

        {/* Banner */}
        <div className="space-y-2 p-4 rounded-xl border border-border bg-card/60">
          <div className="flex items-center justify-between">
            <Label className="text-xs font-semibold">Top Banner Image *</Label>
            <span className="text-[10px] text-muted-foreground">Recommended: 1200x500 WebP/PNG</span>
          </div>
          <ImageKitUploader
            label="Banner"
            value={formData.bannerImage || formData.heroImage || ""}
            onChange={(val) => {
              const url = typeof val === "string" ? val : (val as any)?.url || "";
              set({ bannerImage: url, heroImage: url });
            }}
            folder="/hospital-cms/diagnostic-services"
            accept="image/*"
            helperText="Upload from device or paste an ImageKit/relative URL — applies to banner + hero."
            compact={true}
          />
        </div>

        {/* Hero texts */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold">Hero Heading (English) *</Label>
            <Input
              placeholder="e.g. Advanced Radiology Services"
              value={formData.heroTitleEn || ""}
              onChange={(e) => set({ heroTitleEn: e.target.value })}
              className="text-xs h-8"
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold">Hero Heading (Hindi) *</Label>
            <Input
              placeholder="उदा. उन्नत रेडियोलॉजी सेवाएं"
              value={formData.heroTitleHi || ""}
              onChange={(e) => set({ heroTitleHi: e.target.value })}
              className="text-xs h-8 font-hindi"
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold">Hero Subtitle (English)</Label>
            <Input
              value={formData.heroSubtitleEn || ""}
              onChange={(e) => set({ heroSubtitleEn: e.target.value })}
              className="text-xs h-8"
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold">Hero Subtitle (Hindi)</Label>
            <Input
              value={formData.heroSubtitleHi || ""}
              onChange={(e) => set({ heroSubtitleHi: e.target.value })}
              className="text-xs h-8 font-hindi"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-border">
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold">Display Order</Label>
            <Input
              type="number"
              value={formData.order ?? 1}
              onChange={(e) => set({ order: Number(e.target.value) || 0 })}
              className="text-xs h-8 w-24"
            />
          </div>
          <div className="flex items-center gap-2 pt-5">
            <label className="flex items-center gap-2 text-xs font-medium cursor-pointer">
              <input type="checkbox" checked={formData.isActive ?? true} onChange={(e) => set({ isActive: e.target.checked })} className="rounded size-4" />
              Active
            </label>
          </div>
          <div className="flex items-center gap-2 pt-5">
            <label className="flex items-center gap-2 text-xs font-medium cursor-pointer">
              <input type="checkbox" checked={formData.isFeatured ?? false} onChange={(e) => set({ isFeatured: e.target.checked })} className="rounded size-4" />
              Featured
            </label>
          </div>
        </div>
      </div>
    );
  }

  /* ------------------------- TAB: Overview ------------------------- */
  if (activeTab === "overview") {
    const addSections: any[] = formData.additionalSections || [];
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold">Overview Heading (English)</Label>
            <Input value={formData.overviewTitleEn || ""} onChange={(e) => set({ overviewTitleEn: e.target.value })} className="text-xs h-8" />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold">Overview Heading (Hindi)</Label>
            <Input value={formData.overviewTitleHi || ""} onChange={(e) => set({ overviewTitleHi: e.target.value })} className="text-xs h-8" />
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold">Overview Text (English) — blank line = new paragraph</Label>
            <textarea
              value={formData.overviewDescEn || ""}
              onChange={(e) => set({ overviewDescEn: e.target.value })}
              className="w-full min-h-[140px] text-xs rounded-md border border-input bg-background px-3 py-2"
              placeholder="e.g. Digital X-ray, CT, MRI and ultrasound services under one roof..."
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold">Overview Text (Hindi)</Label>
            <textarea
              value={formData.overviewDescHi || ""}
              onChange={(e) => set({ overviewDescHi: e.target.value })}
              className="w-full min-h-[140px] text-xs rounded-md border border-input bg-background px-3 py-2 font-hindi"
              placeholder="उदा. डिजिटल एक्स-रे, सीटी, एमआरआई..."
            />
          </div>
        </div>

        {/* Additional sections */}
        <div className="flex items-center justify-between pb-2 border-b border-border">
          <span className="text-xs font-semibold text-foreground">Additional Sections ({(formData.additionalSections || []).length})</span>
          <Button
            size="sm"
            variant="outline"
            className="h-8 text-xs"
            onClick={() =>
              set({ additionalSections: [...(formData.additionalSections || []), { titleEn: "", titleHi: "", itemsEn: [], itemsHi: [] }] })
            }
          >
            <Plus className="size-3.5 mr-1" /> Add Section
          </Button>
        </div>
        {addSections.map((sec: any, idx: number) => (
          <Card key={idx}>
            <CardContent className="p-3.5 space-y-3">
              <div className="flex items-center justify-between">
                <Badge variant="outline" className="text-[11px] font-semibold">
                  Section #{idx + 1}
                </Badge>
                <div className="flex items-center gap-1">
                  <Button
                    size="icon"
                    variant="ghost"
                    className="size-7 text-muted-foreground hover:text-foreground"
                    onClick={() => {
                      const copy = [...addSections];
                      copy.splice(idx + 1, 0, { ...copy[idx] });
                      set({ additionalSections: copy });
                    }}
                    title="Duplicate Section"
                  >
                    <Copy className="size-3.5" />
                  </Button>
                  <Button size="icon" variant="ghost" className="size-7 text-destructive" onClick={() => set({ additionalSections: addSections.filter((_, i: number) => i !== idx) })}>
                    <Trash2 className="size-3.5" />
                  </Button>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Input placeholder="Title (English)" value={sec.titleEn} onChange={(e) => {
                  const next = [...(formData.additionalSections || [])];
                  next[idx] = { ...next[idx], titleEn: e.target.value };
                  set({ additionalSections: next });
                }} className="h-8 text-xs" />
                <Input placeholder="शीर्षक (Hindi)" value={sec.titleHi} onChange={(e) => {
                  const next = [...(formData.additionalSections || [])];
                  next[idx] = { ...next[idx], titleHi: e.target.value };
                  set({ additionalSections: next });
                }} className="h-8 text-xs font-hindi" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <textarea placeholder="Bullet points (English) — one per line" value={(sec.itemsEn || []).join("\n")} onChange={(e) => {
                  const next = [...(formData.additionalSections || [])];
                  next[idx] = { ...next[idx], itemsEn: e.target.value.split("\n").filter((s) => s.trim()) };
                  set({ additionalSections: next });
                }} className="w-full min-h-[90px] text-xs rounded-md border border-input bg-background px-3 py-2" />
                <textarea placeholder="Bullet points (Hindi) — one per line" value={(sec.itemsHi || []).join("\n")} onChange={(e) => {
                  const next = [...(formData.additionalSections || [])];
                  next[idx] = { ...next[idx], itemsHi: e.target.value.split("\n").filter((s) => s.trim()) };
                  set({ additionalSections: next });
                }} className="w-full min-h-[90px] text-xs rounded-md border border-input bg-background px-3 py-2 font-hindi" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  /* ------------------------- TAB: Tests & Services ------------------------- */
  if (activeTab === "treatments") {
    const items: any[] = formData.treatments || [];
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold">Section Heading (English)</Label>
            <Input value={formData.treatmentsTitleEn || ""} onChange={(e) => set({ treatmentsTitleEn: e.target.value })} className="text-xs h-8" />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold">Section Heading (Hindi)</Label>
            <Input value={formData.treatmentsTitleHi || ""} onChange={(e) => set({ treatmentsTitleHi: e.target.value })} className="text-xs h-8 font-hindi" />
          </div>
        </div>

        <div className="flex items-center justify-between pb-2 border-b border-border">
          <span className="text-xs font-semibold text-foreground">Tests &amp; Services ({items.length})</span>
          <Button
            size="sm"
            className="h-8 gap-1.5 text-xs font-semibold"
            onClick={() => set({ treatments: [...items, { titleEn: "", titleHi: "", descriptionEn: "", descriptionHi: "" }] })}
          >
            <Plus className="size-3.5" /> Add Test / Service
          </Button>
        </div>

        {items.map((item, idx) => (
          <Card key={idx} className="border-border bg-card/60 shadow-xs">
            <CardContent className="p-3.5 space-y-3">
              <div className="flex items-center justify-between border-b border-border/70 pb-2">
                <Badge variant="outline" className="text-[11px] font-semibold bg-blue-50 text-blue-700 border-blue-200">
                  Item #{idx + 1}
                </Badge>
                <div className="flex items-center gap-1">
                  <Button
                    size="icon"
                    variant="ghost"
                    className="size-7 text-muted-foreground hover:text-foreground"
                    onClick={() => {
                      const copy = [...items];
                      copy.splice(idx + 1, 0, { ...copy[idx] });
                      set({ treatments: copy });
                    }}
                    title="Duplicate Test"
                  >
                    <Copy className="size-3.5" />
                  </Button>
                  <Button size="icon" variant="ghost" className="size-7" disabled={idx === 0} onClick={() => set({ treatments: move(items, idx, "up") })}>
                    <ArrowUp className="size-3.5" />
                  </Button>
                  <Button size="icon" variant="ghost" className="size-7" disabled={idx === items.length - 1} onClick={() => set({ treatments: move(items, idx, "down") })}>
                    <ArrowDown className="size-3.5" />
                  </Button>
                  <Button size="icon" variant="ghost" className="size-7 text-destructive" onClick={() => set({ treatments: items.filter((_, i) => i !== idx) })}>
                    <Trash2 className="size-3.5" />
                  </Button>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Input placeholder="Title (English) *" value={item.titleEn} onChange={(e) => {
                  const next = [...items];
                  next[idx] = { ...next[idx], titleEn: e.target.value };
                  set({ treatments: next });
                }} className="h-8 text-xs" />
                <Input placeholder="शीर्षक (Hindi)" value={item.titleHi} onChange={(e) => {
                  const next = [...items];
                  next[idx] = { ...next[idx], titleHi: e.target.value };
                  set({ treatments: next });
                }} className="h-8 text-xs font-hindi" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Input placeholder="Description (English)" value={item.descriptionEn} onChange={(e) => {
                  const next = [...items];
                  next[idx] = { ...next[idx], descriptionEn: e.target.value };
                  set({ treatments: next });
                }} className="h-8 text-xs" />
                <Input placeholder="विवरण (Hindi)" value={item.descriptionHi} onChange={(e) => {
                  const next = [...items];
                  next[idx] = { ...next[idx], descriptionHi: e.target.value };
                  set({ treatments: next });
                }} className="h-8 text-xs font-hindi" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  /* ------------------------- TAB: Highlights (stats) ------------------------- */
  if (activeTab === "stats") {
    const stats: any[] = formData.stats || [];
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between pb-2 border-b border-border">
          <div>
            <h3 className="text-sm font-semibold text-foreground">Highlights ({stats.length})</h3>
            <p className="text-xs text-muted-foreground mt-0.5">Value + label badges shown on the department page.</p>
          </div>
          <Button size="sm" className="h-8 gap-1.5 text-xs font-semibold" onClick={() => set({ stats: [...stats, { value: "", labelEn: "", labelHi: "" }] })}>
            <Plus className="size-3.5" /> Add Highlight
          </Button>
        </div>
        {stats.map((s, idx) => (
          <Card key={idx}>
            <CardContent className="p-3 space-y-3">
              <div className="flex items-center justify-between">
                <Badge variant="outline" className="text-[11px]">#{idx + 1}</Badge>
                <div className="flex items-center gap-1">
                  <Button
                    size="icon"
                    variant="ghost"
                    className="size-6 text-muted-foreground hover:text-foreground"
                    onClick={() => {
                      const copy = [...stats];
                      copy.splice(idx + 1, 0, { ...copy[idx] });
                      set({ stats: copy });
                    }}
                    title="Duplicate Highlight"
                  >
                    <Copy className="size-3" />
                  </Button>
                  <Button size="icon" variant="ghost" className="size-6" disabled={idx === 0} onClick={() => set({ stats: move(stats, idx, "up") })}>
                    <ArrowUp className="size-3" />
                  </Button>
                  <Button size="icon" variant="ghost" className="size-6" disabled={idx === stats.length - 1} onClick={() => set({ stats: move(stats, idx, "down") })}>
                    <ArrowDown className="size-3" />
                  </Button>
                  <Button size="icon" variant="ghost" className="size-6 text-destructive" onClick={() => set({ stats: stats.filter((_, i) => i !== idx) })}>
                    <Trash2 className="size-3" />
                  </Button>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <Input placeholder="e.g. 12K+" value={s.value} onChange={(e) => {
                  const next = [...stats];
                  next[idx] = { ...next[idx], value: e.target.value };
                  set({ stats: next });
                }} className="h-8 text-xs" />
                <Input placeholder="Label (English) *" value={s.labelEn} onChange={(e) => {
                  const next = [...stats];
                  next[idx] = { ...next[idx], labelEn: e.target.value };
                  set({ stats: next });
                }} className="h-8 text-xs" />
                <Input placeholder="लेबल (Hindi)" value={s.labelHi} onChange={(e) => {
                  const next = [...stats];
                  next[idx] = { ...next[idx], labelHi: e.target.value };
                  set({ stats: next });
                }} className="h-8 text-xs" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  /* ------------------------- TAB: Facilities ------------------------- */
  if (activeTab === "facilities") {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold">Facilities Heading (English)</Label>
            <Input value={formData.facilitiesTitleEn || ""} onChange={(e) => set({ facilitiesTitleEn: e.target.value })} className="text-xs h-8" />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold">Facilities Heading (Hindi)</Label>
            <Input value={formData.facilitiesTitleHi || ""} onChange={(e) => set({ facilitiesTitleHi: e.target.value })} className="text-xs h-8" />
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold">Facilities Description (English)</Label>
            <Input value={formData.facilitiesDescEn || ""} onChange={(e) => set({ facilitiesDescEn: e.target.value })} className="text-xs h-8" />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold">Facilities Description (Hindi)</Label>
            <Input value={formData.facilitiesDescHi || ""} onChange={(e) => set({ facilitiesDescHi: e.target.value })} className="text-xs h-8" />
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold">Features (English) — one per line</Label>
            <textarea
              value={(formData.facilitiesFeaturesEn || []).join("\n")}
              onChange={(e) => set({ facilitiesFeaturesEn: e.target.value.split("\n").filter((s) => s.trim()) })}
              className="w-full min-h-[110px] text-xs rounded-md border border-input bg-background px-3 py-2"
              placeholder="e.g. Digital X-Ray 500mA machine"
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold">Features (Hindi) — one per line</Label>
            <textarea
              value={(formData.facilitiesFeaturesHi || []).join("\n")}
              onChange={(e) => set({ facilitiesFeaturesHi: e.target.value.split("\n").filter((s) => s.trim()) })}
              className="w-full min-h-[110px] text-xs rounded-md border border-input bg-background px-3 py-2"
              placeholder="उदा. डिजिटल एक्स-रे 500mA मशीन"
            />
          </div>
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs font-semibold">Facilities Image</Label>
          <ImageKitUploader
            label="Facilities Image"
            value={formData.facilitiesImage || ""}
            onChange={(val) => {
              const url = typeof val === "string" ? val : (val as any)?.url || "";
              set({ facilitiesImage: url });
            }}
            folder="/hospital-cms/diagnostic-services"
            accept="image/*"
            helperText="Ward / equipment showcase image on the facilities section."
            compact={true}
          />
        </div>
      </div>
    );
  }

  /* ------------------------- TAB: Team ------------------------- */
  if (activeTab === "team") {
    const members: any[] = formData.teamMembers || [];
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold">Team Heading (English)</Label>
            <Input value={formData.teamTitleEn || ""} onChange={(e) => set({ teamTitleEn: e.target.value })} className="text-xs h-8" />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold">Team Heading (Hindi)</Label>
            <Input value={formData.teamTitleHi || ""} onChange={(e) => set({ teamTitleHi: e.target.value })} className="text-xs h-8" />
          </div>
        </div>

        <div className="flex items-center justify-between pb-2 border-b border-border">
          <span className="text-xs font-semibold text-foreground">Consultants ({members.length})</span>
          <div className="flex items-center gap-2">
            {onPickDoctor && (
              <Button size="sm" variant="outline" onClick={onPickDoctor} className="h-8 gap-1.5 text-xs">
                <UserPlus className="size-3.5" /> Import Doctor
              </Button>
            )}
            <Button
              size="sm"
              className="h-8 gap-1.5 text-xs font-semibold"
              onClick={() =>
                set({
                  teamMembers: [
                    ...members,
                    {
                      nameEn: "",
                      nameHi: "",
                      roleEn: "",
                      roleHi: "",
                      credentialsEn: "",
                      credentialsHi: "",
                      specialtyEn: "",
                      specialtyHi: "",
                      image: "/fallback-doctor.webp",
                    },
                  ],
                })
              }
            >
              <Plus className="size-3.5" /> Add Consultant
            </Button>
          </div>
        </div>

        {members.map((m, idx) => (
          <Card key={idx} className="border-border bg-card/60 shadow-xs">
            <CardContent className="p-3.5 space-y-3">
              <div className="flex items-center justify-between border-b border-border/70 pb-2">
                <div className="flex items-center gap-2">
                  {m.image && (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img src={m.image} alt={m.nameEn || "member"} className="size-8 rounded-full object-cover border border-border" />
                  )}
                  <span className="text-xs font-semibold truncate max-w-xs">{m.nameEn || `Member #${idx + 1}`}</span>
                </div>
                <div className="flex items-center gap-1">
                  <Button
                    size="icon"
                    variant="ghost"
                    className="size-7 text-muted-foreground hover:text-foreground"
                    onClick={() => {
                      const copy = [...members];
                      copy.splice(idx + 1, 0, { ...copy[idx] });
                      set({ teamMembers: copy });
                    }}
                    title="Duplicate Consultant"
                  >
                    <Copy className="size-3.5" />
                  </Button>
                  <Button size="icon" variant="ghost" className="size-7" disabled={idx === 0} onClick={() => set({ teamMembers: move(members, idx, "up") })}>
                    <ArrowUp className="size-3.5" />
                  </Button>
                  <Button size="icon" variant="ghost" className="size-7" disabled={idx === members.length - 1} onClick={() => set({ teamMembers: move(members, idx, "down") })}>
                    <ArrowDown className="size-3.5" />
                  </Button>
                  <Button size="icon" variant="ghost" className="size-7 text-destructive" onClick={() => set({ teamMembers: members.filter((_, i) => i !== idx) })}>
                    <Trash2 className="size-3.5" />
                  </Button>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <Input placeholder="Name (English) *" value={m.nameEn} onChange={(e) => {
                  const next = [...members];
                  next[idx] = { ...next[idx], nameEn: e.target.value };
                  set({ teamMembers: next });
                }} className="h-8 text-xs" />
                <Input placeholder="Designation (English)" value={m.roleEn} onChange={(e) => {
                  const next = [...members];
                  next[idx] = { ...next[idx], roleEn: e.target.value };
                  set({ teamMembers: next });
                }} className="h-8 text-xs" />
                <Input placeholder="Credentials" value={m.credentialsEn} onChange={(e) => {
                  const next = [...members];
                  next[idx] = { ...next[idx], credentialsEn: e.target.value };
                  set({ teamMembers: next });
                }} className="h-8 text-xs" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label className="text-[10px] text-muted-foreground">Photo</Label>
                  <ImageKitUploader
                    label="Consultant Photo"
                    value={m.image || ""}
                    onChange={(val) => {
                      const url = typeof val === "string" ? val : (val as any)?.url || "";
                      const next = [...members];
                      next[idx] = { ...next[idx], image: url };
                      set({ teamMembers: next });
                    }}
                    folder="/hospital-cms/diagnostic-team"
                    accept="image/*"
                    compact={true}
                  />
                </div>
                <Input placeholder="Specialty" value={m.specialtyEn} onChange={(e) => {
                  const next = [...members];
                  next[idx] = { ...next[idx], specialtyEn: e.target.value };
                  set({ teamMembers: next });
                }} className="h-8 text-xs" />
              </div>
              <details className="text-[11px] text-muted-foreground">
                <summary className="cursor-pointer">Hindi fields</summary>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2">
                  <Input placeholder="नाम (Hindi)" value={m.nameHi} onChange={(e) => {
                    const next = [...members];
                    next[idx] = { ...next[idx], nameHi: e.target.value };
                    set({ teamMembers: next });
                  }} className="h-8 text-xs" />
                  <Input placeholder="पद (Hindi)" value={m.roleHi} onChange={(e) => {
                    const next = [...members];
                    next[idx] = { ...next[idx], roleHi: e.target.value };
                    set({ teamMembers: next });
                  }} className="h-8 text-xs" />
                </div>
              </details>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  /* ------------------------- TAB: Media & CTA ------------------------- */
  if (activeTab === "media") {
    return (
      <div className="space-y-6">
        <div className="space-y-2 p-4 rounded-xl border border-border bg-card/60">
          <Label className="text-xs font-semibold">Mobile Banner Image</Label>
          <ImageKitUploader
            label="Mobile Banner"
            value={formData.bannerImageMobile || ""}
            onChange={(val) => {
              const url = typeof val === "string" ? val : (val as any)?.url || "";
              set({ bannerImageMobile: url });
            }}
            folder="/hospital-cms/diagnostic-services"
            accept="image/*"
            helperText="Vertical / narrow crop used on mobile screens (e.g. 600x900)."
            compact={true}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold">CTA Heading (English)</Label>
            <Input value={formData.ctaTitleEn || ""} onChange={(e) => set({ ctaTitleEn: e.target.value })} className="text-xs h-8" />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold">CTA Heading (Hindi)</Label>
            <Input value={formData.ctaTitleHi || ""} onChange={(e) => set({ ctaTitleHi: e.target.value })} className="text-xs h-8" />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold">CTA Subtitle (English)</Label>
            <Input value={formData.ctaSubtitleEn || ""} onChange={(e) => set({ ctaSubtitleEn: e.target.value })} className="text-xs h-8" />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold">CTA Subtitle (Hindi)</Label>
            <Input value={formData.ctaSubtitleHi || ""} onChange={(e) => set({ ctaSubtitleHi: e.target.value })} className="text-xs h-8" />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold">CTA Button (English)</Label>
            <Input value={formData.ctaButtonTextEn || ""} onChange={(e) => set({ ctaButtonTextEn: e.target.value })} className="text-xs h-8" />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold">CTA Button (Hindi)</Label>
            <Input value={formData.ctaButtonTextHi || ""} onChange={(e) => set({ ctaButtonTextHi: e.target.value })} className="text-xs h-8" />
          </div>
        </div>
      </div>
    );
  }

  return null;
}
