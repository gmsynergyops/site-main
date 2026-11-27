"use client";

import React from "react";
import { Plus, Hospital, Briefcase } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Select, SelectItem, SelectTrigger, SelectValue, SelectContent } from "@/components/ui/select";
import { BilingualArrayControls } from "@features/cms/components/admin/BilingualArrayControls";
import type { SectionEditorProps } from "@features/cms/types/cms-editor.types";

export function CareersVacanciesEditor(props: SectionEditorProps) {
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
                          <Briefcase className="w-4 h-4" />
                          Healthcare Job Vacancy Details
                        </span>
                        <div className="flex items-center gap-3">
                          <div className="flex items-center gap-1.5">
                            <Label className="text-[11px] font-medium">Featured</Label>
                            <Switch
                              checked={!!activeContent?.isFeatured}
                              onCheckedChange={(checked) => setField("isFeatured", checked)}
                            />
                          </div>
                          <div className="flex items-center gap-1.5">
                            <Label className="text-[11px] font-medium">Status</Label>
                            <Select
                              value={activeContent?.status || "active"}
                              onValueChange={(val) => setField("status", val)}
                            >
                              <SelectTrigger className="h-7 text-xs w-24">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="active">Active</SelectItem>
                                <SelectItem value="closed">Closed</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <Label className="text-[11px] font-medium">Job Title</Label>
                          <Input
                            value={activeContent?.title || ""}
                            onChange={(e) => setField("title", e.target.value)}
                            placeholder="Consultant Medical Oncologist"
                            className="h-8 text-xs font-semibold mt-1"
                          />
                        </div>
                        <div>
                          <Label className="text-[11px] font-medium">URL Slug (Shared)</Label>
                          <Input
                            value={activeContent?.slug || ""}
                            onChange={(e) => setField("slug", e.target.value)}
                            placeholder="consultant-medical-oncologist"
                            className="h-8 text-xs font-mono mt-1"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        <div>
                          <Label className="text-[11px] font-medium">Department</Label>
                          <Input
                            value={activeContent?.department || ""}
                            onChange={(e) => setField("department", e.target.value)}
                            placeholder="Medical Oncology"
                            className="h-8 text-xs mt-1"
                          />
                        </div>
                        <div>
                          <Label className="text-[11px] font-medium">Location</Label>
                          <Input
                            value={activeContent?.location || ""}
                            onChange={(e) => setField("location", e.target.value)}
                            placeholder="Gorakhpur (Main Hospital)"
                            className="h-8 text-xs mt-1"
                          />
                        </div>
                        <div>
                          <Label className="text-[11px] font-medium">Employment Type</Label>
                          <Input
                            value={activeContent?.type || "Full-time"}
                            onChange={(e) => setField("type", e.target.value)}
                            placeholder="Full-time"
                            className="h-8 text-xs mt-1"
                          />
                        </div>
                        <div>
                          <Label className="text-[11px] font-medium">Experience Required</Label>
                          <Input
                            value={activeContent?.experience || ""}
                            onChange={(e) => setField("experience", e.target.value)}
                            placeholder="2+ Years Post MD/DNB"
                            className="h-8 text-xs mt-1"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <Label className="text-[11px] font-medium">Openings Count</Label>
                          <Input
                            type="number"
                            value={activeContent?.openings || 1}
                            onChange={(e) => setField("openings", Number(e.target.value))}
                            className="h-8 text-xs mt-1"
                          />
                        </div>
                        <div>
                          <Label className="text-[11px] font-medium">Salary / Compensation</Label>
                          <Input
                            value={activeContent?.salary || ""}
                            onChange={(e) => setField("salary", e.target.value)}
                            placeholder="Best in Industry / Negotiable"
                            className="h-8 text-xs mt-1"
                          />
                        </div>
                      </div>

                      <div>
                        <Label className="text-[11px] font-medium">Job Overview &amp; Role Summary</Label>
                        <Textarea
                          rows={3}
                          value={activeContent?.overview || ""}
                          onChange={(e) => setField("overview", e.target.value)}
                          placeholder="Comprehensive description of the vacancy role..."
                          className="text-xs mt-1"
                        />
                      </div>

                      {/* Responsibilities Array */}
                      <div className="space-y-3 pt-2 border-t">
                        <div className="flex items-center justify-between">
                          <Label className="text-xs font-bold">
                            Key Responsibilities ({activeContent?.responsibilities?.length || 0})
                          </Label>
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              handleAddArrayItem("responsibilities", "New key job responsibility statement.");
                            }}
                            className="h-7 text-xs flex items-center gap-1"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            <span>Add Responsibility</span>
                          </Button>
                        </div>

                        <div className="space-y-2">
                          {(Array.isArray(activeContent?.responsibilities) ? activeContent.responsibilities : []).map(
                            (resp: string, idx: number) => (
                              <div key={idx} className="flex items-center gap-2 p-2 bg-card border rounded-lg">
                                <span className="text-xs font-mono font-bold text-muted-foreground w-6 text-right">
                                  {idx + 1}.
                                </span>
                                <Input
                                  value={resp}
                                  onChange={(e) => handleUpdateArrayItemField("responsibilities", idx, "", e.target.value)}
                                  className="h-8 text-xs flex-1"
                                  placeholder="Responsibility description..."
                                />
                                <BilingualArrayControls
                                  index={idx}
                                  total={activeContent.responsibilities.length}
                                  onMoveUp={() => handleMoveArrayItem("responsibilities", idx, "up")}
                                  onMoveDown={() => handleMoveArrayItem("responsibilities", idx, "down")}
                                  onRemove={() => handleRemoveArrayItem("responsibilities", idx)}
                                />
                              </div>
                            )
                          )}
                        </div>
                      </div>

                      {/* Qualifications Array */}
                      <div className="space-y-3 pt-2 border-t">
                        <div className="flex items-center justify-between">
                          <Label className="text-xs font-bold">
                            Qualifications &amp; Requirements ({activeContent?.qualifications?.length || 0})
                          </Label>
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              handleAddArrayItem("qualifications", "Required degree or clinical certification.");
                            }}
                            className="h-7 text-xs flex items-center gap-1"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            <span>Add Qualification</span>
                          </Button>
                        </div>

                        <div className="space-y-2">
                          {(Array.isArray(activeContent?.qualifications) ? activeContent.qualifications : []).map(
                            (qual: string, idx: number) => (
                              <div key={idx} className="flex items-center gap-2 p-2 bg-card border rounded-lg">
                                <span className="text-xs font-mono font-bold text-muted-foreground w-6 text-right">
                                  {idx + 1}.
                                </span>
                                <Input
                                  value={qual}
                                  onChange={(e) => handleUpdateArrayItemField("qualifications", idx, "", e.target.value)}
                                  className="h-8 text-xs flex-1"
                                  placeholder="Required qualification..."
                                />
                                <BilingualArrayControls
                                  index={idx}
                                  total={activeContent.qualifications.length}
                                  onMoveUp={() => handleMoveArrayItem("qualifications", idx, "up")}
                                  onMoveDown={() => handleMoveArrayItem("qualifications", idx, "down")}
                                  onRemove={() => handleRemoveArrayItem("qualifications", idx)}
                                />
                              </div>
                            )
                          )}
                        </div>
                      </div>

                      {/* Benefits Array */}
                      <div className="space-y-3 pt-2 border-t">
                        <div className="flex items-center justify-between">
                          <Label className="text-xs font-bold">
                            Perks &amp; Benefits ({activeContent?.benefits?.length || 0})
                          </Label>
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              handleAddArrayItem("benefits", "Comprehensive health coverage and clinical incentives.");
                            }}
                            className="h-7 text-xs flex items-center gap-1"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            <span>Add Benefit</span>
                          </Button>
                        </div>

                        <div className="space-y-2">
                          {(Array.isArray(activeContent?.benefits) ? activeContent.benefits : []).map(
                            (ben: string, idx: number) => (
                              <div key={idx} className="flex items-center gap-2 p-2 bg-card border rounded-lg">
                                <span className="text-xs font-mono font-bold text-muted-foreground w-6 text-right">
                                  {idx + 1}.
                                </span>
                                <Input
                                  value={ben}
                                  onChange={(e) => handleUpdateArrayItemField("benefits", idx, "", e.target.value)}
                                  className="h-8 text-xs flex-1"
                                  placeholder="Benefit perk..."
                                />
                                <BilingualArrayControls
                                  index={idx}
                                  total={activeContent.benefits.length}
                                  onMoveUp={() => handleMoveArrayItem("benefits", idx, "up")}
                                  onMoveDown={() => handleMoveArrayItem("benefits", idx, "down")}
                                  onRemove={() => handleRemoveArrayItem("benefits", idx)}
                                />
                              </div>
                            )
                          )}
                        </div>
                      </div>
                    </div>
  );
}
