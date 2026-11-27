"use client";

import React from "react";
import { Plus, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { BilingualArrayControls } from "@features/cms/components/admin/BilingualArrayControls";
import type { SectionEditorProps } from "@features/cms/types/cms-editor.types";

export function SpecializedServicesEditor(props: SectionEditorProps) {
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
                        <Sparkles className="w-4 h-4" />
                        Specialized Clinical Unit: {activeContent?.label || drawerForm.sectionKey}
                      </span>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <Label className="text-xs font-medium">Unit Label</Label>
                          <Input
                            value={activeContent?.label || ""}
                            onChange={(e) => setField("label", e.target.value)}
                            placeholder="Intensive Care Unit"
                            className="h-8 text-xs font-bold mt-1"
                          />
                        </div>
                        <div>
                          <Label className="text-xs font-medium">Short Label / Acronym</Label>
                          <Input
                            value={activeContent?.shortLabel || ""}
                            onChange={(e) => setField("shortLabel", e.target.value)}
                            placeholder="ICU"
                            className="h-8 text-xs font-semibold mt-1"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <Label className="text-xs font-medium">Headline Title</Label>
                          <Input
                            value={activeContent?.title || ""}
                            onChange={(e) => setField("title", e.target.value)}
                            placeholder="Advanced Critical Care."
                            className="h-8 text-xs font-semibold mt-1"
                          />
                        </div>
                        <div>
                          <Label className="text-xs font-medium">Subtitle</Label>
                          <Input
                            value={activeContent?.subtitle || ""}
                            onChange={(e) => setField("subtitle", e.target.value)}
                            placeholder="Compassionate Healing."
                            className="h-8 text-xs mt-1"
                          />
                        </div>
                      </div>

                      <div>
                        <Label className="text-xs font-medium">Primary Clinical Description</Label>
                        <Textarea
                          rows={3}
                          value={activeContent?.description || ""}
                          onChange={(e) => setField("description", e.target.value)}
                          placeholder="Comprehensive description of the unit..."
                          className="text-xs mt-1"
                        />
                      </div>

                      {/* Service Capabilities Array (serviceItems) */}
                      <div className="p-3 bg-card border rounded-lg space-y-3">
                        <div className="flex items-center justify-between">
                          <Label className="text-xs font-bold text-foreground">
                            Clinical Capabilities &amp; Services ({activeContent?.serviceItems?.length || 0})
                          </Label>
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              handleAddArrayItem("serviceItems", "New Clinical Capability / Equipment");
                            }}
                            className="h-7 text-xs flex items-center gap-1"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            <span>Add Capability</span>
                          </Button>
                        </div>

                        <div className="space-y-2">
                          {(Array.isArray(activeContent?.serviceItems) ? activeContent.serviceItems : []).map(
                            (item: string, idx: number) => (
                              <div key={idx} className="flex items-center gap-2 p-1.5 bg-muted/40 border rounded-lg">
                                <span className="text-xs font-mono font-bold text-muted-foreground w-6 text-right">
                                  {idx + 1}.
                                </span>
                                <Input
                                  value={item}
                                  onChange={(e) => handleUpdateArrayItemField("serviceItems", idx, "", e.target.value)}
                                  className="h-8 text-xs flex-1"
                                  placeholder="Service item..."
                                />
                                <BilingualArrayControls
                                  index={idx}
                                  total={activeContent.serviceItems.length}
                                  onMoveUp={() => handleMoveArrayItem("serviceItems", idx, "up")}
                                  onMoveDown={() => handleMoveArrayItem("serviceItems", idx, "down")}
                                  onRemove={() => handleRemoveArrayItem("serviceItems", idx)}
                                />
                              </div>
                            )
                          )}
                        </div>
                      </div>

                      {/* Why Choose Us Bullets (why) */}
                      <div className="p-3 bg-card border rounded-lg space-y-3">
                        <div className="flex items-center justify-between">
                          <Label className="text-xs font-bold text-foreground">
                            Key Clinical Advantages ({activeContent?.why?.length || 0})
                          </Label>
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              handleAddArrayItem("why", "Key clinical differentiator statement.");
                            }}
                            className="h-7 text-xs flex items-center gap-1"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            <span>Add Advantage</span>
                          </Button>
                        </div>

                        <div className="space-y-2">
                          {(Array.isArray(activeContent?.why) ? activeContent.why : []).map(
                            (whyPt: string, idx: number) => (
                              <div key={idx} className="flex items-center gap-2 p-1.5 bg-muted/40 border rounded-lg">
                                <span className="text-xs font-mono font-bold text-muted-foreground w-6 text-right">
                                  {idx + 1}.
                                </span>
                                <Input
                                  value={whyPt}
                                  onChange={(e) => handleUpdateArrayItemField("why", idx, "", e.target.value)}
                                  className="h-8 text-xs flex-1"
                                  placeholder="Advantage text..."
                                />
                                <BilingualArrayControls
                                  index={idx}
                                  total={activeContent.why.length}
                                  onMoveUp={() => handleMoveArrayItem("why", idx, "up")}
                                  onMoveDown={() => handleMoveArrayItem("why", idx, "down")}
                                  onRemove={() => handleRemoveArrayItem("why", idx)}
                                />
                              </div>
                            )
                          )}
                        </div>
                      </div>
                    </div>
  );
}
