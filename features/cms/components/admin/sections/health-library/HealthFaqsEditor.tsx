"use client";

import React from "react";
import { Plus, HelpCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { BilingualArrayControls } from "@features/cms/components/admin/BilingualArrayControls";
import type { SectionEditorProps } from "@features/cms/types/cms-editor.types";

export function HealthFaqsEditor(props: SectionEditorProps) {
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
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-primary flex items-center gap-1.5">
                          <HelpCircle className="w-4 h-4" />
                          Health Library Category Q&amp;A
                        </span>
                        <Badge variant="outline" className="font-mono text-[11px]">
                          {activeContent?.questions?.length || 0} Questions
                        </Badge>
                      </div>

                      <div>
                        <Label className="text-xs font-medium">Category Heading Title</Label>
                        <Input
                          value={activeContent?.title || ""}
                          onChange={(e) => setField("title", e.target.value)}
                          placeholder="Category Title"
                          className="h-8 text-xs font-semibold mt-1"
                        />
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div>
                          <Label className="text-xs font-medium">Introductory Paragraph (p1)</Label>
                          <Textarea
                            rows={3}
                            value={activeContent?.p1 || ""}
                            onChange={(e) => setField("p1", e.target.value)}
                            placeholder="Introductory paragraph..."
                            className="text-xs mt-1"
                          />
                        </div>
                        <div>
                          <Label className="text-xs font-medium">Clinical Context Paragraph (p2)</Label>
                          <Textarea
                            rows={3}
                            value={activeContent?.p2 || ""}
                            onChange={(e) => setField("p2", e.target.value)}
                            placeholder="Synergy commitment paragraph..."
                            className="text-xs mt-1"
                          />
                        </div>
                      </div>

                      {/* Questions Array with Bilingual Controls */}
                      <div className="space-y-3 pt-3 border-t">
                        <div className="flex items-center justify-between">
                          <Label className="text-xs font-bold">
                            Category FAQs ({activeContent?.questions?.length || 0})
                          </Label>
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              handleAddArrayItem("questions", {
                                id: `faq-${Date.now().toString().slice(-4)}`,
                                question: "New Patient Question?",
                                answer: "Comprehensive answer explaining the medical service.",
                              });
                            }}
                            className="h-7 text-xs flex items-center gap-1"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            <span>Add Question</span>
                          </Button>
                        </div>

                        <div className="space-y-3">
                          {(Array.isArray(activeContent?.questions) ? activeContent.questions : []).map(
                            (q: any, idx: number) => (
                              <div key={q.id || idx} className="p-3 bg-card border rounded-lg space-y-2">
                                <div className="flex items-center justify-between gap-2">
                                  <span className="text-[11px] font-mono font-bold text-muted-foreground">
                                    Q{idx + 1}
                                  </span>
                                  <Input
                                    placeholder="Enter Question..."
                                    value={q.question || ""}
                                    onChange={(e) => handleUpdateArrayItemField("questions", idx, "question", e.target.value)}
                                    className="h-8 text-xs font-semibold flex-1"
                                  />
                                  <BilingualArrayControls
                                    index={idx}
                                    total={activeContent.questions.length}
                                    onMoveUp={() => handleMoveArrayItem("questions", idx, "up")}
                                    onMoveDown={() => handleMoveArrayItem("questions", idx, "down")}
                                    onRemove={() => handleRemoveArrayItem("questions", idx)}
                                  />
                                </div>
                                <Textarea
                                  rows={2}
                                  placeholder="Enter Answer..."
                                  value={q.answer || ""}
                                  onChange={(e) => handleUpdateArrayItemField("questions", idx, "answer", e.target.value)}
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
