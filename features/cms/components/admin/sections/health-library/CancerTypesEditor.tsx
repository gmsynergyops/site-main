"use client";

import React from "react";
import { Plus, BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import ImageKitUploader from "@features/media/components/admin/ImageKitUploader";
import { BilingualArrayControls } from "@features/cms/components/admin/BilingualArrayControls";
import type { SectionEditorProps } from "@features/cms/types/cms-editor.types";

export function CancerTypesEditor(props: SectionEditorProps) {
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
                        Cancer Type Clinical Encyclopedia: {activeContent?.typeName || "Cancer Details"}
                      </span>

                      {/* Top identity */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <Label className="text-xs font-medium">Cancer Type Name</Label>
                          <Input
                            value={activeContent?.typeName || ""}
                            onChange={(e) => setField("typeName", e.target.value)}
                            placeholder="e.g. Adrenal Cancer"
                            className="h-8 text-xs font-bold mt-1"
                          />
                        </div>
                        <div>
                          <Label className="text-xs font-medium">URL Slug (Shared)</Label>
                          <Input
                            value={activeContent?.slug || ""}
                            onChange={(e) => setField("slug", e.target.value)}
                            placeholder="adrenal-cancer"
                            className="h-8 text-xs font-mono mt-1"
                          />
                        </div>
                      </div>

                      {/* Hero Section */}
                      <div className="p-3 bg-card border rounded-lg space-y-3">
                        <Label className="text-xs font-bold text-foreground">Hero Section</Label>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div>
                            <Label className="text-[11px] font-medium">Hero Title</Label>
                            <Input
                              value={activeContent?.heroSection?.title || ""}
                              onChange={(e) => setNested("heroSection", "title", e.target.value)}
                              placeholder="Understanding Adrenal Cancer"
                              className="h-8 text-xs mt-1"
                            />
                          </div>
                          <div>
                            <Label className="text-[11px] font-medium">Hero Banner Image (Shared)</Label>
                            <div className="mt-1">
                              <ImageKitUploader
                                value={activeContent?.heroSection?.Image}
                                onChange={(val: any) =>
                                  setNested("heroSection", "Image", typeof val === "string" ? val : val?.url || "")
                                }
                                compact={true}
                                folder="/hospital-cms/cancer-types"
                              />
                            </div>
                          </div>
                        </div>
                        <div>
                          <Label className="text-[11px] font-medium">Hero Description</Label>
                          <Textarea
                            rows={2}
                            value={activeContent?.heroSection?.description || ""}
                            onChange={(e) => setNested("heroSection", "description", e.target.value)}
                            placeholder="Overview description..."
                            className="text-xs mt-1"
                          />
                        </div>
                      </div>

                      {/* Overview Section */}
                      <div className="p-3 bg-card border rounded-lg space-y-3">
                        <Label className="text-xs font-bold text-foreground">Overview Section</Label>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div>
                            <Label className="text-[11px] font-medium">Heading (h2)</Label>
                            <Input
                              value={activeContent?.overviewSection?.h2 || ""}
                              onChange={(e) => setNested("overviewSection", "h2", e.target.value)}
                              placeholder="What is Adrenal Cancer?"
                              className="h-8 text-xs mt-1"
                            />
                          </div>
                          <div>
                            <Label className="text-[11px] font-medium">Overview Image (Shared)</Label>
                            <div className="mt-1">
                              <ImageKitUploader
                                value={activeContent?.overviewSection?.Image}
                                onChange={(val: any) =>
                                  setNested("overviewSection", "Image", typeof val === "string" ? val : val?.url || "")
                                }
                                compact={true}
                                folder="/hospital-cms/cancer-types"
                              />
                            </div>
                          </div>
                        </div>
                        <div>
                          <Label className="text-[11px] font-medium">Clinical Paragraphs (Split by blank line)</Label>
                          <Textarea
                            rows={4}
                            value={
                              Array.isArray(activeContent?.overviewSection?.paragraphs)
                                ? activeContent.overviewSection.paragraphs.join("\n\n")
                                : ""
                            }
                            onChange={(e) => {
                              const arr = e.target.value.split("\n\n").map((p) => p.trim()).filter(Boolean);
                              setNested("overviewSection", "paragraphs", arr);
                            }}
                            placeholder="Detailed paragraphs explaining the cancer..."
                            className="text-xs mt-1 leading-relaxed"
                          />
                        </div>
                      </div>

                      {/* Symptoms Section Array */}
                      <div className="p-3 bg-card border rounded-lg space-y-3">
                        <div className="flex items-center justify-between">
                          <Label className="text-xs font-bold text-foreground">
                            Symptoms &amp; Clinical Indicators ({activeContent?.symptomsSection?.symptoms?.length || 0})
                          </Label>
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              handleAddArrayItem("symptomsSection.symptoms", {
                                title: "New Clinical Symptom",
                                description: "Description of presentation or sign.",
                              });
                            }}
                            className="h-7 text-xs flex items-center gap-1"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            <span>Add Symptom</span>
                          </Button>
                        </div>
                        <div>
                          <Input
                            placeholder="Section Title (e.g. Symptoms of Adrenal Cancer)"
                            value={activeContent?.symptomsSection?.h2 || ""}
                            onChange={(e) => setNested("symptomsSection", "h2", e.target.value)}
                            className="h-7 text-xs w-64 mb-2 font-medium"
                          />
                        </div>

                        <div className="space-y-2">
                          {(Array.isArray(activeContent?.symptomsSection?.symptoms)
                            ? activeContent.symptomsSection.symptoms
                            : []
                          ).map((sym: any, idx: number) => (
                            <div key={idx} className="p-2.5 bg-muted/40 border rounded-lg space-y-2">
                              <div className="flex items-center justify-between gap-2">
                                <Input
                                  value={sym.title || ""}
                                  onChange={(e) =>
                                    handleUpdateArrayItemField("symptomsSection.symptoms", idx, "title", e.target.value)
                                  }
                                  placeholder="Symptom name..."
                                  className="h-8 text-xs font-semibold flex-1"
                                />
                                <BilingualArrayControls
                                  index={idx}
                                  total={activeContent.symptomsSection.symptoms.length}
                                  onMoveUp={() => handleMoveArrayItem("symptomsSection.symptoms", idx, "up")}
                                  onMoveDown={() => handleMoveArrayItem("symptomsSection.symptoms", idx, "down")}
                                  onRemove={() => handleRemoveArrayItem("symptomsSection.symptoms", idx)}
                                />
                              </div>
                              <Textarea
                                rows={2}
                                value={sym.description || ""}
                                onChange={(e) =>
                                  handleUpdateArrayItemField("symptomsSection.symptoms", idx, "description", e.target.value)
                                }
                                placeholder="Symptom clinical details..."
                                className="text-xs"
                              />
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Diagnosis Section Array */}
                      <div className="p-3 bg-card border rounded-lg space-y-3">
                        <div className="flex items-center justify-between">
                          <Label className="text-xs font-bold text-foreground">
                            Diagnostic Tests &amp; Staging ({activeContent?.diagnosisSection?.diagnosis?.length || 0})
                          </Label>
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              const nextIdx = String((activeContent?.diagnosisSection?.diagnosis?.length || 0) + 1);
                              handleAddArrayItem("diagnosisSection.diagnosis", {
                                index: nextIdx,
                                h3: "New Diagnostic Test",
                                paragraph: "Clinical description of procedure or test.",
                              });
                            }}
                            className="h-7 text-xs flex items-center gap-1"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            <span>Add Diagnostic Test</span>
                          </Button>
                        </div>
                        <div>
                          <Input
                            placeholder="Section Title (e.g. Diagnosis and Tests)"
                            value={activeContent?.diagnosisSection?.h2 || ""}
                            onChange={(e) => setNested("diagnosisSection", "h2", e.target.value)}
                            className="h-7 text-xs w-64 mb-2 font-medium"
                          />
                        </div>

                        <div className="space-y-2">
                          {(Array.isArray(activeContent?.diagnosisSection?.diagnosis)
                            ? activeContent.diagnosisSection.diagnosis
                            : []
                          ).map((diag: any, idx: number) => (
                            <div key={idx} className="p-2.5 bg-muted/40 border rounded-lg space-y-2">
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-xs font-mono font-bold text-muted-foreground w-6 text-center">
                                  #{diag.index || idx + 1}
                                </span>
                                <Input
                                  value={diag.h3 || ""}
                                  onChange={(e) =>
                                    handleUpdateArrayItemField("diagnosisSection.diagnosis", idx, "h3", e.target.value)
                                  }
                                  placeholder="Test name (e.g. Blood & Urine Tests)..."
                                  className="h-8 text-xs font-semibold flex-1"
                                />
                                <BilingualArrayControls
                                  index={idx}
                                  total={activeContent.diagnosisSection.diagnosis.length}
                                  onMoveUp={() => handleMoveArrayItem("diagnosisSection.diagnosis", idx, "up")}
                                  onMoveDown={() => handleMoveArrayItem("diagnosisSection.diagnosis", idx, "down")}
                                  onRemove={() => handleRemoveArrayItem("diagnosisSection.diagnosis", idx)}
                                />
                              </div>
                              <Textarea
                                rows={2}
                                value={diag.paragraph || ""}
                                onChange={(e) =>
                                  handleUpdateArrayItemField("diagnosisSection.diagnosis", idx, "paragraph", e.target.value)
                                }
                                placeholder="Diagnostic test details..."
                                className="text-xs"
                              />
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Treatment Options Array */}
                      <div className="p-3 bg-card border rounded-lg space-y-3">
                        <div className="flex items-center justify-between">
                          <Label className="text-xs font-bold text-foreground">
                            Treatment Options ({activeContent?.treatementOptionsSection?.options?.length || 0})
                          </Label>
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              handleAddArrayItem("treatementOptionsSection.options", {
                                h3: { span: "1", copy: "New Therapy Option" },
                                p: "Clinical description of therapy or surgical procedure.",
                                Image: "",
                              });
                            }}
                            className="h-7 text-xs flex items-center gap-1"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            <span>Add Therapy Option</span>
                          </Button>
                        </div>

                        <div className="space-y-2">
                          {(Array.isArray(activeContent?.treatementOptionsSection?.options)
                            ? activeContent.treatementOptionsSection.options
                            : []
                          ).map((opt: any, idx: number) => (
                            <div key={idx} className="p-2.5 bg-muted/40 border rounded-lg space-y-2">
                              <div className="flex items-center justify-between gap-2">
                                <Input
                                  value={opt.h3?.copy || (typeof opt.h3 === "string" ? opt.h3 : "")}
                                  onChange={(e) => {
                                    const nextH3 = { span: String(idx + 1), copy: e.target.value };
                                    handleUpdateArrayItemField("treatementOptionsSection.options", idx, "h3", nextH3);
                                  }}
                                  placeholder="Treatment Name (e.g. Surgery, Chemotherapy)..."
                                  className="h-8 text-xs font-semibold flex-1"
                                />
                                <BilingualArrayControls
                                  index={idx}
                                  total={activeContent.treatementOptionsSection.options.length}
                                  onMoveUp={() => handleMoveArrayItem("treatementOptionsSection.options", idx, "up")}
                                  onMoveDown={() => handleMoveArrayItem("treatementOptionsSection.options", idx, "down")}
                                  onRemove={() => handleRemoveArrayItem("treatementOptionsSection.options", idx)}
                                />
                              </div>
                              <Textarea
                                rows={2}
                                value={opt.p || ""}
                                onChange={(e) =>
                                  handleUpdateArrayItemField("treatementOptionsSection.options", idx, "p", e.target.value)
                                }
                                placeholder="Treatment protocol description..."
                                className="text-xs"
                              />
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
  );
}
