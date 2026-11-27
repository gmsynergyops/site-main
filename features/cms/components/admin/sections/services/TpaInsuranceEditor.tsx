"use client";

import React from "react";
import { Plus, Hospital, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import ImageKitUploader from "@features/media/components/admin/ImageKitUploader";
import { BilingualArrayControls } from "@features/cms/components/admin/BilingualArrayControls";
import type { SectionEditorProps } from "@features/cms/types/cms-editor.types";

export function TpaInsuranceEditor(props: SectionEditorProps) {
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
                        <ShieldCheck className="w-4 h-4" />
                        TPA &amp; Cashless Hospitalization Section: {drawerForm.sectionKey}
                      </span>

                      {/* Partners Section: Companies Array */}
                      {sectionKey === "partnersSection" && (
                        <div className="space-y-4">
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                              <Label className="text-xs font-medium">Section Title</Label>
                              <Input
                                value={activeContent?.title || ""}
                                onChange={(e) => setField("title", e.target.value)}
                                placeholder="Empanelled TPA & Insurance Partners"
                                className="h-8 text-xs font-semibold mt-1"
                              />
                            </div>
                            <div>
                              <Label className="text-xs font-medium">Subtitle</Label>
                              <Input
                                value={activeContent?.subtitle || ""}
                                onChange={(e) => setField("subtitle", e.target.value)}
                                placeholder="Seamless cashless treatment with major insurers"
                                className="h-8 text-xs mt-1"
                              />
                            </div>
                          </div>

                          <div className="space-y-3 pt-2 border-t">
                            <div className="flex items-center justify-between">
                              <Label className="text-xs font-bold">
                                Empanelled Companies ({activeContent?.companies?.length || 0})
                              </Label>
                              <Button
                                type="button"
                                size="sm"
                                variant="outline"
                                onClick={() => {
                                  handleAddArrayItem("companies", {
                                    name: "New Insurance Company",
                                    logo: "/insurance-companies/placeholder.png",
                                    type: "Insurance Company",
                                  });
                                }}
                                className="h-7 text-xs flex items-center gap-1"
                              >
                                <Plus className="w-3.5 h-3.5" />
                                <span>Add Company</span>
                              </Button>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                              {(Array.isArray(activeContent?.companies) ? activeContent.companies : []).map(
                                (comp: any, idx: number) => (
                                  <div key={idx} className="p-2.5 bg-card border rounded-lg space-y-2">
                                    <div className="flex items-center justify-between gap-2">
                                      <Input
                                        value={comp.name || ""}
                                        onChange={(e) => handleUpdateArrayItemField("companies", idx, "name", e.target.value)}
                                        placeholder="Company name..."
                                        className="h-8 text-xs font-bold flex-1"
                                      />
                                      <BilingualArrayControls
                                        index={idx}
                                        total={activeContent.companies.length}
                                        onMoveUp={() => handleMoveArrayItem("companies", idx, "up")}
                                        onMoveDown={() => handleMoveArrayItem("companies", idx, "down")}
                                        onRemove={() => handleRemoveArrayItem("companies", idx)}
                                      />
                                    </div>
                                    <div className="grid grid-cols-2 gap-2">
                                      <Input
                                        value={comp.type || "Insurance Company"}
                                        onChange={(e) => handleUpdateArrayItemField("companies", idx, "type", e.target.value)}
                                        placeholder="Type (e.g. TPA, PSU)"
                                        className="h-7 text-xs"
                                      />
                                      <div className="mt-1">
                                        <ImageKitUploader
                                          value={comp.logo}
                                          onChange={(val: any) =>
                                            handleUpdateArrayItemField(
                                              "companies",
                                              idx,
                                              "logo",
                                              typeof val === "string" ? val : val?.url || ""
                                            )
                                          }
                                          compact={true}
                                          folder="/hospital-cms/insurance"
                                        />
                                      </div>
                                    </div>
                                  </div>
                                )
                              )}
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Steps Section: Step-by-Step Items Array */}
                      {sectionKey === "steps" && (
                        <div className="space-y-4">
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                              <Label className="text-xs font-medium">Steps Heading</Label>
                              <Input
                                value={activeContent?.title || ""}
                                onChange={(e) => setField("title", e.target.value)}
                                placeholder="How to Avail Cashless Treatment"
                                className="h-8 text-xs font-semibold mt-1"
                              />
                            </div>
                            <div>
                              <Label className="text-xs font-medium">Steps Subtitle</Label>
                              <Input
                                value={activeContent?.subtitle || ""}
                                onChange={(e) => setField("subtitle", e.target.value)}
                                placeholder="Simple step-by-step claims process"
                                className="h-8 text-xs mt-1"
                              />
                            </div>
                          </div>

                          <div className="space-y-3 pt-2 border-t">
                            <div className="flex items-center justify-between">
                              <Label className="text-xs font-bold">
                                Claim Process Steps ({activeContent?.items?.length || 0})
                              </Label>
                              <Button
                                type="button"
                                size="sm"
                                variant="outline"
                                onClick={() => {
                                  handleAddArrayItem("items", {
                                    title: "New Claim Step",
                                    description: "Instruction for the patient or attendant.",
                                  });
                                }}
                                className="h-7 text-xs flex items-center gap-1"
                              >
                                <Plus className="w-3.5 h-3.5" />
                                <span>Add Step</span>
                              </Button>
                            </div>

                            <div className="space-y-2">
                              {(Array.isArray(activeContent?.items) ? activeContent.items : []).map(
                                (step: any, idx: number) => (
                                  <div key={idx} className="p-2.5 bg-card border rounded-lg space-y-2">
                                    <div className="flex items-center justify-between gap-2">
                                      <span className="text-xs font-mono font-bold text-muted-foreground w-6 text-center">
                                        #{idx + 1}
                                      </span>
                                      <Input
                                        value={step.title || ""}
                                        onChange={(e) => handleUpdateArrayItemField("items", idx, "title", e.target.value)}
                                        placeholder="Step title (e.g. Visit Insurance Helpdesk)..."
                                        className="h-8 text-xs font-semibold flex-1"
                                      />
                                      <BilingualArrayControls
                                        index={idx}
                                        total={activeContent.items.length}
                                        onMoveUp={() => handleMoveArrayItem("items", idx, "up")}
                                        onMoveDown={() => handleMoveArrayItem("items", idx, "down")}
                                        onRemove={() => handleRemoveArrayItem("items", idx)}
                                      />
                                    </div>
                                    <Textarea
                                      rows={2}
                                      value={step.description || ""}
                                      onChange={(e) => handleUpdateArrayItemField("items", idx, "description", e.target.value)}
                                      placeholder="Step instructions..."
                                      className="text-xs"
                                    />
                                  </div>
                                )
                              )}
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
  );
}
