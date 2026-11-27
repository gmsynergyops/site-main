"use client";

import React from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Sparkles, Layers, Phone, HelpCircle, RotateCcw } from "lucide-react";
import {
  EmptyRepeater,
  EditorSection,
  LabeledInput,
  LabeledTextarea,
  LocaleSwitch,
  RepeaterCard,
  moveRepeaterItem,
  duplicateRepeaterItem,
  useLocaleBinding,
  BilingualParityBadge,
  type ContentEditorProps,
} from "./content-editor-shared";
import { prefillPageContent } from "../../data/cms-json/prefill";

export interface AdministrativeContentEditorProps extends ContentEditorProps {
  activeTab: string;
  /** Slug of the department being edited (used for prefill + routing hints). */
  deptSlug?: string;
}

/**
 * Dedicated form structure for the Department-managed Administrative
 * Services pages:
 *   - admission-and-discharge -> admissionDischarge section (features + support block)
 *   - medical-records         -> medicalRecords section (secure + services + desk)
 */
export function AdministrativeServiceEditor({
  activeTab,
  contentEn,
  contentHi,
  onPatch,
  deptSlug,
}: AdministrativeContentEditorProps) {
  const { locale, setLocale, current, patchPath, patchArray, harmonize } = useLocaleBinding({
    contentEn,
    contentHi,
    onPatch,
  });

  const isMedicalRecords =
    current && (current.secure !== undefined || current.desk !== undefined);

  const prefill = () => {
    const seeded = prefillPageContent("administrative", deptSlug || current?.slug || "");
    if (!seeded?.en) return;
    onPatch("en", { ...seeded.en, slug: deptSlug, id: seeded.en.id || seeded.en.slug });
    onPatch("hi", { ...(seeded.hi || seeded.en), slug: deptSlug, id: seeded.en.id || seeded.en.slug });
  };

  const headerBar = (
    <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-border/70">
      <LocaleSwitch locale={locale} onChange={setLocale} />
      <div className="flex items-center gap-2">
        <BilingualParityBadge
          contentEn={contentEn}
          contentHi={contentHi}
          onHarmonize={harmonize}
        />
        {!current?.title && (
          <Button size="sm" variant="outline" onClick={prefill} className="h-7 text-xs gap-1.5">
            <RotateCcw className="size-3" /> Prefill
          </Button>
        )}
      </div>
    </div>
  );

  /* ---------------------------------------------------------
     TAB 1: Page Identity & Hero Banner
     --------------------------------------------------------- */
  if (activeTab === "admin-hero") {
    return (
      <div className="space-y-6">
        {headerBar}

        <div className="p-3.5 bg-blue-50/70 border border-blue-200/80 rounded-xl text-xs text-blue-900 flex items-start gap-2.5">
          <Sparkles className="size-4 text-blue-600 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <span className="font-semibold block">Administrative Service Page</span>
            <span className="text-blue-800/90 leading-relaxed block">
              Manages the title, hero banner and page details published at /services/{current?.slug || "slug"}.
              {isMedicalRecords ? " Page type: Medical Records." : " Page type: Admission & Discharge."}
            </span>
          </div>
        </div>

        <EditorSection
          title="Page Identity"
          hint="Sirf Page Title hi render hota hai (PageLayout header) — page pe koi hero banner image nahi hoti."
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <LabeledInput
              label="Page Title *"
              placeholder={isMedicalRecords ? "e.g. Medical Records Department" : "e.g. Admission & Discharge"}
              value={current?.title}
              onChange={(v) => patchPath("title", v)}
              isHindi={locale === "hi"}
            />
            <div className="space-y-1">
              <Label className="text-[11px] font-medium">Page Slug (URL identifier)</Label>
              <div className="h-8 px-2.5 flex items-center rounded-md border border-input bg-muted/40 font-mono text-xs text-muted-foreground">
                {deptSlug || current?.slug || "—"}
              </div>
            </div>
          </div>
          <div className="mt-3 p-2.5 rounded-lg bg-muted/40 border border-border text-[10px] text-muted-foreground">
            Rendered structure: PageLayout title → cards grid (icon + title + description) → support/CTA banner.
            &quot;Icon&quot; field mein emoji/text likhe (jaise 📋) — ye seedha text ke roop mein render hota hai.
          </div>
        </EditorSection>
      </div>
    );
  }

  /* ---------------------------------------------------------
     TAB 2: Highlights / Services items
     --------------------------------------------------------- */
  if (activeTab === "admin-features") {
    if (isMedicalRecords) {
      const services = current?.services || [];
      return (
        <div className="space-y-6">
          {headerBar}

          <EditorSection title="Secure Records Assurance" hint="Intro box above the service cards.">
            <div className="space-y-3">
              <LabeledInput
                label="Section Title *"
                value={current?.secure?.title}
                onChange={(v) => patchPath("secure.title", v)}
                isHindi={locale === "hi"}
              />
              <LabeledTextarea
                label="Section Description"
                value={current?.secure?.description}
                onChange={(v) => patchPath("secure.description", v)}
                isHindi={locale === "hi"}
              />
            </div>
          </EditorSection>

          <ServiceItemsRepeater
            label="Record Services"
            items={services}
            onPatchArray={patchArray}
            path="services"
            current={current}
            isHindi={locale === "hi"}
          />
        </div>
      );
    }

    const features: any[] = current?.features || [];
    return (
      <div className="space-y-6">
        {headerBar}

        <div className="flex items-center justify-between pb-2 border-b border-border">
          <div>
            <h3 className="text-sm font-semibold text-foreground">Featured Highlights ({features.length})</h3>
            <p className="text-xs text-muted-foreground mt-0.5">
              Icon cards shown under the page header — each has a title, description and an icon (emoji/text, jaise 📑).
            </p>
          </div>
          <Button
            size="sm"
            className="h-8 gap-1.5 text-xs font-semibold"
            onClick={() =>
              patchArray("features", [
                ...features,
                { id: `f-${Date.now().toString().slice(-4)}`, title: "", description: "", icon: "" },
              ])
            }
          >
            <Layers className="size-3.5" /> Add Feature
          </Button>
        </div>

        {features.length === 0 ? (
          <EmptyRepeater
            label="No highlights configured yet."
            onAdd={() =>
              patchArray("features", [
                { id: `f-${Date.now().toString().slice(-4)}`, title: "", description: "", icon: "" },
              ])
            }
          />
        ) : (
          <div className="space-y-4">
            {features.map((f: any, idx: number) => (
              <RepeaterCard
                key={idx}
                index={idx}
                title={f?.title || `Feature #${idx + 1}`}
                badge={f?.icon}
                disableUp={idx === 0}
                disableDown={idx === features.length - 1}
                onMoveUp={() => patchArray("features", moveRepeaterItem(features, idx, "up"))}
                onMoveDown={() => patchArray("features", moveRepeaterItem(features, idx, "down"))}
                onDuplicate={() => patchArray("features", duplicateRepeaterItem(features, idx))}
                onRemove={() => patchArray("features", features.filter((_, i) => i !== idx))}
              >
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <LabeledInput label="Icon (emoji/text)" value={f?.icon} onChange={(v) => patchPath(`features.${idx}.icon`, v)} />
                  <LabeledInput
                    label="Title *"
                    value={f?.title}
                    onChange={(v) => patchPath(`features.${idx}.title`, v)}
                    isHindi={locale === "hi"}
                  />
                  <LabeledInput label="ID" monospace value={f?.id} onChange={(v) => patchPath(`features.${idx}.id`, v)} />
                </div>
                <LabeledTextarea
                  label="Description"
                  rows={2}
                  value={f?.description}
                  onChange={(v) => patchPath(`features.${idx}.description`, v)}
                  isHindi={locale === "hi"}
                />
              </RepeaterCard>
            ))}
          </div>
        )}
      </div>
    );
  }

  /* ---------------------------------------------------------
     TAB 3: Support Desk / CTA block
     --------------------------------------------------------- */
  if (activeTab === "admin-cta") {
    return (
      <div className="space-y-6">
        {headerBar}

        <div className="p-3.5 bg-blue-50/70 border border-blue-200/80 rounded-xl text-xs text-blue-900 flex items-start gap-2.5">
          <Phone className="size-4 text-blue-600 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <span className="font-semibold block">Support Desk / Call to Action</span>
            <span className="text-blue-800/90 leading-relaxed block">
              Bottom helpdesk strip with contact buttons rendered on the page.
            </span>
          </div>
        </div>

        {isMedicalRecords ? (
          <EditorSection title="Records Desk" hint="How patients can request or access medical records.">
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <LabeledInput
                  label="Desk Title *"
                  value={current?.desk?.title}
                  onChange={(v) => patchPath("desk.title", v)}
                  isHindi={locale === "hi"}
                />
                <LabeledInput
                  label="Directions Button Label"
                  value={current?.desk?.directionsButton}
                  onChange={(v) => patchPath("desk.directionsButton", v)}
                  isHindi={locale === "hi"}
                />
              </div>
              <LabeledTextarea
                label="Desk Description"
                value={current?.desk?.description}
                onChange={(v) => patchPath("desk.description", v)}
                isHindi={locale === "hi"}
              />
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label className="text-[11px] font-medium">Requirements (cards: title + description)</Label>
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-7 text-[11px] gap-1"
                    onClick={() =>
                      patchPath("desk.requirements", [
                        ...(current?.desk?.requirements || []),
                        { id: `r-${Date.now().toString().slice(-4)}`, title: "", desc: "" },
                      ])
                    }
                  >
                    <Layers className="size-3" /> Add
                  </Button>
                </div>
                {(current?.desk?.requirements || []).length === 0 ? (
                  <EmptyRepeater
                    label="No requirement cards yet."
                    onAdd={() =>
                      patchPath("desk.requirements", [
                        { id: `r-1`, title: "", desc: "" },
                      ])
                    }
                  />
                ) : (
                  <div className="space-y-3">
                    {(current?.desk?.requirements || []).map((req: any, idx: number) => (
                      <RepeaterCard
                        key={idx}
                        index={idx}
                        title={req?.title || `Requirement #${idx + 1}`}
                        disableUp={idx === 0}
                        disableDown={idx === (current?.desk?.requirements || []).length - 1}
                        onMoveUp={() =>
                          patchPath("desk.requirements", moveRepeaterItem(current?.desk?.requirements || [], idx, "up"))
                        }
                        onMoveDown={() =>
                          patchPath("desk.requirements", moveRepeaterItem(current?.desk?.requirements || [], idx, "down"))
                        }
                        onDuplicate={() =>
                          patchPath("desk.requirements", duplicateRepeaterItem(current?.desk?.requirements || [], idx))
                        }
                        onRemove={() =>
                          patchPath(
                            "desk.requirements",
                            (current?.desk?.requirements || []).filter((_: any, i: number) => i !== idx)
                          )
                        }
                      >
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <LabeledInput
                            label="Title *"
                            value={req?.title}
                            onChange={(v) => patchPath(`desk.requirements.${idx}.title`, v)}
                            isHindi={locale === "hi"}
                          />
                          <LabeledInput
                            label="Description"
                            value={req?.desc}
                            onChange={(v) => patchPath(`desk.requirements.${idx}.desc`, v)}
                            isHindi={locale === "hi"}
                          />
                        </div>
                      </RepeaterCard>
                    ))}
                  </div>
                )}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <LabeledInput
                  label="Call Button Label"
                  value={current?.desk?.callButton}
                  onChange={(v) => patchPath("desk.callButton", v)}
                  isHindi={locale === "hi"}
                />
                <div className="flex items-end text-[10px] text-muted-foreground pb-1.5">
                  <Badge variant="outline" className="text-[10px] gap-1">
                    <HelpCircle className="size-3" /> Call button dials the hospital helpline
                  </Badge>
                </div>
              </div>
            </div>
          </EditorSection>
        ) : (
          <EditorSection title="Support Block" hint="Closing guidance banner with CTA button.">
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <LabeledInput
                  label="Support Title *"
                  value={current?.support?.title}
                  onChange={(v) => patchPath("support.title", v)}
                  isHindi={locale === "hi"}
                />
                <LabeledInput
                  label="CTA Button Label"
                  value={current?.support?.button}
                  onChange={(v) => patchPath("support.button", v)}
                  isHindi={locale === "hi"}
                />
              </div>
              <LabeledTextarea
                label="Description"
                value={current?.support?.description}
                onChange={(v) => patchPath("support.description", v)}
                isHindi={locale === "hi"}
              />
              <div className="p-2.5 rounded-lg bg-muted/40 border border-border text-[10px] text-muted-foreground">
                CTA button hospital admission desk number pe dial karta hai (Contact module). Is page se phone number edit nahi hota.
              </div>
            </div>
          </EditorSection>
        )}
      </div>
    );
  }

  return null;
}

/** Repeater used for medicalRecords.services items. */
function ServiceItemsRepeater({
  label,
  items,
  onPatchArray,
  path,
  current,
  isHindi,
}: {
  label: string;
  items: any[];
  onPatchArray: (path: string, next: any[]) => void;
  path: string;
  current: any;
  isHindi?: boolean;
}) {
  const hasContent = (current?.services || []).some((s: any) => s?.title);
  return (
    <EditorSection
      title={`${label} (${items.length})`}
      hint="Services available in the Medical Records Department."
      action={
        <Button
          size="sm"
          className="h-8 gap-1.5 text-xs font-semibold"
          onClick={() => onPatchArray(path, [...items, { id: `s-${Date.now().toString().slice(-4)}`, title: "", description: "", icon: "" }])}
        >
          <Layers className="size-3.5" /> Add Service
        </Button>
      }
    >
      {items.length === 0 && !hasContent ? (
        <EmptyRepeater
          label="No services added yet."
          onAdd={() => onPatchArray(path, [{ id: `s-1`, title: "", description: "", icon: "" }])}
        />
      ) : (
        <div className="space-y-4">
          {items.map((s: any, idx: number) => (
            <RepeaterCard
              key={idx}
              index={idx}
              title={s?.title || `Service #${idx + 1}`}
              badge={s?.icon}
              disableUp={idx === 0}
              disableDown={idx === items.length - 1}
              onMoveUp={() => onPatchArray(path, moveRepeaterItem(items, idx, "up"))}
              onMoveDown={() => onPatchArray(path, moveRepeaterItem(items, idx, "down"))}
              onDuplicate={() => onPatchArray(path, duplicateRepeaterItem(items, idx))}
              onRemove={() => onPatchArray(path, items.filter((_, i) => i !== idx))}
            >
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <LabeledInput label="Icon (emoji/text)" value={s?.icon} onChange={(v) => onPatchArray(path, setValue(items, idx, "icon", v))} />
                <LabeledInput
                  label="Title *"
                  value={s?.title}
                  onChange={(v) => onPatchArray(path, setValue(items, idx, "title", v))}
                  isHindi={isHindi}
                />
                <LabeledInput label="ID" monospace value={s?.id} onChange={(v) => onPatchArray(path, setValue(items, idx, "id", v))} />
              </div>
              <LabeledTextarea
                label="Description"
                rows={2}
                value={s?.description}
                onChange={(v) => onPatchArray(path, setValue(items, idx, "description", v))}
                isHindi={isHindi}
              />
            </RepeaterCard>
          ))}
        </div>
      )}
    </EditorSection>
  );
}

function setValue(items: any[], idx: number, key: string, value: any): any[] {
  const next = [...items];
  next[idx] = { ...next[idx], [key]: value };
  return next;
}
