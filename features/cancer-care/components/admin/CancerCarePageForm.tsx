"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetFooter,
} from "@/components/ui/sheet";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { toast } from "sonner";
import { ImageKitUploader } from "@features/media/components/admin/ImageKitUploader";
import {
  Plus,
  Trash2,
  Loader2,
  Save,
  AlertCircle,
} from "lucide-react";
import {
  cancerCarePageSchema,
  collectFieldErrors,
  createEmptyCancerCarePage,
  tabForFieldPath,
  toKebabCase,
  toEditablePageValues,
  toStoredPageValues,
  THEME_BG_OPTIONS,
  FORM_TABS,
} from "@features/cancer-care/lib/cancer-care-schema";
import type {
  EditableCancerCarePage,
  EditableCancerCareSection,
  CancerCarePage,
  CancerCareLocale,
} from "@features/cancer-care/lib/cancer-care-schema";

const IMAGEKIT_FOLDER = "/hospital-cms/cancer-care";

export interface CancerCareFormSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  mode: "create" | "edit";
  locale: CancerCareLocale;
  initialData?: Partial<CancerCarePage> | null;
  /** Slug of the page being edited (required for edit mode). */
  originalSlug?: string;
  saving: boolean;
  /** Must resolve `true` on success (parent owns the API call + toasts). */
  onSubmit: (values: CancerCarePage, originalSlug?: string) => Promise<boolean>;
}

const NO_ERROR: Record<string, string> = {};

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p className="text-xs font-medium text-red-500 mt-1 flex items-center gap-1">
      <AlertCircle className="h-3 w-3" /> {message}
    </p>
  );
}

export function CancerCareFormSheet(props: CancerCareFormSheetProps) {
  const { open, mode, originalSlug } = props;
  return (
    <Sheet open={open} onOpenChange={props.onOpenChange}>
      <SheetContent className="w-full sm:max-w-2xl lg:max-w-3xl overflow-y-auto">
        <SheetHeader>
          <SheetTitle>
            {mode === "create" ? "Add Cancer-Care Page" : "Edit Cancer-Care Page"}
            <Badge variant="outline" className="ml-2 uppercase">
              {props.locale}
            </Badge>
          </SheetTitle>
          <SheetDescription>
            {mode === "create"
              ? "Create a sub-page served at /cancer-care/<slug>. The banner uploads to ImageKit."
              : `Editing "${originalSlug}" for the ${props.locale.toUpperCase()} locale.`}
          </SheetDescription>
        </SheetHeader>
        {open && (
          <CancerCareFormBody key={`${mode}:${originalSlug ?? "new"}`} {...props} />
        )}
      </SheetContent>
    </Sheet>
  );
}

function CancerCareFormBody({
  onOpenChange,
  mode,
  locale,
  initialData,
  originalSlug,
  saving,
  onSubmit,
}: CancerCareFormSheetProps) {
  const [form, setForm] = useState<EditableCancerCarePage>(() =>
    initialData ? toEditablePageValues(initialData) : createEmptyCancerCarePage()
  );
  const [errors, setErrors] = useState<Record<string, string>>(NO_ERROR);
  const [activeTab, setActiveTab] = useState<string>("basics");

  /* ---------------------- helpers ---------------------- */
  const setBasics = (patch: Partial<EditableCancerCarePage>) =>
    setForm((prev) => ({ ...prev, ...patch }));

  /** Name drives the slug while the slug is still auto-generated (create mode). */
  const handleNameChange = (value: string) => {
    setForm((prev) => {
      const wasSlugAuto = prev.slug === toKebabCase(prev.name);
      const nextSlug = mode === "create" && wasSlugAuto ? toKebabCase(value) : prev.slug;
      return { ...prev, name: value, slug: nextSlug };
    });
  };

  const updateSection = (index: number, patch: Partial<EditableCancerCareSection>) =>
    setForm((prev) => ({
      ...prev,
      sections: prev.sections.map((s, i) => (i === index ? { ...s, ...patch } : s)),
    }));

  const removeSection = (index: number) =>
    setForm((prev) => ({
      ...prev,
      sections: prev.sections.filter((_, i) => i !== index),
    }));

  const addSection = () =>
    setForm((prev) => ({
      ...prev,
      sections: [...prev.sections, { title: "", descriptionText: "", itemsText: "" }],
    }));

  /* ---------------------- validation + submit ---------------------- */
  const handleSubmit = async () => {
    const stored = toStoredPageValues(form);
    const parsed = cancerCarePageSchema.safeParse(stored);
    if (!parsed.success) {
      const fieldErrors = collectFieldErrors(parsed.error);
      setErrors(fieldErrors);
      const count = parsed.error.issues.length;
      const firstTab = tabForFieldPath(parsed.error.issues[0].path.map(String));
      setActiveTab(firstTab);
      toast.error(`${count} validation error${count === 1 ? "" : "s"} — fix the highlighted fields`);
      return;
    }
    setErrors(NO_ERROR);
    const ok = await onSubmit(parsed.data as CancerCarePage, originalSlug);
    if (ok) onOpenChange(false);
  };

  return (
    <>
      <div className="px-4 pb-4">
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="flex flex-wrap h-auto gap-1 mb-4">
            {FORM_TABS.map((tab) => (
              <TabsTrigger key={tab.value} value={tab.value} className="text-xs px-3">
                {tab.label}
                {tab.value === "sections" ? ` (${form.sections.length})` : ""}
              </TabsTrigger>
            ))}
          </TabsList>

          {/* ---------------------------- Basics ---------------------------- */}
          <TabsContent value="basics" className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="cc-name">
                Page Name <span className="text-red-500">*</span>
              </Label>
              <Input
                id="cc-name"
                placeholder="Surgical Oncology"
                value={form.name}
                onChange={(e) => handleNameChange(e.target.value)}
              />
              <FieldError message={errors["name"]} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="cc-slug">
                Slug <span className="text-red-500">*</span>
              </Label>
              <Input
                id="cc-slug"
                placeholder="surgical-oncology"
                value={form.slug}
                onChange={(e) => setBasics({ slug: e.target.value })}
              />
              <p className="text-xs text-muted-foreground">
                Live URL: <span className="font-mono">/{locale}/cancer-care/{form.slug || "…"}</span>
              </p>
              <FieldError message={errors["slug"]} />
            </div>
          </TabsContent>

          {/* ----------------------------- Hero ----------------------------- */}
          <TabsContent value="hero" className="space-y-4">
            <div className="space-y-2">
              <Label>Banner Image</Label>
              <ImageKitUploader
                value={form.bannerImage}
                onChange={(val: string | { url?: string } | null) =>
                  setBasics({ bannerImage: typeof val === "string" ? val : val?.url || "" })
                }
                folder={IMAGEKIT_FOLDER}
                label="Upload banner"
                helperText="Wide banner shown at the top of the page (e.g. /cancer-care/surgical-oncology.png)."
              />
              <FieldError message={errors["bannerImage"]} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="cc-hero-title">
                Hero Title <span className="text-red-500">*</span>
              </Label>
              <Input
                id="cc-hero-title"
                placeholder="Advanced Surgical Oncology"
                value={form.heroTitle}
                onChange={(e) => setBasics({ heroTitle: e.target.value })}
              />
              <FieldError message={errors["heroTitle"]} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="cc-hero-subtitle">
                Hero Subtitle <span className="text-red-500">*</span>
              </Label>
              <Textarea
                id="cc-hero-subtitle"
                className="min-h-[70px]"
                placeholder="Short supporting line shown under the hero title"
                value={form.heroSubtitle}
                onChange={(e) => setBasics({ heroSubtitle: e.target.value })}
              />
              <FieldError message={errors["heroSubtitle"]} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="cc-theme">Hero Background</Label>
              <Select value={form.themeBgClass} onValueChange={(value) => setBasics({ themeBgClass: value })}>
                <SelectTrigger id="cc-theme" className="w-full sm:w-72">
                  <SelectValue placeholder="Pick a gradient" />
                </SelectTrigger>
                <SelectContent>
                  {THEME_BG_OPTIONS.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">Gradient used behind the hero area.</p>
              <FieldError message={errors["themeBgClass"]} />
            </div>
          </TabsContent>

          {/* --------------------------- Sections --------------------------- */}
          <TabsContent value="sections" className="space-y-4">
            <Label>
              Sections <span className="text-red-500">*</span>
            </Label>
            {form.sections.map((section, i) => (
              <div key={i} className="border rounded-lg p-3 space-y-2 relative">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="text-red-500 absolute top-2 right-2"
                  onClick={() => removeSection(i)}
                  aria-label="Remove section"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
                <div className="space-y-1 pr-9">
                  <Input
                    placeholder={`Section ${i + 1} heading`}
                    value={section.title}
                    onChange={(e) => updateSection(i, { title: e.target.value })}
                  />
                  <FieldError message={errors[`sections.${i}.title`]} />
                  <Textarea
                    className="min-h-[90px]"
                    placeholder="Paragraphs — one per line (optional)"
                    value={section.descriptionText}
                    onChange={(e) => updateSection(i, { descriptionText: e.target.value })}
                  />
                  <Textarea
                    className="min-h-[80px]"
                    placeholder="Bullet items — one per line (optional)"
                    value={section.itemsText}
                    onChange={(e) => updateSection(i, { itemsText: e.target.value })}
                  />
                </div>
              </div>
            ))}
            {!form.sections.length && errors["sections"] && (
              <p className="text-xs font-medium text-red-500">{errors["sections"]}</p>
            )}
            <Button type="button" variant="outline" size="sm" onClick={addSection}>
              <Plus className="h-4 w-4 mr-1" /> Add Section
            </Button>
          </TabsContent>
        </Tabs>
      </div>

      <SheetFooter>
        <Button type="button" onClick={handleSubmit} disabled={saving} className="w-full sm:w-auto">
          {saving ? (
            <>
              <Loader2 className="h-4 w-4 mr-2 animate-spin" /> Saving…
            </>
          ) : (
            <>
              <Save className="h-4 w-4 mr-2" /> Save Changes
            </>
          )}
        </Button>
        <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={saving}>
          Cancel
        </Button>
      </SheetFooter>
    </>
  );
}
