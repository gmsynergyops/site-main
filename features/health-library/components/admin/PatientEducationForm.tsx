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
import { cn } from "@shared/lib/utils";
import { ImageKitUploader } from "@features/media/components/admin/ImageKitUploader";
import { patientEducationIconMap } from "@features/health-library/data/cms-json/usePatientEducationData";
import { Plus, Trash2, Loader2, Save, AlertCircle, Palette, X } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  ICON_COLOR_CLASSES,
  ICON_COLOR_HUES,
  ICON_COLOR_SHADES,
  isIconColorClass,
  swatchColorFor,
  iconColorLabel,
} from "@features/health-library/lib/icon-colors";
import {
  cancerPreventionSchema,
  diagnosisAndStagingSchema,
  nutritionAndWellnessSchema,
  treatmentOptionsSchema,
  collectFieldErrors,
  tabForFieldPath,
  toEditablePage,
  emptyPageFor,
  pageSection,
  applyPageSection,
  PAGE_CONFIG,
  PATIENT_EDUCATION_ICON_KEYS,
  type PatientEducationPageKey,
  type PatientEducationItem,
  type PageValueOf,
  type AnyPatientEducationPage,
} from "@features/health-library/lib/patient-education-schema";

const SCHEMAS = {
  cancerPrevention: cancerPreventionSchema,
  diagnosisAndStaging: diagnosisAndStagingSchema,
  nutritionAndWellness: nutritionAndWellnessSchema,
  treatmentOptions: treatmentOptionsSchema,
} as const;

const NO_ERROR: Record<string, string> = {};

const IMAGEKIT_FOLDER = "/hospital-cms/patient-education";

/** Module-level field error text (declared outside render for react hooks lint). */
function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p className="text-xs font-medium text-red-500 mt-1 flex items-center gap-1">
      <AlertCircle className="h-3 w-3" /> {message}
    </p>
  );
}

const LIST_KEY_BY_SECTION = {
  tipsSection: "tips",
  stagesSection: "stages",
  treatmentsSection: "treatments",
} as const;

export interface PatientEducationFormSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  pageKey: PatientEducationPageKey;
  locale: string;
  /** Partial page payload from GET (must carry the right section key). */
  initialData?: Record<string, unknown> | null;
  saving: boolean;
  /** Must resolve `true` on success (parent owns the API call + toasts). */
  onSubmit: (
    pageKey: PatientEducationPageKey,
    value: PageValueOf<PatientEducationPageKey>
  ) => Promise<boolean>;
}

export function PatientEducationFormSheet(props: PatientEducationFormSheetProps) {
  const { open, pageKey, locale } = props;
  const config = PAGE_CONFIG[pageKey];
  return (
    <Sheet open={open} onOpenChange={props.onOpenChange}>
      <SheetContent className="w-full sm:max-w-2xl lg:max-w-3xl overflow-y-auto">
        <SheetHeader>
          <SheetTitle>
            Edit Page: {config.label}
            <Badge variant="outline" className="ml-2 uppercase">
              {locale}
            </Badge>
          </SheetTitle>
          <SheetDescription>
            Editing /health-library/{config.liveSlug} ({locale.toUpperCase()} locale). Banner
            images upload to ImageKit and content saves straight to MongoDB.
          </SheetDescription>
        </SheetHeader>
        {open && <PatientEducationFormBody key={`${pageKey}:${locale}`} {...props} />}
      </SheetContent>
    </Sheet>
  );
}

function PatientEducationFormBody({
  onOpenChange,
  pageKey,
  initialData,
  saving,
  onSubmit,
}: PatientEducationFormSheetProps) {
  const config = PAGE_CONFIG[pageKey];
  const [form, setForm] = useState<AnyPatientEducationPage>(() =>
    initialData ? toEditablePage(initialData) : emptyPageFor(pageKey)
  );
  const [errors, setErrors] = useState<Record<string, string>>(NO_ERROR);
  const [activeTab, setActiveTab] = useState<string>("hero");

  const sectionKey = config.itemsSectionKey;
  const listKey = LIST_KEY_BY_SECTION[sectionKey];
  const { title: sectionTitle, items } = pageSection(form);

  const applySection = (section: { title: string; items: PatientEducationItem[] }) =>
    setForm((prev) => applyPageSection(pageKey, prev as PageValueOf<typeof pageKey>, section));

  const updateItem = (index: number, patch: Partial<PatientEducationItem>) =>
    applySection({
      title: sectionTitle,
      items: items.map((it, i) => (i === index ? { ...it, ...patch } : it)),
    });

  const removeItem = (index: number) =>
    applySection({
      title: sectionTitle,
      items: items.filter((_, i) => i !== index),
    });

  const addItem = () =>
    applySection({
      title: sectionTitle,
      items: [...items, { title: "", description: "", iconKey: "", iconColor: "" }],
    });

  const setSectionTitle = (title: string) => applySection({ title, items });

  const handleSubmit = async () => {
    const parsed = SCHEMAS[pageKey].safeParse(form);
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
    const ok = await onSubmit(pageKey, parsed.data as PageValueOf<PatientEducationPageKey>);
    if (ok) onOpenChange(false);
  };

  return (
    <>
      <div className="px-4 pb-4">
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="flex flex-wrap h-auto gap-1 mb-4">
            <TabsTrigger value="hero" className="text-xs px-3">
              Hero
            </TabsTrigger>
            <TabsTrigger value="intro" className="text-xs px-3">
              Intro
            </TabsTrigger>
            <TabsTrigger value="items" className="text-xs px-3">
              {config.itemsLabel}
            </TabsTrigger>
          </TabsList>

          {/* ------------------------------ Hero ------------------------------ */}
          <TabsContent value="hero" className="space-y-4">
            <div className="space-y-2">
              <Label>
                Banner Image <span className="text-red-500">*</span>
              </Label>
              <ImageKitUploader
                value={form.hero.banner}
                onChange={(val: string | { url?: string } | null) =>
                  setForm((prev) => ({
                    ...prev,
                    hero: {
                      ...prev.hero,
                      banner: typeof val === "string" ? val : val?.url || "",
                    },
                  }))
                }
                folder={IMAGEKIT_FOLDER}
                label="Upload banner"
                helperText="Full-width banner at the top of the page."
              />
              <FieldError message={errors["hero.banner"]} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="pe-hero-title">
                Hero Title <span className="text-red-500">*</span>
              </Label>
              <Input
                id="pe-hero-title"
                placeholder="Prevent Cancer Before It Starts"
                value={form.hero.title}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    hero: { ...prev.hero, title: e.target.value },
                  }))
                }
              />
              <FieldError message={errors["hero.title"]} />
            </div>
          </TabsContent>

          {/* ------------------------------ Intro ----------------------------- */}
          <TabsContent value="intro" className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="pe-intro-title">
                Intro Heading <span className="text-red-500">*</span>
              </Label>
              <Input
                id="pe-intro-title"
                value={form.intro.title}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    intro: { ...prev.intro, title: e.target.value },
                  }))
                }
              />
              <FieldError message={errors["intro.title"]} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="pe-intro-desc">Intro Paragraph</Label>
              <Textarea
                className="min-h-[100px]"
                value={form.intro.description}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    intro: { ...prev.intro, description: e.target.value },
                  }))
                }
              />
              <FieldError message={errors["intro.description"]} />
            </div>
          </TabsContent>

          {/* ------------------------------ Items ----------------------------- */}
          <TabsContent value="items" className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="pe-sec-title">
                Section Heading <span className="text-red-500">*</span>
              </Label>
              <Input
                id="pe-sec-title"
                value={sectionTitle}
                onChange={(e) => setSectionTitle(e.target.value)}
              />
              <FieldError message={errors[`${sectionKey}.title`]} />
            </div>
            <div className="space-y-3">
              <Label>
                {config.itemsLabel} <span className="text-red-500">*</span>
              </Label>
              {items.map((item, i) => (
                <ItemEditor
                  key={i}
                  index={i}
                  item={item}
                  onRemove={() => removeItem(i)}
                  onPatch={(patch) => updateItem(i, patch)}
                  err={(field) => errors[`${sectionKey}.${listKey}.${i}.${field}`]}
                  errorBanner={
                    i === 0 && errors[`${sectionKey}.${listKey}`]
                      ? errors[`${sectionKey}.${listKey}`]
                      : undefined
                  }
                />
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Button type="button" variant="outline" size="sm" onClick={addItem}>
                <Plus className="h-4 w-4 mr-1" /> {config.itemsAddLabel}
              </Button>
              {errors[`${sectionKey}.${listKey}`] && !items.length && (
                <p className="text-xs font-medium text-red-500">
                  {errors[`${sectionKey}.${listKey}`]}
                </p>
              )}
            </div>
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

/** One repeater row: title, description & lucide icon + color picker. */
function ItemEditor({
  index,
  item,
  onRemove,
  onPatch,
  err,
  errorBanner,
}: {
  index: number;
  item: PatientEducationItem;
  onRemove: () => void;
  onPatch: (patch: Partial<PatientEducationItem>) => void;
  err: (field: "title" | "description" | "iconKey" | "iconColor") => string | undefined;
  errorBanner?: string;
}) {
  /** Colors shown in the preview chip while hovering swatches (live preview). */
  const [previewColor, setPreviewColor] = useState<string | null>(null);
  const PreviewIcon = item.iconKey ? patientEducationIconMap[item.iconKey] : undefined;
  const shownColor = (previewColor && isIconColorClass(previewColor) ? previewColor : item.iconColor) || "";

  return (
    <div className="border rounded-lg p-3 space-y-2 relative">
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="text-red-500 absolute top-2 right-2"
        onClick={onRemove}
        aria-label="Remove item"
      >
        <Trash2 className="h-4 w-4" />
      </Button>
      <div className="flex items-center gap-2 pr-9 text-xs text-muted-foreground">
        {PreviewIcon ? (
          <PreviewIcon className={cn("h-4 w-4", shownColor || "text-muted-foreground")} />
        ) : (
          <Palette className="h-4 w-4 opacity-50" />
        )}
        Item {index + 1}
      </div>
      <div className="space-y-1 pr-9">
        <Input
          placeholder="Title"
          value={item.title}
          onChange={(e) => onPatch({ title: e.target.value })}
        />
        <FieldError message={err("title")} />
        <Textarea
          placeholder="Description"
          value={item.description}
          onChange={(e) => onPatch({ description: e.target.value })}
        />
        <FieldError message={err("description")} />
      </div>
      <div className="space-y-1 pr-9">
        <Label className="text-xs text-muted-foreground">Icon &amp; Color</Label>
        <div className="flex items-center gap-2">
          <Select
            value={item.iconKey || "none"}
            onValueChange={(v) => onPatch({ iconKey: v === "none" ? "" : v })}
          >
            <SelectTrigger className="flex-1 min-w-0">
              <SelectValue placeholder="Choose an icon" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="none">— No icon —</SelectItem>
              {PATIENT_EDUCATION_ICON_KEYS.map((key) => {
                const Icon = patientEducationIconMap[key];
                return (
                  <SelectItem key={key} value={key}>
                    <span className="flex items-center gap-2">
                      <Icon className="h-4 w-4" /> {key}
                    </span>
                  </SelectItem>
                );
              })}
            </SelectContent>
          </Select>
          <IconColorPicker
            value={item.iconColor}
            disabled={!PreviewIcon}
            onChange={(color) => onPatch({ iconColor: color })}
            onPreview={setPreviewColor}
          />
          {/* Live preview chip — mirrors the public card's white circle */}
          <span
            className="shrink-0 w-9 h-9 rounded-full bg-white/80 border flex items-center justify-center"
            title={shownColor ? `Preview: ${iconColorLabel(shownColor)}` : "Default color"}
          >
            {PreviewIcon ? (
              <PreviewIcon className={cn("h-5 w-5", shownColor || "text-muted-foreground")} />
            ) : (
              <Palette className="h-4 w-4 text-muted-foreground/50" />
            )}
          </span>
        </div>
        <FieldError message={err("iconKey") || err("iconColor")} />
        <p className="text-[10px] text-muted-foreground/80">
          Icon colors apply on the live page inside a white circle.
        </p>
      </div>
      {errorBanner && <FieldError message={errorBanner} />}
    </div>
  );
}

/**
 * Small swatch button + popover grid of Tailwind palette colors.
 * Swatches render via `var(--color-<hue>-<shade>)` (a style value — runtime
 * composition is safe here; the *class names* come from the literal palette
 * file `features/health-library/lib/icon-colors.ts` which the Tailwind
 * scanner reads).
 */
function IconColorPicker({
  value,
  onChange,
  disabled,
  onPreview,
}: {
  value: string;
  onChange: (color: string) => void;
  disabled?: boolean;
  onPreview?: (color: string | null) => void;
}) {
  return (
    <Popover onOpenChange={(open) => !open && onPreview?.(null)}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="outline"
          size="icon"
          className="shrink-0 h-9 w-9"
          disabled={disabled}
          title={value ? `Tailwind color: ${iconColorLabel(value)}` : "Pick a Tailwind color"}
        >
          <span
            className="h-4 w-4 rounded-full border border-black/10"
            style={{ backgroundColor: value ? swatchColorFor(value) : "transparent" }}
          />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-72" >
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium">Tailwind color</span>
          {value ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-6 px-2 text-xs text-muted-foreground"
              onClick={() => {
                onChange("");
                onPreview?.(null);
              }}
            >
              <X className="h-3 w-3 mr-1" /> Clear
            </Button>
          ) : (
            <span className="text-[10px] text-muted-foreground/70">default</span>
          )}
        </div>
        <div
          className="space-y-1.5 max-h-64 overflow-y-scroll overflow-x-hidden pr-1 scrollbar-thin"
          data-lenis-prevent
          onWheel={(e) => {
            // Radix Sheet's modal scroll-lock (react-remove-scroll) prevents
            // native wheel scrolling inside portals rendered outside the
            // Sheet DOM (this Popover). The lock's document-level listener
            // runs AFTER React's root handler, so relying on
            // e.defaultPrevented here sees "false" too early. The picker is
            // always opened inside the Sheet, so scroll manually — native
            // scrolling is suppressed by the lock anyway.
            const el = e.currentTarget;
            const delta = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY;
            el.scrollTop += delta;
          }}
        >
          {ICON_COLOR_HUES.map((hue) => {
            const classes: string[] = ICON_COLOR_CLASSES.filter((c) =>
              c.startsWith(`text-${hue}-`)
            );
            return (
              <div key={hue} className="flex items-center gap-1.5 ">
                <span className="w-14 shrink-0 text-right text-[10px] text-muted-foreground truncate">
                  {hue}
                </span>
                {ICON_COLOR_SHADES.map((shade, i) => {
                  const cls = classes[i];
                  const selected = cls === value;
                  return (
                    <button
                      key={shade}
                      type="button"
                      title={cls ? iconColorLabel(cls) : String(shade)}
                      aria-label={cls}
                      className={cn(
                        "h-6 w-6 rounded-md border border-black/10 cursor-pointer transition-transform hover:scale-110",
                        selected && "ring-2 ring-ring ring-offset-1 ring-offset-popover"
                      )}
                      style={{ backgroundColor: swatchColorFor(cls) }}
                      onMouseEnter={() => onPreview?.(cls)}
                      onMouseLeave={() => onPreview?.(null)}
                      onClick={() => onChange(cls)}
                    />
                  );
                })}
              </div>
            );
          })}
        </div>
      </PopoverContent>
    </Popover>
  );
}
