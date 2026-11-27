"use client";

import React from "react";
import { Plus, Hospital } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { BilingualArrayControls } from "@features/cms/components/admin/BilingualArrayControls";
import type { SectionEditorProps } from "@features/cms/types/cms-editor.types";

export function CentersNetworkEditor(props: SectionEditorProps) {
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
    <div className="space-y-4 p-4 rounded-xl border border-border/70 bg-muted/20">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-primary flex items-center gap-1.5">
                          <Hospital className="w-4 h-4" />
                          Synergy Campuses &amp; Radiation Center ({activeContent?.centers?.length || 0})
                        </span>
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            const nextNum = String((activeContent?.centers?.length || 0) + 1).padStart(2, "0");
                            handleAddArrayItem("centers", {
                              id: `campus-${Date.now().toString().slice(-4)}`,
                              number: nextNum,
                              name: "New Hospital Center",
                              shortName: "New Campus",
                              tag: "OPD · Consultation",
                              address: "Gorakhpur, Uttar Pradesh",
                              description: "Modern facility offering advanced consultations and diagnostics.",
                              mapUrl: "",
                              accent: "blue",
                            });
                          }}
                          className="h-7 text-xs flex items-center gap-1"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Add Campus</span>
                        </Button>
                      </div>

                      <div className="space-y-4">
                        {(Array.isArray(activeContent?.centers) ? activeContent.centers : []).map((c: any, idx: number) => (
                          <div key={c.id || idx} className="p-3.5 bg-card border rounded-xl space-y-3 shadow-sm">
                            <div className="flex items-center justify-between gap-2 border-b pb-2">
                              <div className="flex items-center gap-2 flex-1">
                                <span className="text-xs font-mono font-bold bg-muted px-2 py-0.5 rounded text-foreground">
                                  #{c.number || idx + 1}
                                </span>
                                <span className="text-xs font-bold truncate max-w-xs">{c.name || "Untitled Campus"}</span>
                                {c.shortName && (
                                  <Badge variant="outline" className="text-[10px]">
                                    {c.shortName}
                                  </Badge>
                                )}
                              </div>
                              <BilingualArrayControls
                                index={idx}
                                total={activeContent.centers.length}
                                onMoveUp={() => handleMoveArrayItem("centers", idx, "up")}
                                onMoveDown={() => handleMoveArrayItem("centers", idx, "down")}
                                onRemove={() => handleRemoveArrayItem("centers", idx)}
                              />
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                              <div>
                                <Label className="text-[11px] font-medium">Campus Number (Shared)</Label>
                                <Input
                                  value={c.number || ""}
                                  onChange={(e) => handleUpdateArrayItemField("centers", idx, "number", e.target.value)}
                                  placeholder="01"
                                  className="h-8 text-xs font-mono mt-1"
                                />
                              </div>
                              <div>
                                <Label className="text-[11px] font-medium">Short Name</Label>
                                <Input
                                  value={c.shortName || ""}
                                  onChange={(e) => handleUpdateArrayItemField("centers", idx, "shortName", e.target.value)}
                                  placeholder="Main Hospital"
                                  className="h-8 text-xs mt-1"
                                />
                              </div>
                              <div>
                                <Label className="text-[11px] font-medium">Badge / Tag</Label>
                                <Input
                                  value={c.tag || ""}
                                  onChange={(e) => handleUpdateArrayItemField("centers", idx, "tag", e.target.value)}
                                  placeholder="OPD · IPD · Surgery"
                                  className="h-8 text-xs mt-1"
                                />
                              </div>
                            </div>

                            <div>
                              <Label className="text-[11px] font-medium">Full Campus Name</Label>
                              <Input
                                value={c.name || ""}
                                onChange={(e) => handleUpdateArrayItemField("centers", idx, "name", e.target.value)}
                                placeholder="Synergy Superspeciality Hospital..."
                                className="h-8 text-xs font-semibold mt-1"
                              />
                            </div>

                            <div>
                              <Label className="text-[11px] font-medium">Address</Label>
                              <Input
                                value={c.address || ""}
                                onChange={(e) => handleUpdateArrayItemField("centers", idx, "address", e.target.value)}
                                placeholder="Full street address..."
                                className="h-8 text-xs mt-1"
                              />
                            </div>

                            <div>
                              <Label className="text-[11px] font-medium">Description</Label>
                              <Textarea
                                rows={2}
                                value={c.description || ""}
                                onChange={(e) => handleUpdateArrayItemField("centers", idx, "description", e.target.value)}
                                placeholder="Campus capabilities and care..."
                                className="text-xs mt-1"
                              />
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                              <div className="sm:col-span-2">
                                <Label className="text-[11px] font-medium">Google Map Embed URL (Shared)</Label>
                                <Input
                                  value={c.mapUrl || ""}
                                  onChange={(e) => handleUpdateArrayItemField("centers", idx, "mapUrl", e.target.value)}
                                  placeholder="https://www.google.com/maps/embed?..."
                                  className="h-8 text-xs font-mono mt-1"
                                />
                              </div>
                              <div>
                                <Label className="text-[11px] font-medium">Accent Color (Shared)</Label>
                                <Input
                                  value={c.accent || "blue"}
                                  onChange={(e) => handleUpdateArrayItemField("centers", idx, "accent", e.target.value)}
                                  placeholder="blue, emerald, amber"
                                  className="h-8 text-xs font-mono mt-1"
                                />
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
  );
}
