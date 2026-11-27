"use client";

import React from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Sparkles, ArrowUp, ArrowDown, Trash2, Dumbbell, Activity, Microscope, Copy } from "lucide-react";
import {
  EditorSection,
  EmptyRepeater,
  LabeledInput,
  LabeledTextarea,
  StudioHeaderBar,
  EditorLocaleProvider,
  RepeaterCard,
  StringListEditor,
  moveRepeaterItem,
  duplicateRepeaterItem,
  useLocaleBinding,
  type ContentEditorProps,
} from "./content-editor-shared";
import ImageKitUploader from "@features/media/components/admin/ImageKitUploader";
import { prefillPageContent } from "../../data/cms-json/prefill";

export interface SpecializedContentEditorProps extends ContentEditorProps {
  activeTab: string;
  deptSlug?: string;
}

const BLOCK_TYPE_OPTIONS = [
  { value: "tag", label: "Tag list (conditions / expertise chips)" },
  { value: "check", label: "Check list (facilities / safety bullets)" },
];

/**
 * Dedicated form structure for the Department-managed Specialized Services
 * tabs: ICU, OT and Physiotherapy (/services/specialized-services?tab=...).
 *
 * Each Department record stores pageContent = { en: { tabKey, data }, hi: ... }
 * where data mirrors the public specialized-services.json tab shape.
 */
export function SpecializedServiceEditor({
  activeTab,
  contentEn,
  contentHi,
  onPatch,
  deptSlug,
}: SpecializedContentEditorProps) {
  const { locale, setLocale, current, patchPath, patchArray, harmonize } = useLocaleBinding({
    contentEn,
    contentHi,
    onPatch,
  });

  const tabKey = current?.tabKey || "ICU";
  const data = current?.data || {};

  const prefill = () => {
    const seeded = prefillPageContent("specialized", deptSlug || "icu");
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
      showPrefill={!current?.data || Object.keys(data).length === 0}
      onPrefill={prefill}
    />
  );

  const tabKeySelect = (
    <div className="space-y-1">
      <label className="text-[11px] font-medium">Tab Key (public services key) *</label>
      <select
        value={tabKey}
        onChange={(e) => {
          const next = e.target.value;
          onPatch("en", { ...current, tabKey: next });
          onPatch("hi", { ...contentHi, tabKey: next });
        }}
        className="w-full h-8 px-2.5 text-xs rounded-md border border-input bg-background"
      >
        <option value="ICU">ICU (Intensive Care Unit)</option>
        <option value="OT">OT (Operation Theater)</option>
        <option value="PHYSIOTHERAPY">Physiotherapy</option>
      </select>
    </div>
  );

  const renderContent = () => {
    /* TAB: page info */
    if (activeTab === "sp-info") {
      return (
        <div className="space-y-6">
          {headerBar}

          <div className="p-3.5 bg-blue-50/70 border border-blue-200/80 rounded-xl text-xs text-blue-900 flex items-start gap-2.5">
            <Sparkles className="size-4 text-blue-600 shrink-0 mt-0.5" />
            <div className="space-y-1 flex-1">
              <span className="font-semibold block">Specialized Services Tab ({tabKey})</span>
              <span className="text-blue-800/90 leading-relaxed block">
                Content is merged directly into the Specialized Services page tab at /services/specialized-services?tab=
                {tabKey === "PHYSIOTHERAPY" ? "physiotherapy" : tabKey === "OT" ? "ot" : "icu"}.
              </span>
            </div>
          </div>

          <EditorSection title="Tab Identity">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {tabKeySelect}
              <LabeledInput label="Tab Label" value={data?.label} onChange={(v) => patchPath("data.label", v)} />
              <LabeledInput label="Short Label" value={data?.shortLabel} onChange={(v) => patchPath("data.shortLabel", v)} />
            </div>
            <div className="pt-3">
              <LabeledInput label="Icon Key" monospace value={data?.iconKey} onChange={(v) => patchPath("data.iconKey", v)} />
            </div>
          </EditorSection>

          <EditorSection title="Tab Content Headline">
            <div className="space-y-3">
              <LabeledInput label="Title *" value={data?.title} onChange={(v) => patchPath("data.title", v)} />
              <LabeledTextarea label="Subtitle" value={data?.subtitle} onChange={(v) => patchPath("data.subtitle", v)} />
              <LabeledTextarea label="Description" value={data?.description} onChange={(v) => patchPath("data.description", v)} />
              <LabeledTextarea label="Secondary Description" value={data?.secondaryDescription} onChange={(v) => patchPath("data.secondaryDescription", v)} />
              <LabeledTextarea label="Commitment Note" value={data?.commitment} onChange={(v) => patchPath("data.commitment", v)} />
            </div>
          </EditorSection>
        </div>
      );
    }

    /* TAB: stats & services */
    if (activeTab === "sp-stats") {
      const stats: any[] = data?.stats || [];
      const serviceItems: any[] = data?.serviceItems || [];
      return (
        <div className="space-y-6">
          {headerBar}

          <EditorSection
            title={`Stats Banner (${stats.length})`}
            hint="Number highlights at the top of the tab content."
            action={
              <Button size="sm" className="h-8 gap-1.5 text-xs font-semibold" onClick={() => patchArray("data.stats", [...stats, { value: "", label: "" }])}>
                <Activity className="size-3.5" /> Add Stat
              </Button>
            }
          >
            {stats.length === 0 ? (
              <EmptyRepeater label="No stats added yet." onAdd={() => patchArray("data.stats", [{ value: "", label: "" }])} />
            ) : (
              <div className="space-y-3">
                {stats.map((s: any, idx: number) => (
                  <div key={idx} className="flex items-center gap-2 p-2 rounded-md border border-border bg-background text-xs">
                    <Input
                      className="h-7 text-xs w-28 font-semibold"
                      placeholder="e.g. 12K+"
                      value={s?.value}
                      onChange={(e) => {
                        const next = [...stats];
                        next[idx] = { ...next[idx], value: e.target.value };
                        patchPath("data.stats", next);
                      }}
                    />
                    <Input
                      className="h-7 text-xs flex-1"
                      placeholder="e.g. ICU Beds Delivered"
                      value={s?.label}
                      onChange={(e) => {
                        const next = [...stats];
                        next[idx] = { ...next[idx], label: e.target.value };
                        patchPath("data.stats", next);
                      }}
                    />
                    <Button
                      size="icon"
                      variant="ghost"
                      className="size-6 shrink-0 text-muted-foreground hover:text-foreground"
                      onClick={() => patchPath("data.stats", duplicateRepeaterItem(stats, idx))}
                      title="Duplicate"
                    >
                      <Copy className="size-3.5" />
                    </Button>
                    <Button size="icon" variant="ghost" className="size-6 shrink-0" disabled={idx === 0} onClick={() => patchPath("data.stats", moveRepeaterItem(stats, idx, "up"))} title="Move up">
                      <ArrowUp className="size-3.5" />
                    </Button>
                    <Button size="icon" variant="ghost" className="size-6 shrink-0" disabled={idx === stats.length - 1} onClick={() => patchPath("data.stats", moveRepeaterItem(stats, idx, "down"))} title="Move down">
                      <ArrowDown className="size-3.5" />
                    </Button>
                    <Button size="icon" variant="ghost" className="size-6 shrink-0 text-destructive" onClick={() => patchPath("data.stats", stats.filter((_, i) => i !== idx))} title="Remove">
                      <Trash2 className="size-3.5" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </EditorSection>

          <EditorSection title="Services List" hint="Line items (texts with check) and Card items (bold title + description) — dono ek hi grid mein mix hote hain.">
            <LabeledInput label="Services Title" value={data?.servicesTitle} onChange={(v) => patchPath("data.servicesTitle", v)} />
            <div className="pt-2" />
            {!serviceItems.length ? (
              <EmptyRepeater label="No service items added yet." onAdd={() => patchArray("data.serviceItems", [{ kind: "line", text: "" }])} />
            ) : (
              <div className="space-y-3 pt-3">
                {serviceItems.map((s: any, idx: number) => {
                  /* Legacy shapes */
                  const isPlain = typeof s === "string";
                  const kind: string = isPlain ? "line" : s?.kind === "card" ? "card" : "line";
                  const setItem = (patch: any) => {
                    const next = [...serviceItems];
                    next[idx] = { ...(next[idx] || {}), ...patch };
                    patchPath("data.serviceItems", next);
                  };
                  return (
                    <RepeaterCard
                      key={idx}
                      index={idx}
                      badge={kind === "card" ? "Card" : "Line"}
                      title={kind === "card" ? s?.title || `Card #${idx + 1}` : s?.text || `Line #${idx + 1}`}
                      disableUp={idx === 0}
                      disableDown={idx === serviceItems.length - 1}
                      onMoveUp={() => patchArray("data.serviceItems", moveRepeaterItem(serviceItems, idx, "up"))}
                      onMoveDown={() => patchArray("data.serviceItems", moveRepeaterItem(serviceItems, idx, "down"))}
                      onDuplicate={() => patchArray("data.serviceItems", duplicateRepeaterItem(serviceItems, idx))}
                      onRemove={() => patchArray("data.serviceItems", serviceItems.filter((_, i) => i !== idx))}
                    >
                      <div className="grid grid-cols-1 sm:grid-cols-[190px_1fr] gap-3">
                        <div className="space-y-1">
                          <label className="text-[11px] font-medium">Item Kind</label>
                          <select
                            value={kind}
                            onChange={(e) =>
                              setItem(
                                e.target.value === "card"
                                  ? { kind: "card", title: s?.title || "", desc: s?.desc || "" }
                                  : { kind: "line", text: s?.text || "" }
                              )
                            }
                            className="w-full h-8 px-2 text-xs rounded-md border border-input bg-background"
                          >
                            <option value="line">Line (check + text)</option>
                            <option value="card">Card (title + description)</option>
                          </select>
                        </div>
                        {kind === "card" ? (
                          <LabeledInput
                            label="Card Title *"
                            value={s?.title}
                            onChange={(v) => setItem({ title: v })}
                          />
                        ) : (
                          <LabeledInput
                            label="Line Text *"
                            value={isPlain ? s : s?.text || ""}
                            onChange={(v) => setItem({ text: v })}
                          />
                        )}
                      </div>
                      {kind === "card" && (
                        <LabeledTextarea
                          label="Card Description"
                          rows={2}
                          value={s?.desc}
                          onChange={(v) => setItem({ desc: v })}
                        />
                      )}
                    </RepeaterCard>
                  );
                })}
              </div>
            )}
          </EditorSection>
        </div>
      );
    }

    /* TAB: blocks */
    if (activeTab === "sp-blocks") {
      const blocks: any[] = data?.blocks || [];
      return (
        <div className="space-y-6">
          {headerBar}
          <div className="flex items-center justify-between pb-2 border-b border-border">
            <div>
              <h3 className="text-sm font-semibold text-foreground">Content Blocks ({blocks.length})</h3>
              <p className="text-xs text-muted-foreground mt-0.5">
                &quot;tag&quot; = chip list (conditions we treat), &quot;check&quot; = bullet list (facilities & safety).
              </p>
            </div>
            <Button
              size="sm"
              className="h-8 gap-1.5 text-xs font-semibold"
              onClick={() => patchArray("data.blocks", [...blocks, { type: "check", title: "", iconKey: "Check", items: [] }])}
            >
              <Microscope className="size-3.5 mr-1" /> Add Block
            </Button>
          </div>

          {blocks.length === 0 ? (
            <EmptyRepeater label="No blocks added yet." onAdd={() => patchArray("data.blocks", [{ type: "check", title: "", iconKey: "Check", items: [] }])} />
          ) : (
            <div className="space-y-4">
              {blocks.map((b: any, idx: number) => (
                <RepeaterCard
                  key={idx}
                  index={idx}
                  badge={b?.type === "tag" ? "Tag List" : "Check List"}
                  title={b?.title || `Block #${idx + 1}`}
                  disableUp={idx === 0}
                  disableDown={idx === blocks.length - 1}
                  onMoveUp={() => patchArray("data.blocks", moveRepeaterItem(blocks, idx, "up"))}
                  onMoveDown={() => patchArray("data.blocks", moveRepeaterItem(blocks, idx, "down"))}
                  onDuplicate={() => patchArray("data.blocks", duplicateRepeaterItem(blocks, idx))}
                  onRemove={() => patchArray("data.blocks", blocks.filter((_, i) => i !== idx))}
                >
                  <div className="space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div className="space-y-1">
                        <label className="text-[11px] font-medium">Block Type</label>
                        <select
                          value={b?.type || "check"}
                          onChange={(e) => patchPath(`data.blocks.${idx}.type`, e.target.value)}
                          className="w-full h-8 px-2 text-xs rounded-md border border-input bg-background"
                        >
                          {BLOCK_TYPE_OPTIONS.map((o) => (
                            <option key={o.value} value={o.value}>
                              {o.label}
                            </option>
                          ))}
                        </select>
                      </div>
                      <LabeledInput label="Block Title *" value={b?.title} onChange={(v) => patchPath(`data.blocks.${idx}.title`, v)} />
                      <LabeledInput label="Icon Key" monospace value={b?.iconKey} onChange={(v) => patchPath(`data.blocks.${idx}.iconKey`, v)} />
                    </div>
                    <StringListEditor
                      label="Items"
                      items={b?.items || []}
                      onChange={(next) => patchPath(`data.blocks.${idx}.items`, next)}
                      placeholder={b?.type === "tag" ? "e.g. Severe infections and sepsis" : "e.g. Dedicated Adult ICU"}
                    />
                  </div>
                </RepeaterCard>
              ))}
            </div>
          )}
        </div>
      );
    }

    /* TAB: why & images */
    if (activeTab === "sp-why") {
      return (
        <div className="space-y-6">
          {headerBar}
          <div className="p-3.5 bg-blue-50/70 border border-blue-200/80 rounded-xl text-xs text-blue-900 flex items-start gap-2.5">
            <Dumbbell className="size-4 text-blue-600 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <span className="font-semibold block">Why Us &amp; Gallery</span>
              <span className="text-blue-800/90 leading-relaxed block">
                Bottom &quot;Synergy Difference&quot; list and the 3 gallery images of the tab.
              </span>
            </div>
          </div>

          <EditorSection title="Why Choose This Service">
            <div className="space-y-3">
              <LabeledInput label="Why Title" value={data?.whyTitle} onChange={(v) => patchPath("data.whyTitle", v)} />
              <StringListEditor
                label="Why Points"
                items={data?.why || []}
                onChange={(next) => patchPath("data.why", next)}
                placeholder="e.g. 1:1 Nursing ratio in ICU"
              />
            </div>
          </EditorSection>

          <EditorSection title="Gallery Images" hint="Three uploads, rendered in the tab gallery grid.">
            <div className="space-y-4">
              {[0, 1, 2].map((i) => (
                <div key={i} className="space-y-1">
                  <label className="text-[11px] font-medium">Image {i + 1}</label>
                  <ImageKitUploader
                    label={`Gallery Image ${i + 1}`}
                    value={(data?.images || [])[i] || ""}
                    onChange={(val: any) => {
                      const url = typeof val === "string" ? val : val?.url || "";
                      const imgs = [...(data?.images || [])];
                      while (imgs.length < 3) imgs.push("");
                      imgs[i] = url;
                      patchPath("data.images", imgs);
                    }}
                    folder="/hospital-cms/specialized-services"
                    accept="image/*"
                    helperText={`Shown as the ${i + 1}${i === 1 ? "nd" : i === 2 ? "rd" : "st"} slide of this tab's gallery.`}
                    compact={true}
                  />
                </div>
              ))}
            </div>
          </EditorSection>
        </div>
      );
    }

    return null;
  };

  return <EditorLocaleProvider locale={locale}>{renderContent()}</EditorLocaleProvider>;
}
