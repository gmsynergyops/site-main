"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import { Sparkles, Layers, ShieldCheck } from "lucide-react";
import {
  EditorSection,
  EmptyRepeater,
  LabeledInput,
  LabeledTextarea,
  StudioHeaderBar,
  EditorLocaleProvider,
  RepeaterCard,
  moveRepeaterItem,
  duplicateRepeaterItem,
  useLocaleBinding,
  type ContentEditorProps,
} from "./content-editor-shared";
import ImageKitUploader from "@features/media/components/admin/ImageKitUploader";
import { prefillPageContent } from "../../data/cms-json/prefill";

export interface TpaInsuranceContentEditorProps extends ContentEditorProps {
  activeTab: string;
  deptSlug?: string;
}

/**
 * Dedicated form structure for the Department-managed Insurance & TPA page
 * (/patient-care/insurance): hero, overview, cashless steps, TPA desk,
 * Ayushman Bharat block and partner companies.
 */
export function TpaInsuranceEditor({
  activeTab,
  contentEn,
  contentHi,
  onPatch,
  deptSlug,
}: TpaInsuranceContentEditorProps) {
  const { locale, setLocale, current, patchPath, patchArray, harmonize } = useLocaleBinding({
    contentEn,
    contentHi,
    onPatch,
  });

  const prefill = () => {
    const seeded = prefillPageContent("tpa-insurance", deptSlug || "insurance");
    if (!seeded?.en) return;
    onPatch("en", seeded.en);
    onPatch("hi", seeded.hi || seeded.en);
  };

  const headerBar = (
    <StudioHeaderBar
      locale={locale}
      onLocaleChange={setLocale}
      contentEn={contentEn}
      contentHi={contentHi}
      onHarmonize={harmonize}
      showPrefill={!current || Object.keys(current).length === 0}
      onPrefill={prefill}
    />
  );

  const renderContent = () => {
    /* TAB: hero */
    if (activeTab === "t-hero") {
      return (
        <div className="space-y-6">
          {headerBar}

          <div className="p-3.5 bg-blue-50/70 border border-blue-200/80 rounded-xl text-xs text-blue-900 flex items-start gap-2.5">
            <Sparkles className="size-4 text-blue-600 shrink-0 mt-0.5" />
            <div className="space-y-1 flex-1">
              <span className="font-semibold block">Insurance &amp; TPA Page</span>
              <span className="text-blue-800/90 leading-relaxed block">
                Rendered directly from this department record at /patient-care/insurance.
              </span>
            </div>
          </div>

          <EditorSection title="Hero">
            <div className="space-y-3">
              <LabeledInput label="Heading *" value={current?.hero?.title} onChange={(v) => patchPath("hero.title", v)} />
              <LabeledTextarea label="Subtitle" value={current?.hero?.subtitle} onChange={(v) => patchPath("hero.subtitle", v)} />
            </div>
          </EditorSection>
        </div>
      );
    }

    /* TAB: overview */
    if (activeTab === "t-overview") {
      return (
        <div className="space-y-6">
          {headerBar}
          <EditorSection title="Overview" hint="Intro paragraphs for cashless hospitalization.">
            <div className="space-y-3">
              <LabeledInput label="Overview Title *" value={current?.overview?.title} onChange={(v) => patchPath("overview.title", v)} />
              <LabeledTextarea label="Paragraph 1" rows={3} value={current?.overview?.p1} onChange={(v) => patchPath("overview.p1", v)} />
              <LabeledTextarea label="Paragraph 2" rows={3} value={current?.overview?.p2} onChange={(v) => patchPath("overview.p2", v)} />
            </div>
          </EditorSection>
        </div>
      );
    }

    /* TAB: steps */
    if (activeTab === "t-steps") {
      const items: any[] = current?.steps?.items || [];
      return (
        <div className="space-y-6">
          {headerBar}
          <EditorSection title="Cashless Claim Steps">
            <div className="space-y-3">
              <LabeledInput label="Section Title *" value={current?.steps?.title} onChange={(v) => patchPath("steps.title", v)} />
              <LabeledTextarea label="Section Subtitle" value={current?.steps?.subtitle} onChange={(v) => patchPath("steps.subtitle", v)} />
            </div>
          </EditorSection>
          {!items.length ? (
            <EmptyRepeater label="No steps added yet." onAdd={() => patchArray("steps.items", [{ title: "", description: "" }])} />
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-foreground">Steps ({items.length})</span>
                <Button size="sm" className="h-8 gap-1.5 text-xs font-semibold" onClick={() => patchArray("steps.items", [...items, { title: "", description: "" }])}>
                  <Layers className="size-3.5" /> Add Step
                </Button>
              </div>
              {items.map((item: any, idx: number) => (
                <RepeaterCard
                  key={idx}
                  index={idx}
                  badge={`Step #${idx + 1}`}
                  title={item?.title || `Step #${idx + 1}`}
                  disableUp={idx === 0}
                  disableDown={idx === items.length - 1}
                  onMoveUp={() => patchArray("steps.items", moveRepeaterItem(items, idx, "up"))}
                  onMoveDown={() => patchArray("steps.items", moveRepeaterItem(items, idx, "down"))}
                  onDuplicate={() => patchArray("steps.items", duplicateRepeaterItem(items, idx))}
                  onRemove={() => patchArray("steps.items", items.filter((_, i) => i !== idx))}
                >
                  <div className="space-y-3">
                    <LabeledInput label="Step Title *" value={item?.title} onChange={(v) => patchPath(`steps.items.${idx}.title`, v)} />
                    <LabeledTextarea label="Step Description" rows={2} value={item?.description} onChange={(v) => patchPath(`steps.items.${idx}.description`, v)} />
                  </div>
                </RepeaterCard>
              ))}
            </div>
          )}
        </div>
      );
    }

    /* TAB: TPA desk */
    if (activeTab === "t-support") {
      return (
        <div className="space-y-6">
          {headerBar}
          <div className="p-3.5 bg-amber-50/70 border border-amber-200/80 rounded-xl text-xs text-amber-900 flex items-start gap-2.5">
            <ShieldCheck className="size-4 text-amber-600 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <span className="font-semibold block">Note: Ayushman Bharat card</span>
              <span className="text-amber-800/90 leading-relaxed block">
                Ayushman Bharat section page pe alag se render hota hai (CMS Blocks — &quot;tpa&quot; section se). Ye
                editor sirf TPA desk, phone/e-mail strip aur button manage karta hai.
              </span>
            </div>
          </div>
          <EditorSection title="TPA Desk" hint="Helpdesk strip with phone, e-mail, location & contact button.">
            <div className="space-y-3">
              <LabeledInput label="Desk Title *" value={current?.support?.title} onChange={(v) => patchPath("support.title", v)} />
              <LabeledInput label="Location Line" value={current?.support?.location} onChange={(v) => patchPath("support.location", v)} />
              <LabeledInput label="Button Label" value={current?.support?.button} onChange={(v) => patchPath("support.button", v)} />
              <p className="text-[10px] text-muted-foreground">
                Phone/e-mail Contact-Info module se aate hain (hardcoded) — in page ko edit nahi karte.
              </p>
            </div>
          </EditorSection>
        </div>
      );
    }

    /* TAB: partners */
    if (activeTab === "t-partners") {
      const companies: any[] = current?.partnersSection?.companies || [];
      return (
        <div className="space-y-6">
          {headerBar}
          <EditorSection title="Insurance Partners">
            <div className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <LabeledInput label="Section Title *" value={current?.partnersSection?.title} onChange={(v) => patchPath("partnersSection.title", v)} />
                <div />
              </div>
              <LabeledTextarea label="Section Subtitle" value={current?.partnersSection?.subtitle} onChange={(v) => patchPath("partnersSection.subtitle", v)} />
            </div>
          </EditorSection>

          {!companies.length ? (
            <EmptyRepeater label="No partner companies added yet." onAdd={() => patchArray("partnersSection.companies", [{ name: "", logo: "", type: "" }])} />
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-foreground">Companies ({companies.length})</span>
                <Button
                  size="sm"
                  className="h-8 gap-1.5 text-xs font-semibold"
                  onClick={() => patchArray("partnersSection.companies", [...companies, { name: "", logo: "", type: "" }])}
                >
                  <Layers className="size-3.5" /> Add Company
                </Button>
              </div>
              {companies.map((c: any, idx: number) => (
                <RepeaterCard
                  key={idx}
                  index={idx}
                  badge={c?.type || undefined}
                  title={c?.name || `Company #${idx + 1}`}
                  disableUp={idx === 0}
                  disableDown={idx === companies.length - 1}
                  onMoveUp={() => patchArray("partnersSection.companies", moveRepeaterItem(companies, idx, "up"))}
                  onMoveDown={() => patchArray("partnersSection.companies", moveRepeaterItem(companies, idx, "down"))}
                  onDuplicate={() => patchArray("partnersSection.companies", duplicateRepeaterItem(companies, idx))}
                  onRemove={() => patchArray("partnersSection.companies", companies.filter((_, i) => i !== idx))}
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <LabeledInput label="Company Name *" value={c?.name} onChange={(v) => patchPath(`partnersSection.companies.${idx}.name`, v)} />
                    <LabeledInput label="Type (page pe display nahi hota)" placeholder="e.g. Public / Private" value={c?.type} onChange={(v) => patchPath(`partnersSection.companies.${idx}.type`, v)} />
                  </div>
                  <ImageKitUploader
                    label="Company Logo"
                    value={c?.logo || ""}
                    onChange={(val) => {
                      const url = typeof val === "string" ? val : (val as any)?.url || "";
                      patchPath(`partnersSection.companies.${idx}.logo`, url);
                    }}
                    folder="/hospital-cms/insurance-partners"
                    accept="image/*"
                    helperText="Logo card ke andar image ke roop mein render hota hai."
                    compact={true}
                  />
                </RepeaterCard>
              ))}
            </div>
          )}
        </div>
      );
    }

    return null;
  };

  return <EditorLocaleProvider locale={locale}>{renderContent()}</EditorLocaleProvider>;
}
