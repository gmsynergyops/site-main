"use client";

import React from "react";
import { PhoneCall, MapPin, Share2, FileText, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { BilingualArrayControls } from "@features/cms/components/admin/BilingualArrayControls";
import type { SectionEditorProps } from "@features/cms/types/cms-editor.types";

export function ContactInfoEditor(props: SectionEditorProps) {
  const {
    activeLang,
    activeContent,
    setField,
    setNested,
    handleAddArrayItem,
    handleRemoveArrayItem,
    handleMoveArrayItem,
    handleUpdateArrayItemField,
  } = props;

  const locations: any[] = Array.isArray(activeContent?.locations) ? activeContent.locations : [];
  const socialLinks: any[] = Array.isArray(activeContent?.socialLinks) ? activeContent.socialLinks : [];
  const pc = activeContent?.pageContent || {};

  const setPageContent = (section: string, key: string, value: string) => {
    setField("pageContent", {
      ...pc,
      [section]: {
        ...(pc[section] || {}),
        [key]: value,
      },
    });
  };

  return (
    <div className="space-y-6">
      {/* 1. Core Contact Numbers & Email */}
      <div className="p-4 rounded-xl border border-border/70 bg-card space-y-4">
        <div className="flex items-center gap-2 pb-2 border-b">
          <PhoneCall className="w-4 h-4 text-primary" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
            {activeLang === "en" ? "Hospital Helplines & Email" : "अस्पताल हेल्पलाइन एवं ईमेल"}
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <Label className="text-xs font-semibold">Hospital Name</Label>
            <Input
              value={activeContent?.hospitalName || ""}
              onChange={(e) => setField("hospitalName", e.target.value)}
              className={`h-9 mt-1 text-xs ${activeLang === "hi" ? "font-hindi" : ""}`}
            />
          </div>
          <div>
            <Label className="text-xs font-semibold">Hospital Email</Label>
            <Input
              value={activeContent?.email || ""}
              onChange={(e) => setField("email", e.target.value)}
              className="h-9 mt-1 text-xs font-mono"
            />
          </div>
          <div>
            <Label className="text-xs font-semibold">Primary / Appointments Helpline</Label>
            <Input
              value={activeContent?.phoneNumbers?.primary || ""}
              onChange={(e) => setNested("phoneNumbers", "primary", e.target.value)}
              placeholder="+917234006595"
              className="h-9 mt-1 text-xs font-mono"
            />
          </div>
          <div>
            <Label className="text-xs font-semibold">Secondary Helpline</Label>
            <Input
              value={activeContent?.phoneNumbers?.secondary || ""}
              onChange={(e) => setNested("phoneNumbers", "secondary", e.target.value)}
              placeholder="+917234006597"
              className="h-9 mt-1 text-xs font-mono"
            />
          </div>
          <div>
            <Label className="text-xs font-semibold">Reception / Admission Desk</Label>
            <Input
              value={activeContent?.phoneNumbers?.admissionDesk || ""}
              onChange={(e) => setNested("phoneNumbers", "admissionDesk", e.target.value)}
              placeholder="+917234001617"
              className="h-9 mt-1 text-xs font-mono"
            />
          </div>
          <div>
            <Label className="text-xs font-semibold">WhatsApp URL</Label>
            <Input
              value={activeContent?.whatsapp?.url || ""}
              onChange={(e) => setNested("whatsapp", "url", e.target.value)}
              placeholder="https://wa.me/917234006595"
              className="h-9 mt-1 text-xs font-mono"
            />
          </div>
        </div>
      </div>

      {/* 2. Page Headings & Section Text */}
      <div className="p-4 rounded-xl border border-border/70 bg-card space-y-4">
        <div className="flex items-center gap-2 pb-2 border-b">
          <FileText className="w-4 h-4 text-primary" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
            {activeLang === "en" ? "Contact Page Headings & Labels" : "संपर्क पृष्ठ शीर्षक एवं लेबल"}
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <Label className="text-xs font-semibold">Hero Tag</Label>
            <Input
              value={pc?.hero?.tag || ""}
              onChange={(e) => setPageContent("hero", "tag", e.target.value)}
              className={`h-9 mt-1 text-xs ${activeLang === "hi" ? "font-hindi" : ""}`}
            />
          </div>
          <div>
            <Label className="text-xs font-semibold">Hero Title</Label>
            <Input
              value={pc?.hero?.title || ""}
              onChange={(e) => setPageContent("hero", "title", e.target.value)}
              className={`h-9 mt-1 text-xs ${activeLang === "hi" ? "font-hindi" : ""}`}
            />
          </div>
          <div className="md:col-span-2">
            <Label className="text-xs font-semibold">Hero Subtitle</Label>
            <Textarea
              rows={2}
              value={pc?.hero?.subtitle || ""}
              onChange={(e) => setPageContent("hero", "subtitle", e.target.value)}
              className={`mt-1 text-xs resize-y ${activeLang === "hi" ? "font-hindi" : ""}`}
            />
          </div>
          <div>
            <Label className="text-xs font-semibold">Quick Contact Heading</Label>
            <Input
              value={pc?.quickContact?.title || ""}
              onChange={(e) => setPageContent("quickContact", "title", e.target.value)}
              className={`h-9 mt-1 text-xs ${activeLang === "hi" ? "font-hindi" : ""}`}
            />
          </div>
          <div>
            <Label className="text-xs font-semibold">Locations Section Heading</Label>
            <Input
              value={pc?.locations?.title || ""}
              onChange={(e) => setPageContent("locations", "title", e.target.value)}
              className={`h-9 mt-1 text-xs ${activeLang === "hi" ? "font-hindi" : ""}`}
            />
          </div>
          <div className="md:col-span-2">
            <Label className="text-xs font-semibold">Locations Section Subtitle</Label>
            <Textarea
              rows={2}
              value={pc?.locations?.subtitle || ""}
              onChange={(e) => setPageContent("locations", "subtitle", e.target.value)}
              className={`mt-1 text-xs resize-y ${activeLang === "hi" ? "font-hindi" : ""}`}
            />
          </div>
          <div>
            <Label className="text-xs font-semibold">Social Section Heading</Label>
            <Input
              value={pc?.social?.title || ""}
              onChange={(e) => setPageContent("social", "title", e.target.value)}
              className={`h-9 mt-1 text-xs ${activeLang === "hi" ? "font-hindi" : ""}`}
            />
          </div>
          <div>
            <Label className="text-xs font-semibold">CTA Strip Title</Label>
            <Input
              value={pc?.cta?.title || ""}
              onChange={(e) => setPageContent("cta", "title", e.target.value)}
              className={`h-9 mt-1 text-xs ${activeLang === "hi" ? "font-hindi" : ""}`}
            />
          </div>
          <div className="md:col-span-2">
            <Label className="text-xs font-semibold">CTA Strip Subtitle</Label>
            <Textarea
              rows={2}
              value={pc?.cta?.subtitle || ""}
              onChange={(e) => setPageContent("cta", "subtitle", e.target.value)}
              className={`mt-1 text-xs resize-y ${activeLang === "hi" ? "font-hindi" : ""}`}
            />
          </div>
        </div>
      </div>

      {/* 3. Hospital Locations */}
      <div className="p-4 rounded-xl border border-border/70 bg-card space-y-4">
        <div className="flex items-center justify-between pb-2 border-b">
          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4 text-primary" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
              Hospital Locations ({locations.length})
            </h3>
          </div>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() =>
              handleAddArrayItem("locations", {
                id: `loc-${Date.now().toString().slice(-4)}`,
                label: "New Location",
                tag: "OPD · Consultation",
                address: "Gorakhpur, 273001",
                mapURL: "",
              })
            }
            className="h-8 text-xs flex items-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Location</span>
          </Button>
        </div>

        <div className="space-y-3">
          {locations.map((loc: any, idx: number) => (
            <div key={loc.id || idx} className="p-3 bg-muted/30 border rounded-lg space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <Input
                  value={loc.label || ""}
                  onChange={(e) => handleUpdateArrayItemField("locations", idx, "label", e.target.value)}
                  placeholder="Location Name"
                  className={`h-8 text-xs font-semibold flex-1 ${activeLang === "hi" ? "font-hindi" : ""}`}
                />
                <BilingualArrayControls
                  index={idx}
                  total={locations.length}
                  onMoveUp={() => handleMoveArrayItem("locations", idx, "up")}
                  onMoveDown={() => handleMoveArrayItem("locations", idx, "down")}
                  onRemove={() => handleRemoveArrayItem("locations", idx)}
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <Input
                  value={loc.tag || ""}
                  onChange={(e) => handleUpdateArrayItemField("locations", idx, "tag", e.target.value)}
                  placeholder="Tag (e.g. OPD · IPD · Surgery)"
                  className={`h-8 text-xs ${activeLang === "hi" ? "font-hindi" : ""}`}
                />
                <Input
                  value={loc.address || ""}
                  onChange={(e) => handleUpdateArrayItemField("locations", idx, "address", e.target.value)}
                  placeholder="Street Address"
                  className={`h-8 text-xs ${activeLang === "hi" ? "font-hindi" : ""}`}
                />
              </div>
              <Input
                value={loc.mapURL || ""}
                onChange={(e) => handleUpdateArrayItemField("locations", idx, "mapURL", e.target.value)}
                placeholder="Google Maps Embed URL"
                className="h-8 text-xs font-mono"
              />
              {loc.mapURL && /^https?:\/\//i.test(loc.mapURL.trim()) && (
                <div className="h-44 w-full rounded-lg overflow-hidden border border-border/60 bg-background">
                  <iframe
                    src={loc.mapURL.trim()}
                    title={`${loc.label || "Hospital"} map preview`}
                    className="w-full h-full"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    style={{ border: 0 }}
                  />
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* 4. Social Links */}
      <div className="p-4 rounded-xl border border-border/70 bg-card space-y-4">
        <div className="flex items-center gap-2 pb-2 border-b">
          <Share2 className="w-4 h-4 text-primary" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
            Social Channels ({socialLinks.length})
          </h3>
        </div>

        <div className="space-y-3">
          {socialLinks.map((item: any, idx: number) => (
            <div key={idx} className="p-3 bg-muted/30 border rounded-lg space-y-2">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <Input
                  value={item.name || ""}
                  onChange={(e) => handleUpdateArrayItemField("socialLinks", idx, "name", e.target.value)}
                  placeholder="Channel Name"
                  className="h-8 text-xs font-semibold"
                />
                <Input
                  value={item.url || ""}
                  onChange={(e) => handleUpdateArrayItemField("socialLinks", idx, "url", e.target.value)}
                  placeholder="Channel URL"
                  className="h-8 text-xs font-mono"
                />
              </div>
              <Input
                value={item.description || ""}
                onChange={(e) => handleUpdateArrayItemField("socialLinks", idx, "description", e.target.value)}
                placeholder="Short description"
                className={`h-8 text-xs ${activeLang === "hi" ? "font-hindi" : ""}`}
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
