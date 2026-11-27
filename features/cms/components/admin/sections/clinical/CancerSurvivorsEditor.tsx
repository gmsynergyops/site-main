"use client";

import React from "react";
import { Plus, HeartHandshake } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import ImageKitUploader from "@features/media/components/admin/ImageKitUploader";
import { BilingualArrayControls } from "@features/cms/components/admin/BilingualArrayControls";
import type { SectionEditorProps } from "@features/cms/types/cms-editor.types";

export function CancerSurvivorsEditor(props: SectionEditorProps) {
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
                        <HeartHandshake className="w-4 h-4" />
                        Survivor Victory Journey: {activeContent?.name || "Survivor Story"}
                      </span>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <Label className="text-xs font-medium">Survivor Full Name</Label>
                          <Input
                            value={activeContent?.name || ""}
                            onChange={(e) => setField("name", e.target.value)}
                            placeholder="e.g. Ramesh Kumar"
                            className="h-8 text-xs font-bold mt-1"
                          />
                        </div>
                        <div>
                          <Label className="text-xs font-medium">Story URL Slug (Shared)</Label>
                          <Input
                            value={activeContent?.slug || ""}
                            onChange={(e) => setField("slug", e.target.value)}
                            placeholder="ramesh-kumar"
                            className="h-8 text-xs font-mono mt-1"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <Label className="text-xs font-medium">Hero Headline Title</Label>
                          <Input
                            value={activeContent?.heroTitle || ""}
                            onChange={(e) => setField("heroTitle", e.target.value)}
                            placeholder="Journey of Hope & Victory"
                            className="h-8 text-xs mt-1"
                          />
                        </div>
                        <div>
                          <Label className="text-xs font-medium">Hero Subtitle</Label>
                          <Input
                            value={activeContent?.heroSubtitle || ""}
                            onChange={(e) => setField("heroSubtitle", e.target.value)}
                            placeholder="Treated successfully with precision therapies"
                            className="h-8 text-xs mt-1"
                          />
                        </div>
                      </div>

                      <div>
                        <Label className="text-xs font-medium">Featured Photo (Shared)</Label>
                        <div className="mt-1">
                          <ImageKitUploader
                            value={activeContent?.bannerImage}
                            onChange={(val: any) =>
                              setField("bannerImage", typeof val === "string" ? val : val?.url || "")
                            }
                            compact={true}
                            folder="/hospital-cms/survivors"
                          />
                        </div>
                      </div>

                      {/* Journey Story Sections Array */}
                      <div className="space-y-3 pt-2 border-t">
                        <div className="flex items-center justify-between">
                          <Label className="text-xs font-bold">
                            Story Narrative Sections ({activeContent?.sections?.length || 0})
                          </Label>
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              handleAddArrayItem("sections", {
                                title: "New Milestone in Recovery",
                                paragraphs: ["Detailed narrative of the patient recovery experience."],
                              });
                            }}
                            className="h-7 text-xs flex items-center gap-1"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            <span>Add Narrative Section</span>
                          </Button>
                        </div>

                        <div className="space-y-3">
                          {(Array.isArray(activeContent?.sections) ? activeContent.sections : []).map(
                            (sec: any, idx: number) => (
                              <div key={idx} className="p-3 bg-card border rounded-lg space-y-2">
                                <div className="flex items-center justify-between gap-2">
                                  <Input
                                    value={sec.title || ""}
                                    onChange={(e) =>
                                      handleUpdateArrayItemField("sections", idx, "title", e.target.value)
                                    }
                                    placeholder="Chapter Title..."
                                    className="h-8 text-xs font-bold flex-1"
                                  />
                                  <BilingualArrayControls
                                    index={idx}
                                    total={activeContent.sections.length}
                                    onMoveUp={() => handleMoveArrayItem("sections", idx, "up")}
                                    onMoveDown={() => handleMoveArrayItem("sections", idx, "down")}
                                    onRemove={() => handleRemoveArrayItem("sections", idx)}
                                  />
                                </div>
                                <Textarea
                                  rows={3}
                                  value={Array.isArray(sec.paragraphs) ? sec.paragraphs.join("\n\n") : ""}
                                  onChange={(e) => {
                                    const nextParas = e.target.value.split("\n\n").map((p) => p.trim()).filter(Boolean);
                                    handleUpdateArrayItemField("sections", idx, "paragraphs", nextParas);
                                  }}
                                  placeholder="Paragraphs (split by blank line)..."
                                  className="text-xs leading-relaxed"
                                />
                              </div>
                            )
                          )}
                        </div>
                      </div>
                    </div>
  );
}
