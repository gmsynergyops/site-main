"use client";

import React from "react";
import { Flame, Calendar, MapPin, PhoneCall, MessageCircle } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { SectionEditorProps } from "@features/cms/types/cms-editor.types";

export function FloatingBarEditor(props: SectionEditorProps) {
  const { activeLang, activeContent, setNested } = props;

  return (
    <div className="space-y-6">
      <div className="p-4 rounded-xl border border-border/70 bg-card space-y-4">
        <div className="flex items-center gap-2 pb-2 border-b">
          <Flame className="w-4 h-4 text-primary" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
            Floating Quick Action Dock
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* 1. Book Appointment */}
          <div className="p-3 bg-muted/30 border rounded-lg space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-teal-700 dark:text-teal-400">
              <Calendar className="w-3.5 h-3.5" />
              <span>Book Appointment Action</span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <div>
                <Label className="text-[11px] text-muted-foreground">Label</Label>
                <Input
                  placeholder="Label"
                  value={activeContent?.bookAppointment?.label || ""}
                  onChange={(e) => setNested("bookAppointment", "label", e.target.value)}
                  className={`h-8 mt-1 text-xs ${activeLang === "hi" ? "font-hindi" : ""}`}
                />
              </div>
              <div>
                <Label className="text-[11px] text-muted-foreground">Tooltip</Label>
                <Input
                  placeholder="Tooltip"
                  value={activeContent?.bookAppointment?.tooltip || ""}
                  onChange={(e) => setNested("bookAppointment", "tooltip", e.target.value)}
                  className={`h-8 mt-1 text-xs ${activeLang === "hi" ? "font-hindi" : ""}`}
                />
              </div>
              <div>
                <Label className="text-[11px] text-muted-foreground">URL</Label>
                <Input
                  placeholder="/book-appointment"
                  value={activeContent?.bookAppointment?.href || ""}
                  onChange={(e) => setNested("bookAppointment", "href", e.target.value)}
                  className="h-8 mt-1 text-xs font-mono"
                />
              </div>
            </div>
          </div>

          {/* 2. Hospitals Network */}
          <div className="p-3 bg-muted/30 border rounded-lg space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-indigo-700 dark:text-indigo-400">
              <MapPin className="w-3.5 h-3.5" />
              <span>Hospitals Network Action</span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <div>
                <Label className="text-[11px] text-muted-foreground">Label</Label>
                <Input
                  placeholder="Label"
                  value={activeContent?.hospitals?.label || ""}
                  onChange={(e) => setNested("hospitals", "label", e.target.value)}
                  className={`h-8 mt-1 text-xs ${activeLang === "hi" ? "font-hindi" : ""}`}
                />
              </div>
              <div>
                <Label className="text-[11px] text-muted-foreground">Tooltip</Label>
                <Input
                  placeholder="Tooltip"
                  value={activeContent?.hospitals?.tooltip || ""}
                  onChange={(e) => setNested("hospitals", "tooltip", e.target.value)}
                  className={`h-8 mt-1 text-xs ${activeLang === "hi" ? "font-hindi" : ""}`}
                />
              </div>
              <div>
                <Label className="text-[11px] text-muted-foreground">URL</Label>
                <Input
                  placeholder="/centers/network"
                  value={activeContent?.hospitals?.href || ""}
                  onChange={(e) => setNested("hospitals", "href", e.target.value)}
                  className="h-8 mt-1 text-xs font-mono"
                />
              </div>
            </div>
          </div>

          {/* 3. Emergency Call Us */}
          <div className="p-3 bg-muted/30 border rounded-lg space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-pink-700 dark:text-pink-400">
              <PhoneCall className="w-3.5 h-3.5" />
              <span>Emergency Call Us</span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <div>
                <Label className="text-[11px] text-muted-foreground">Label</Label>
                <Input
                  placeholder="Label"
                  value={activeContent?.callUs?.label || ""}
                  onChange={(e) => setNested("callUs", "label", e.target.value)}
                  className={`h-8 mt-1 text-xs ${activeLang === "hi" ? "font-hindi" : ""}`}
                />
              </div>
              <div>
                <Label className="text-[11px] text-muted-foreground">Tooltip</Label>
                <Input
                  placeholder="Tooltip"
                  value={activeContent?.callUs?.tooltip || ""}
                  onChange={(e) => setNested("callUs", "tooltip", e.target.value)}
                  className={`h-8 mt-1 text-xs ${activeLang === "hi" ? "font-hindi" : ""}`}
                />
              </div>
              <div>
                <Label className="text-[11px] text-muted-foreground">Phone Number</Label>
                <Input
                  placeholder="+917234006595"
                  value={activeContent?.callUs?.phone || ""}
                  onChange={(e) => setNested("callUs", "phone", e.target.value)}
                  className="h-8 mt-1 text-xs font-mono"
                />
              </div>
            </div>
          </div>

          {/* 4. WhatsApp Assistance */}
          <div className="p-3 bg-muted/30 border rounded-lg space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
              <MessageCircle className="w-3.5 h-3.5" />
              <span>WhatsApp Assistance</span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <div>
                <Label className="text-[11px] text-muted-foreground">Label</Label>
                <Input
                  placeholder="Label"
                  value={activeContent?.whatsapp?.label || ""}
                  onChange={(e) => setNested("whatsapp", "label", e.target.value)}
                  className={`h-8 mt-1 text-xs ${activeLang === "hi" ? "font-hindi" : ""}`}
                />
              </div>
              <div>
                <Label className="text-[11px] text-muted-foreground">Tooltip</Label>
                <Input
                  placeholder="Tooltip"
                  value={activeContent?.whatsapp?.tooltip || ""}
                  onChange={(e) => setNested("whatsapp", "tooltip", e.target.value)}
                  className={`h-8 mt-1 text-xs ${activeLang === "hi" ? "font-hindi" : ""}`}
                />
              </div>
              <div>
                <Label className="text-[11px] text-muted-foreground">WhatsApp Number</Label>
                <Input
                  placeholder="7234006595"
                  value={activeContent?.whatsapp?.number || ""}
                  onChange={(e) => setNested("whatsapp", "number", e.target.value)}
                  className="h-8 mt-1 text-xs font-mono"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
