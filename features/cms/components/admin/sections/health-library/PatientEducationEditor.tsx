"use client";

import React from "react";
import { Plus, BookOpen, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { BilingualArrayControls } from "@features/cms/components/admin/BilingualArrayControls";
import type { SectionEditorProps } from "@features/cms/types/cms-editor.types";

export function PatientEducationEditor(props: SectionEditorProps) {
  const {
    selectedPage,
    sectionKey,
    activeLang,
    activeContent,
    drawerForm,
    setField,
    setNested,
    handleAddArrayItem,
    handleRemoveArrayItem,
    handleMoveArrayItem,
    handleUpdateArrayItemField,
  } = props;

  return (
    <div className="space-y-5 p-4 rounded-xl border border-border/70 bg-muted/20">
                      <span className="text-xs font-bold text-primary flex items-center gap-1.5">
                        <BookOpen className="w-4 h-4" />
                        Patient Education Guide Module
                      </span>

                      {/* Hero Section */}
                      <div className="p-3 bg-card border rounded-lg space-y-3">
                        <Label className="text-xs font-bold">Guide Hero Banner</Label>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          <div>
                            <Label className="text-[11px] font-medium">Badge</Label>
                            <Input
                              value={activeContent?.hero?.badge || ""}
                              onChange={(e) => setNested("hero", "badge", e.target.value)}
                              placeholder="Education Guide"
                              className="h-8 text-xs mt-1"
                            />
                          </div>
                          <div className="sm:col-span-2">
                            <Label className="text-[11px] font-medium">Title</Label>
                            <Input
                              value={activeContent?.hero?.title || ""}
                              onChange={(e) => setNested("hero", "title", e.target.value)}
                              placeholder="Guide Headline"
                              className="h-8 text-xs font-semibold mt-1"
                            />
                          </div>
                        </div>
                        <div>
                          <Label className="text-[11px] font-medium">Subtitle</Label>
                          <Input
                            value={activeContent?.hero?.subtitle || ""}
                            onChange={(e) => setNested("hero", "subtitle", e.target.value)}
                            placeholder="Guide subtitle..."
                            className="h-8 text-xs mt-1"
                          />
                        </div>
                      </div>

                      {/* Intro Section */}
                      <div className="p-3 bg-card border rounded-lg space-y-3">
                        <Label className="text-xs font-bold">Introduction &amp; Key Statistic</Label>
                        <div>
                          <Label className="text-[11px] font-medium">Intro Heading</Label>
                          <Input
                            value={activeContent?.intro?.heading || ""}
                            onChange={(e) => setNested("intro", "heading", e.target.value)}
                            placeholder="Heading..."
                            className="h-8 text-xs font-semibold mt-1"
                          />
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          <div>
                            <Label className="text-[11px] font-medium">Paragraph 1</Label>
                            <Textarea
                              rows={3}
                              value={activeContent?.intro?.paragraph1 || ""}
                              onChange={(e) => setNested("intro", "paragraph1", e.target.value)}
                              className="text-xs mt-1"
                            />
                          </div>
                          <div>
                            <Label className="text-[11px] font-medium">Paragraph 2</Label>
                            <Textarea
                              rows={3}
                              value={activeContent?.intro?.paragraph2 || ""}
                              onChange={(e) => setNested("intro", "paragraph2", e.target.value)}
                              className="text-xs mt-1"
                            />
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-3 pt-1 border-t">
                          <div>
                            <Label className="text-[11px] font-medium">Stat Value (e.g. 50%, 90%)</Label>
                            <Input
                              value={activeContent?.intro?.statValue || ""}
                              onChange={(e) => setNested("intro", "statValue", e.target.value)}
                              placeholder="50%"
                              className="h-8 text-xs font-bold mt-1"
                            />
                          </div>
                          <div>
                            <Label className="text-[11px] font-medium">Stat Label</Label>
                            <Input
                              value={activeContent?.intro?.statLabel || ""}
                              onChange={(e) => setNested("intro", "statLabel", e.target.value)}
                              placeholder="Of cancers are preventable"
                              className="h-8 text-xs mt-1"
                            />
                          </div>
                        </div>
                      </div>

                      {/* Dynamic Guidelines / Tips / Stages / Treatments Array */}
                      {(() => {
                        const arrayPath = activeContent?.tipsSection?.tips
                          ? "tipsSection.tips"
                          : activeContent?.stagesSection?.stages
                          ? "stagesSection.stages"
                          : activeContent?.treatmentsSection?.treatments
                          ? "treatmentsSection.treatments"
                          : null;

                        const items = arrayPath ? activeContent?.[arrayPath.split(".")[0]]?.[arrayPath.split(".")[1]] : null;
                        const sectionTitle = arrayPath ? activeContent?.[arrayPath.split(".")[0]]?.title : "Clinical Guidelines";

                        if (!arrayPath || !Array.isArray(items)) return null;

                        return (
                          <div className="p-3 bg-card border rounded-lg space-y-3">
                            <div className="flex items-center justify-between">
                              <div>
                                <Label className="text-xs font-bold text-foreground">
                                  {sectionTitle || "Clinical Guidelines & Recommendations"} ({items.length})
                                </Label>
                              </div>
                              <Button
                                type="button"
                                size="sm"
                                variant="outline"
                                onClick={() => {
                                  handleAddArrayItem(arrayPath, {
                                    title: "New Recommendation",
                                    description: "Detailed medical guidance for patients and caregivers.",
                                    iconKey: "ShieldCheck",
                                  });
                                }}
                                className="h-7 text-xs flex items-center gap-1"
                              >
                                <Plus className="w-3.5 h-3.5" />
                                <span>Add Recommendation</span>
                              </Button>
                            </div>

                            <div className="space-y-2">
                              {items.map((item: any, idx: number) => (
                                <div key={idx} className="p-2.5 bg-muted/40 border rounded-lg space-y-2">
                                  <div className="flex items-center justify-between gap-2">
                                    <Input
                                      value={item.iconKey || "ShieldCheck"}
                                      onChange={(e) => handleUpdateArrayItemField(arrayPath, idx, "iconKey", e.target.value)}
                                      placeholder="Icon (Shared)"
                                      className="h-8 text-xs font-mono w-28 text-center"
                                    />
                                    <Input
                                      value={item.title || ""}
                                      onChange={(e) => handleUpdateArrayItemField(arrayPath, idx, "title", e.target.value)}
                                      placeholder="Title..."
                                      className="h-8 text-xs font-semibold flex-1"
                                    />
                                    <BilingualArrayControls
                                      index={idx}
                                      total={items.length}
                                      onMoveUp={() => handleMoveArrayItem(arrayPath, idx, "up")}
                                      onMoveDown={() => handleMoveArrayItem(arrayPath, idx, "down")}
                                      onRemove={() => handleRemoveArrayItem(arrayPath, idx)}
                                    />
                                  </div>
                                  <Textarea
                                    rows={2}
                                    value={item.description || ""}
                                    onChange={(e) => handleUpdateArrayItemField(arrayPath, idx, "description", e.target.value)}
                                    placeholder="Clinical description..."
                                    className="text-xs"
                                  />
                                </div>
                              ))}
                            </div>
                          </div>
                        );
                      })()}
                    </div>
  );
}
