"use client";

import React from "react";
import { History, Plus, Sparkles, Tag, ListChecks } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { BilingualArrayControls } from "@features/cms/components/admin/BilingualArrayControls";
import type { SectionEditorProps } from "@features/cms/types/cms-editor.types";

export function TimelineEditor(props: SectionEditorProps) {
  const {
    activeLang,
    activeContent,
    setField,
    handleAddArrayItem,
    handleRemoveArrayItem,
    handleMoveArrayItem,
    handleUpdateArrayItemField,
  } = props;

  const items: any[] = Array.isArray(activeContent?.items) ? activeContent.items : [];

  return (
    <div className="space-y-6">
      {/* 1. SECTION BADGE, HEADLINE & INTRODUCTORY NARRATIVE (TOP OF FORM) */}
      <div className="p-4 rounded-xl border border-border/70 bg-card space-y-4">
        <div className="flex items-center gap-2 pb-2 border-b">
          <History className="w-4 h-4 text-primary" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
            {activeLang === "en"
              ? "Section Header & Eyebrow Badge"
              : "अनुभाग शीर्षक एवं आईब्रो बैज"}
          </h3>
        </div>

        <div className="space-y-4">
          <div>
            <div className="flex items-center gap-1.5 mb-1">
              <Tag className="w-3.5 h-3.5 text-primary" />
              <Label className="text-xs font-semibold">
                {activeLang === "en" ? "Eyebrow / Badge Tag" : "आईब्रो / बैज टैग"}
              </Label>
            </div>
            <Input
              value={activeContent?.badge || ""}
              onChange={(e) => setField("badge", e.target.value)}
              placeholder={activeLang === "en" ? "2023 — 2026" : "2023 — 2026"}
              className={`h-9 text-xs uppercase tracking-wider font-semibold ${
                activeLang === "hi" ? "font-hindi" : ""
              }`}
            />
            <p className="text-[11px] text-muted-foreground mt-1">
              {activeLang === "en"
                ? "Small badge tag displayed directly above the main timeline headline."
                : "मुख्य शीर्षक के ठीक ऊपर प्रदर्शित होने वाला छोटा बैज टैग।"}
            </p>
          </div>

          <div>
            <Label className="text-xs font-semibold">
              {activeLang === "en" ? "Section Headline / Title (English)" : "शीर्षक / हैडिंग (हिन्दी)"}
            </Label>
            <Input
              value={activeContent?.title || ""}
              onChange={(e) => setField("title", e.target.value)}
              placeholder={
                activeLang === "en" ? "Our Journey of Excellence" : "उत्कृष्टता की हमारी यात्रा"
              }
              className={`h-9 mt-1 text-xs font-bold text-slate-900 dark:text-slate-100 ${
                activeLang === "hi" ? "font-hindi" : ""
              }`}
            />
          </div>

          <div>
            <Label className="text-xs font-semibold">
              {activeLang === "en"
                ? "Subheading / Introductory Narrative"
                : "उपशीर्षक / परिचयात्मक विवरण"}
            </Label>
            <Textarea
              rows={2}
              value={activeContent?.description || ""}
              onChange={(e) => setField("description", e.target.value)}
              placeholder={
                activeLang === "en"
                  ? "From the foundation of a tertiary care hospital to a growing regional healthcare network, every milestone reflects Synergy's commitment to accessible, advanced and comprehensive healthcare."
                  : "एक तृतीयक देखभाल अस्पताल की नींव से लेकर एक बढ़ते क्षेत्रीय स्वास्थ्य सेवा नेटवर्क तक, हर मील का पत्थर सुलभ, उन्नत और व्यापक स्वास्थ्य सेवा के प्रति सिनर्जी की प्रतिबद्धता को दर्शाता है।"
              }
              className={`mt-1 text-xs leading-relaxed resize-y ${
                activeLang === "hi" ? "font-hindi" : ""
              }`}
            />
          </div>
        </div>
      </div>

      {/* 2. TIMELINE MILESTONE CARDS (WITH DATE, TITLE, DESCRIPTION & BULLET POINTS) */}
      <div className="p-4 rounded-xl border border-border/70 bg-card space-y-4">
        <div className="flex items-center justify-between pb-2 border-b">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-primary" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
              {activeLang === "en"
                ? `Hospital Timeline Milestone Cards (${items.length})`
                : `अस्पताल टाइमलाइन माइलस्टोन कार्ड्स (${items.length})`}
            </h3>
          </div>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => {
              handleAddArrayItem("items", {
                date: "",
                title: "",
                description: "",
                points: [],
              });
            }}
            className="h-8 text-xs flex items-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{activeLang === "en" ? "Add Milestone Card" : "नया माइलस्टोन जोड़ें"}</span>
          </Button>
        </div>

        {items.length === 0 ? (
          <div className="p-6 text-center border border-dashed rounded-lg text-xs text-muted-foreground">
            {activeLang === "en"
              ? "No milestone cards configured yet. Click \"Add Milestone Card\" above."
              : "अभी तक कोई माइलस्टोन कार्ड नहीं जोड़ा गया है। ऊपर दिए बटन पर क्लिक करें।"}
          </div>
        ) : (
          <div className="space-y-4">
            {items.map((item: any, cardIdx: number) => {
              const points: string[] = Array.isArray(item?.points) ? item.points : [];

              return (
                <div
                  key={cardIdx}
                  className="p-3.5 bg-muted/30 border border-border/80 rounded-xl space-y-3"
                >
                  {/* Card Header Row: Month/Year Badge, Title & Move/Remove Controls */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-center gap-2 flex-1">
                      <span className="font-mono bg-primary/10 text-primary px-2 py-0.5 rounded text-[11px] font-bold shrink-0">
                        #{cardIdx + 1}
                      </span>

                      {/* Month / Year Badge Input */}
                      <div className="relative w-36 shrink-0">
                        <Input
                          value={item?.date || item?.year || ""}
                          onChange={(e) =>
                            handleUpdateArrayItemField("items", cardIdx, "date", e.target.value)
                          }
                          placeholder={activeLang === "en" ? "July 2023" : "जुलाई 2023"}
                          className={`h-8 text-xs font-semibold text-primary ${
                            activeLang === "hi" ? "font-hindi" : ""
                          }`}
                        />
                      </div>

                      {/* Milestone Title Input */}
                      <Input
                        value={item?.title || ""}
                        onChange={(e) =>
                          handleUpdateArrayItemField("items", cardIdx, "title", e.target.value)
                        }
                        placeholder={
                          activeLang === "en"
                            ? "Milestone Title (e.g. Foundation of Excellence)"
                            : "माइलस्टोन शीर्षक (उदा. उत्कृष्टता की नींव)"
                        }
                        className={`h-8 text-xs font-bold flex-1 ${
                          activeLang === "hi" ? "font-hindi" : ""
                        }`}
                      />
                    </div>

                    <BilingualArrayControls
                      index={cardIdx}
                      total={items.length}
                      onMoveUp={() => handleMoveArrayItem("items", cardIdx, "up")}
                      onMoveDown={() => handleMoveArrayItem("items", cardIdx, "down")}
                      onRemove={() => handleRemoveArrayItem("items", cardIdx)}
                    />
                  </div>

                  {/* Milestone Description Narrative */}
                  <div>
                    <Textarea
                      rows={2}
                      value={item?.description || ""}
                      onChange={(e) =>
                        handleUpdateArrayItemField(
                          "items",
                          cardIdx,
                          "description",
                          e.target.value
                        )
                      }
                      placeholder={
                        activeLang === "en"
                          ? "Enter detailed milestone overview narrative..."
                          : "विस्तृत माइलस्टोन विवरण दर्ज करें..."
                      }
                      className={`text-xs leading-relaxed resize-y ${
                        activeLang === "hi" ? "font-hindi" : ""
                      }`}
                    />
                  </div>

                  {/* Multiple Bullet Points Manager for this Milestone Card */}
                  <div className="pt-2.5 border-t border-border/60 space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                        <ListChecks className="w-3.5 h-3.5 text-primary" />
                        <span>
                          {activeLang === "en"
                            ? `Key Highlights & Bullet Points (${points.length})`
                            : `मुख्य बिंदु एवं बुलेट प्वाइंट्स (${points.length})`}
                        </span>
                      </div>
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        onClick={() => handleAddArrayItem(`items.${cardIdx}.points`, "")}
                        className="h-6 px-2 text-[11px] flex items-center gap-1 text-primary hover:bg-primary/10"
                      >
                        <Plus className="w-3 h-3" />
                        <span>{activeLang === "en" ? "Add Bullet" : "बिंदु जोड़ें"}</span>
                      </Button>
                    </div>

                    {points.length === 0 ? (
                      <p className="text-[11px] text-muted-foreground italic pl-1">
                        {activeLang === "en"
                          ? "No bullet points added for this milestone (optional). Click \"Add Bullet\" to add."
                          : "इस माइलस्टोन के लिए कोई बुलेट पॉइंट नहीं है (वैकल्पिक)। नया बिंदु जोड़ने के लिए ऊपर क्लिक करें।"}
                      </p>
                    ) : (
                      <div className="space-y-2 pl-1">
                        {points.map((pointText: string, pIdx: number) => {
                          const ptValue =
                            typeof pointText === "string"
                              ? pointText
                              : (pointText as any)?.text || "";

                          return (
                            <div key={pIdx} className="flex items-center gap-2">
                              <span className="w-1.5 h-1.5 rounded-full bg-primary shrink-0 ml-1" />
                              <Input
                                value={ptValue}
                                onChange={(e) =>
                                  handleUpdateArrayItemField(
                                    `items.${cardIdx}.points`,
                                    pIdx,
                                    "",
                                    e.target.value
                                  )
                                }
                                placeholder={
                                  activeLang === "en"
                                    ? "Enter key highlight statement..."
                                    : "मुख्य बिंदु दर्ज करें..."
                                }
                                className={`h-7 text-xs flex-1 ${
                                  activeLang === "hi" ? "font-hindi" : ""
                                }`}
                              />
                              <BilingualArrayControls
                                index={pIdx}
                                total={points.length}
                                onMoveUp={() =>
                                  handleMoveArrayItem(
                                    `items.${cardIdx}.points`,
                                    pIdx,
                                    "up"
                                  )
                                }
                                onMoveDown={() =>
                                  handleMoveArrayItem(
                                    `items.${cardIdx}.points`,
                                    pIdx,
                                    "down"
                                  )
                                }
                                onRemove={() =>
                                  handleRemoveArrayItem(`items.${cardIdx}.points`, pIdx)
                                }
                              />
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

