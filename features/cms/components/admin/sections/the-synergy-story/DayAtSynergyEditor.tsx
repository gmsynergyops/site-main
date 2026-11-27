"use client";

import React from "react";
import {
  Clock,
  Plus,
  Sparkles,
  Calendar,
  Layers,
  Quote,
  Palette,
  Smile,
  FileText,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { BilingualArrayControls } from "@features/cms/components/admin/BilingualArrayControls";
import type { SectionEditorProps } from "@features/cms/types/cms-editor.types";

const PRESET_ICONS = ["👨‍⚕️", "❤️", "🔬", "🏥", "⚡", "🌟", "🩺", "🚑"];

const PRESET_COLORS: { label: string; value: string; bg: string }[] = [
  { label: "Blue", value: "blue", bg: "bg-blue-500" },
  { label: "Green", value: "green", bg: "bg-emerald-500" },
  { label: "Purple", value: "purple", bg: "bg-purple-500" },
  { label: "Amber", value: "amber", bg: "bg-amber-500" },
  { label: "Rose", value: "rose", bg: "bg-rose-500" },
  { label: "Cyan", value: "cyan", bg: "bg-cyan-500" },
];

export function DayAtSynergyEditor(props: SectionEditorProps) {
  const {
    activeLang,
    activeContent,
    setField,
    handleAddArrayItem,
    handleRemoveArrayItem,
    handleMoveArrayItem,
    handleUpdateArrayItemField,
  } = props;

  const cards: any[] = Array.isArray(activeContent?.cards) ? activeContent.cards : [];
  const schedule: any[] = Array.isArray(activeContent?.schedule) ? activeContent.schedule : [];

  return (
    <div className="space-y-6">
      {/* 1. SECTION HEADLINE & INTRODUCTORY OVERVIEW */}
      <div className="p-4 rounded-xl border border-border/70 bg-card space-y-4">
        <div className="flex items-center gap-2 pb-2 border-b">
          <Clock className="w-4 h-4 text-primary" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
            {activeLang === "en"
              ? "Section Headline & Overview Narrative"
              : "अनुभाग मुख्य शीर्षक एवं परिचयात्मक विवरण"}
          </h3>
        </div>

        <div className="space-y-4">
          <div>
            <Label className="text-xs font-semibold">
              {activeLang === "en" ? "Section Headline / Title (English)" : "शीर्षक / हैडिंग (हिन्दी)"}
            </Label>
            <Input
              value={activeContent?.title || ""}
              onChange={(e) => setField("title", e.target.value)}
              placeholder={activeLang === "en" ? "A Day at Synergy" : "सिनर्जी में एक दिन"}
              className={`h-9 mt-1 text-xs font-bold ${activeLang === "hi" ? "font-hindi" : ""}`}
            />
          </div>

          <div>
            <Label className="text-xs font-semibold">
              {activeLang === "en"
                ? "Overview Narrative / Description"
                : "परिचयात्मक विवरण / पैराग्राफ"}
            </Label>
            <Textarea
              rows={2}
              value={activeContent?.description || ""}
              onChange={(e) => setField("description", e.target.value)}
              placeholder={
                activeLang === "en"
                  ? "Our hospital operates like a well-coordinated symphony where expertise meets empathy."
                  : "हमारा अस्पताल एक अच्छी तरह से समन्वित सिम्फनी की तरह काम करता है जहां विशेषज्ञता संवेदना से मिलती है।"
              }
              className={`mt-1 text-xs leading-relaxed resize-y ${
                activeLang === "hi" ? "font-hindi" : ""
              }`}
            />
            <p className="text-[11px] text-muted-foreground mt-1">
              {activeLang === "en"
                ? "This introductory lead text is displayed directly under the section headline."
                : "यह परिचयात्मक पाठ मुख्य शीर्षक के ठीक नीचे प्रदर्शित होता है।"}
            </p>
          </div>
        </div>
      </div>

      {/* 2. HIGHLIGHT PILLAR CARDS (3-COLUMN CARDS) */}
      <div className="p-4 rounded-xl border border-border/70 bg-card space-y-4">
        <div className="flex items-center justify-between pb-2 border-b">
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-primary" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
              {activeLang === "en"
                ? `Hospital Pillar Cards (${cards.length})`
                : `अस्पताल मुख्य स्तंभ कार्ड्स (${cards.length})`}
            </h3>
          </div>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => {
              handleAddArrayItem("cards", {
                icon: "🏥",
                color: "blue",
                title: "",
                description: "",
              });
            }}
            className="h-8 text-xs flex items-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{activeLang === "en" ? "Add Card" : "कार्ड जोड़ें"}</span>
          </Button>
        </div>

        {cards.length === 0 ? (
          <div className="p-6 text-center border border-dashed rounded-lg text-xs text-muted-foreground">
            {activeLang === "en"
              ? "No highlight cards added yet. Click \"Add Card\" above."
              : "अभी तक कोई कार्ड नहीं जोड़ा गया है।"}
          </div>
        ) : (
          <div className="space-y-3">
            {cards.map((card: any, idx: number) => (
              <div
                key={idx}
                className="p-3.5 bg-muted/20 border border-border/70 rounded-xl space-y-3"
              >
                {/* Header row: Card # + Controls */}
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-primary/10 text-primary">
                      Card {idx + 1}
                    </span>
                    <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 truncate max-w-[200px]">
                      {card.title || (activeLang === "en" ? "Untitled Card" : "बिना शीर्षक")}
                    </span>
                  </div>
                  <BilingualArrayControls
                    index={idx}
                    total={cards.length}
                    onMoveUp={() => handleMoveArrayItem("cards", idx, "up")}
                    onMoveDown={() => handleMoveArrayItem("cards", idx, "down")}
                    onRemove={() => handleRemoveArrayItem("cards", idx)}
                  />
                </div>

                {/* Icon & Color selector */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1 border-t border-border/50">
                  {/* Emoji / Icon Selector */}
                  <div className="space-y-1.5">
                    <Label className="text-[11px] font-semibold flex items-center gap-1 text-muted-foreground">
                      <Smile className="w-3 h-3 text-primary" />
                      {activeLang === "en" ? "Icon / Emoji" : "आइकन / इमोजी"}
                    </Label>
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <Input
                        value={card.icon || ""}
                        onChange={(e) =>
                          handleUpdateArrayItemField("cards", idx, "icon", e.target.value)
                        }
                        placeholder="🏥"
                        className="h-8 text-base w-12 text-center p-0 shrink-0"
                      />
                      <div className="flex items-center gap-1">
                        {PRESET_ICONS.map((emoji) => (
                          <button
                            key={emoji}
                            type="button"
                            onClick={() =>
                              handleUpdateArrayItemField("cards", idx, "icon", emoji)
                            }
                            className={`h-7 w-7 rounded border text-sm flex items-center justify-center transition-transform hover:scale-110 ${
                              card.icon === emoji
                                ? "border-primary bg-primary/10 font-bold"
                                : "border-border/60 bg-background hover:bg-muted"
                            }`}
                          >
                            {emoji}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Accent Color Selector */}
                  <div className="space-y-1.5">
                    <Label className="text-[11px] font-semibold flex items-center gap-1 text-muted-foreground">
                      <Palette className="w-3 h-3 text-primary" />
                      {activeLang === "en" ? "Accent Color" : "कलर थीम"}
                    </Label>
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {PRESET_COLORS.map((c) => (
                        <button
                          key={c.value}
                          type="button"
                          onClick={() =>
                            handleUpdateArrayItemField("cards", idx, "color", c.value)
                          }
                          className={`h-7 px-2 rounded-md border text-[11px] font-medium flex items-center gap-1.5 transition-all ${
                            (card.color || "blue") === c.value
                              ? "border-primary bg-primary/10 font-bold text-foreground"
                              : "border-border/60 bg-background text-muted-foreground hover:bg-muted"
                          }`}
                        >
                          <span className={`h-2.5 w-2.5 rounded-full ${c.bg}`} />
                          <span>{c.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Card Title & Description */}
                <div className="space-y-2 pt-1 border-t border-border/50">
                  <div>
                    <Label className="text-[11px] font-semibold">
                      {activeLang === "en" ? "Card Title" : "कार्ड शीर्षक"}
                    </Label>
                    <Input
                      value={card.title || ""}
                      onChange={(e) =>
                        handleUpdateArrayItemField("cards", idx, "title", e.target.value)
                      }
                      placeholder={
                        activeLang === "en"
                          ? "e.g. Clinical Excellence"
                          : "उदा. क्लिनिकल उत्कृष्टता"
                      }
                      className={`h-8 mt-1 text-xs font-semibold ${
                        activeLang === "hi" ? "font-hindi" : ""
                      }`}
                    />
                  </div>

                  <div>
                    <Label className="text-[11px] font-semibold">
                      {activeLang === "en"
                        ? "Card Description / Metric Highlight"
                        : "कार्ड विवरण / मुख्य बिंदु"}
                    </Label>
                    <Input
                      value={card.description || ""}
                      onChange={(e) =>
                        handleUpdateArrayItemField("cards", idx, "description", e.target.value)
                      }
                      placeholder={
                        activeLang === "en"
                          ? "e.g. 200+ specialists conducting 150+ procedures daily"
                          : "उदा. 150+ प्रक्रियाएं दैनिक 200+ विशेषज्ञ कार्य करते हैं।"
                      }
                      className={`h-8 mt-1 text-xs ${activeLang === "hi" ? "font-hindi" : ""}`}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 3. DAILY RHYTHM SCHEDULE TIMELINE */}
      <div className="p-4 rounded-xl border border-border/70 bg-card space-y-4">
        <div className="flex items-center justify-between pb-2 border-b">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-primary" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
              {activeLang === "en"
                ? `Hospital Daily Routine Slots (${schedule.length})`
                : `दैनिक अस्पताल दिनचर्या स्लॉट (${schedule.length})`}
            </h3>
          </div>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => {
              handleAddArrayItem("schedule", {
                time: "",
                activity: "",
                description: "",
              });
            }}
            className="h-8 text-xs flex items-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{activeLang === "en" ? "Add Routine Slot" : "स्लॉट जोड़ें"}</span>
          </Button>
        </div>

        {/* Schedule Subtitle */}
        <div>
          <Label className="text-xs font-semibold">
            {activeLang === "en" ? "Schedule Section Subtitle" : "शेड्यूल उपशीर्षक"}
          </Label>
          <Input
            value={activeContent?.subtitle || ""}
            onChange={(e) => setField("subtitle", e.target.value)}
            placeholder={activeLang === "en" ? "Daily Rhythm" : "दैनिक लय"}
            className={`h-9 mt-1 text-xs font-semibold ${activeLang === "hi" ? "font-hindi" : ""}`}
          />
        </div>

        {schedule.length === 0 ? (
          <div className="p-6 text-center border border-dashed rounded-lg text-xs text-muted-foreground">
            {activeLang === "en"
              ? "No routine slots added yet. Click \"Add Routine Slot\" above."
              : "अभी तक कोई दिनचर्या स्लॉट नहीं जोड़ा गया है।"}
          </div>
        ) : (
          <div className="space-y-3">
            {schedule.map((slot: any, idx: number) => (
              <div
                key={idx}
                className="p-3.5 bg-muted/20 border border-border/70 rounded-xl space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-primary/10 text-primary">
                    Slot #{idx + 1}
                  </span>
                  <BilingualArrayControls
                    index={idx}
                    total={schedule.length}
                    onMoveUp={() => handleMoveArrayItem("schedule", idx, "up")}
                    onMoveDown={() => handleMoveArrayItem("schedule", idx, "down")}
                    onRemove={() => handleRemoveArrayItem("schedule", idx)}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <div>
                    <Label className="text-[11px] font-semibold">
                      {activeLang === "en" ? "Time Slot (e.g. 9:00 AM – 9:30 AM)" : "समय (उदा. 9:00 AM – 9:30 AM)"}
                    </Label>
                    <Input
                      value={slot.time || ""}
                      onChange={(e) =>
                        handleUpdateArrayItemField("schedule", idx, "time", e.target.value)
                      }
                      placeholder="9:00 AM – 9:30 AM"
                      className="h-8 mt-1 text-xs font-mono font-bold"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <Label className="text-[11px] font-semibold">
                      {activeLang === "en" ? "Activity / Procedure Title" : "गतिविधि / प्रक्रिया शीर्षक"}
                    </Label>
                    <Input
                      value={slot.activity || ""}
                      onChange={(e) =>
                        handleUpdateArrayItemField("schedule", idx, "activity", e.target.value)
                      }
                      placeholder={
                        activeLang === "en"
                          ? "e.g. Theater Sessions Begin"
                          : "उदा. ऑपरेशन थिएटर सत्र शुरू होते हैं"
                      }
                      className={`h-8 mt-1 text-xs font-semibold ${
                        activeLang === "hi" ? "font-hindi" : ""
                      }`}
                    />
                  </div>
                </div>

                <div>
                  <Label className="text-[11px] font-semibold">
                    {activeLang === "en" ? "Activity Description" : "गतिविधि विवरण"}
                  </Label>
                  <Input
                    value={slot.description || ""}
                    onChange={(e) =>
                      handleUpdateArrayItemField("schedule", idx, "description", e.target.value)
                    }
                    placeholder={
                      activeLang === "en"
                        ? "e.g. Robotic, laparoscopic and open surgeries conducted simultaneously"
                        : "उदा. रोबोटिक, लैप्रोस्कोपिक और ओपन सर्जरी एक साथ की जाती हैं।"
                    }
                    className={`h-8 mt-1 text-xs ${activeLang === "hi" ? "font-hindi" : ""}`}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 4. DAILY RHYTHM SUMMARY / HOSPITAL ETHOS QUOTE */}
      <div className="p-4 rounded-xl border border-blue-200/80 dark:border-blue-900/60 bg-blue-50/40 dark:bg-blue-950/20 space-y-4">
        <div className="flex items-center gap-2 pb-2 border-b border-blue-200/60 dark:border-blue-900/60">
          <Quote className="w-4 h-4 text-blue-700 dark:text-blue-300" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-blue-900 dark:text-blue-200">
            {activeLang === "en"
              ? "Daily Rhythm Summary & Hospital Ethos Quote"
              : "दैनिक लय सारांश एवं अस्पताल आदर्श वाक्य"}
          </h3>
        </div>

        <div>
          <Label className="text-xs font-semibold text-blue-950 dark:text-blue-200">
            {activeLang === "en" ? "Summary Ethos Statement" : "सारांश वक्तव्य (कोट)"}
          </Label>
          <Textarea
            rows={2}
            value={activeContent?.summary || ""}
            onChange={(e) => setField("summary", e.target.value)}
            placeholder={
              activeLang === "en"
                ? "Every day at Synergy brings new challenges, new breakthroughs, and most importantly — new hope."
                : "सिनर्जी में हर दिन नई चुनौतियां, नई सफल प्राप्तियां, और सबसे महत्वपूर्ण — नई उम्मीदें लाता है।"
            }
            className={`mt-1 text-xs leading-relaxed resize-y bg-white dark:bg-slate-900 ${
              activeLang === "hi" ? "font-hindi" : ""
            }`}
          />
          <p className="text-[11px] text-muted-foreground mt-1">
            {activeLang === "en"
              ? "Rendered as an italicized statement in the quote callout card at the bottom of the section."
              : "यह वक्तव्य अनुभाग के निचले भाग में इटैलिक्स कोट कार्ड के रूप में प्रदर्शित होता है।"}
          </p>
        </div>
      </div>
    </div>
  );
}
