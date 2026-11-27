"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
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
import type { CancerTypeData } from "@shared/types";
import {
  cancerTypeSchema,
  collectFieldErrors,
  createEmptyCancerTypeForm,
  tabForFieldPath,
  toCamelCaseKey,
  toKebabCase,
  toEditableFormValues,
  FORM_TABS,
} from "@features/health-library/lib/cancer-types-schema";
import type {
  CancerTypeFormValues,
  LocaleKey,
  SymptomItem,
  DiagnosisItem,
  TreatmentOptionItem,
  PrognosisRow,
} from "@features/health-library/lib/cancer-types-schema";

const IMAGEKIT_FOLDER = "/hospital-cms/cancer-types";

export interface CancerTypeFormSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  mode: "create" | "edit";
  locale: LocaleKey;
  initialData?: CancerTypeData | null;
  /** Slug of the entry being edited (required for edit mode). */
  originalSlug?: string;
  saving: boolean;
  /** Must resolve `true` on success (parent owns API call + toasts). */
  onSubmit: (values: CancerTypeFormValues, originalSlug?: string) => Promise<boolean>;
}

const NO_ERROR: Record<string, string> = {};

/** Module-level field error text (declared outside render to satisfy react hooks lint). */
function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p className="text-xs font-medium text-red-500 mt-1 flex items-center gap-1">
      <AlertCircle className="h-3 w-3" /> {message}
    </p>
  );
}

export function CancerTypeFormSheet(props: CancerTypeFormSheetProps) {
  const { open, mode, originalSlug } = props;
  return (
    <Sheet open={open} onOpenChange={props.onOpenChange}>
      <SheetContent className="w-full sm:max-w-2xl lg:max-w-3xl overflow-y-auto">
        <SheetHeader>
          <SheetTitle>
            {mode === "create" ? "Add Cancer Type" : "Edit Cancer Type"}
            <Badge variant="outline" className="ml-2 uppercase">
              {props.locale}
            </Badge>
          </SheetTitle>
          <SheetDescription>
            {mode === "create"
              ? "Fill the encyclopedia entry for this cancer type. Images upload to ImageKit."
              : `Editing "${originalSlug}" for the ${props.locale.toUpperCase()} locale.`}
          </SheetDescription>
        </SheetHeader>
        {open && <CancerTypeFormBody key={`${mode}:${originalSlug ?? "new"}`} {...props} />}
      </SheetContent>
    </Sheet>
  );
}

function CancerTypeFormBody({
  onOpenChange,
  mode,
  initialData,
  originalSlug,
  saving,
  onSubmit,
}: CancerTypeFormSheetProps) {
  const [form, setForm] = useState<CancerTypeFormValues>(() =>
    initialData ? toEditableFormValues(initialData) : createEmptyCancerTypeForm()
  );
  const [errors, setErrors] = useState<Record<string, string>>(NO_ERROR);
  const [activeTab, setActiveTab] = useState<string>("basics");

  /* ---------------------- section-level setters ---------------------- */
  const setHero = (patch: Partial<CancerTypeFormValues["heroSection"]>) =>
    setForm((prev) => ({ ...prev, heroSection: { ...prev.heroSection, ...patch } }));
  const setOverview = (patch: Partial<CancerTypeFormValues["overviewSection"]>) =>
    setForm((prev) => ({ ...prev, overviewSection: { ...prev.overviewSection, ...patch } }));
  const setSymptomsSection = (patch: Partial<CancerTypeFormValues["symptomsSection"]>) =>
    setForm((prev) => ({ ...prev, symptomsSection: { ...prev.symptomsSection, ...patch } }));
  const setDiagnosisSection = (patch: Partial<CancerTypeFormValues["diagnosisSection"]>) =>
    setForm((prev) => ({ ...prev, diagnosisSection: { ...prev.diagnosisSection, ...patch } }));
  const setTreatmentSection = (patch: Partial<CancerTypeFormValues["treatementOptionsSection"]>) =>
    setForm((prev) => ({
      ...prev,
      treatementOptionsSection: { ...prev.treatementOptionsSection, ...patch },
    }));
  const setPrognosisSection = (patch: Partial<CancerTypeFormValues["prognosisSection"]>) =>
    setForm((prev) => ({ ...prev, prognosisSection: { ...prev.prognosisSection, ...patch } }));

  /* ---------------------- identity auto-fill ------------------------- */
  const handleTypeNameChange = (value: string) => {
    setForm((prev) => {
      const wasSlugAuto = prev.slug === toKebabCase(prev.typeName);
      const wasKeyAuto = prev.key === toCamelCaseKey(prev.typeName);
      const nextSlug = mode === "create" && wasSlugAuto ? toKebabCase(value) : prev.slug;
      const nextKey = mode === "create" && wasKeyAuto ? toCamelCaseKey(value) : prev.key;
      return { ...prev, typeName: value, slug: nextSlug, key: nextKey };
    });
  };

  /* ---------------------- validation + submit ------------------------ */
  const handleSubmit = async () => {
    const parsed = cancerTypeSchema.safeParse(form);
    if (!parsed.success) {
      const fieldErrors = collectFieldErrors(parsed.error);
      setErrors(fieldErrors);
      const count = parsed.error.issues.length;
      const firstTab = tabForFieldPath(parsed.error.issues[0].path.map(String));
      setActiveTab(firstTab);
      toast.error(
        `${count} validation error${count === 1 ? "" : "s"} â€” fix the highlighted fields`
      );
      return;
    }
    setErrors(NO_ERROR);
    const ok = await onSubmit(parsed.data as CancerTypeFormValues, originalSlug);
    if (ok) onOpenChange(false);
  };

  /* ---------------------- repeater row helpers ----------------------- */
  const updateParagraph = (index: number, value: string) =>
    setForm((prev) => ({
      ...prev,
      overviewSection: {
        ...prev.overviewSection,
        paragraphs: prev.overviewSection.paragraphs.map((p, i) => (i === index ? value : p)),
      },
    }));
  const addParagraph = () =>
    setForm((prev) => ({
      ...prev,
      overviewSection: {
        ...prev.overviewSection,
        paragraphs: [...prev.overviewSection.paragraphs, ""],
      },
    }));
  const removeParagraph = (index: number) =>
    setForm((prev) => ({
      ...prev,
      overviewSection: {
        ...prev.overviewSection,
        paragraphs: prev.overviewSection.paragraphs.filter((_, i) => i !== index),
      },
    }));

  const updateSymptom = (index: number, patch: Partial<SymptomItem>) =>
    setForm((prev) => ({
      ...prev,
      symptomsSection: {
        ...prev.symptomsSection,
        symptoms: prev.symptomsSection.symptoms.map((s, i) => (i === index ? { ...s, ...patch } : s)),
      },
    }));
  const addSymptom = () =>
    setForm((prev) => ({
      ...prev,
      symptomsSection: {
        ...prev.symptomsSection,
        symptoms: [...prev.symptomsSection.symptoms, { title: "", description: "" }],
      },
    }));
  const removeSymptom = (index: number) =>
    setForm((prev) => ({
      ...prev,
      symptomsSection: {
        ...prev.symptomsSection,
        symptoms: prev.symptomsSection.symptoms.filter((_, i) => i !== index),
      },
    }));

  const updateDiagnosis = (index: number, patch: Partial<DiagnosisItem>) =>
    setForm((prev) => ({
      ...prev,
      diagnosisSection: {
        ...prev.diagnosisSection,
        diagnosis: prev.diagnosisSection.diagnosis.map((d, i) => (i === index ? { ...d, ...patch } : d)),
      },
    }));
  const addDiagnosis = (nextIndex: number) =>
    setForm((prev) => ({
      ...prev,
      diagnosisSection: {
        ...prev.diagnosisSection,
        diagnosis: [...prev.diagnosisSection.diagnosis, { index: String(nextIndex), h3: "", paragraph: "" }],
      },
    }));
  const removeDiagnosis = (index: number) =>
    setForm((prev) => ({
      ...prev,
      diagnosisSection: {
        ...prev.diagnosisSection,
        diagnosis: prev.diagnosisSection.diagnosis.filter((_, i) => i !== index),
      },
    }));

  const updateOption = (index: number, patch: Partial<TreatmentOptionItem>) =>
    setForm((prev) => ({
      ...prev,
      treatementOptionsSection: {
        ...prev.treatementOptionsSection,
        options: prev.treatementOptionsSection.options.map((o, i) => (i === index ? { ...o, ...patch } : o)),
      },
    }));
  const updateOptionH3 = (index: number, patch: Partial<TreatmentOptionItem["h3"]>) =>
    setForm((prev) => ({
      ...prev,
      treatementOptionsSection: {
        ...prev.treatementOptionsSection,
        options: prev.treatementOptionsSection.options.map((o, i) =>
          i === index ? { ...o, h3: { ...o.h3, ...patch } } : o
        ),
      },
    }));
  const addOption = (nextIndex: number) =>
    setForm((prev) => ({
      ...prev,
      treatementOptionsSection: {
        ...prev.treatementOptionsSection,
        options: [
          ...prev.treatementOptionsSection.options,
          { h3: { span: String(nextIndex), copy: "" }, p: "", Image: "" },
        ],
      },
    }));
  const removeOption = (index: number) =>
    setForm((prev) => ({
      ...prev,
      treatementOptionsSection: {
        ...prev.treatementOptionsSection,
        options: prev.treatementOptionsSection.options.filter((_, i) => i !== index),
      },
    }));

  const hasTable = Boolean(form.prognosisSection.table);
  const updateTableHeader = (pos: 0 | 1 | 2, value: string) =>
    setForm((prev) => {
      if (!prev.prognosisSection.table) return prev;
      const headers = [...prev.prognosisSection.table.headers] as [string, string, string];
      headers[pos] = value;
      return {
        ...prev,
        prognosisSection: { ...prev.prognosisSection, table: { ...prev.prognosisSection.table, headers } },
      };
    });
  const updateRow = (index: number, patch: Partial<PrognosisRow>) =>
    setForm((prev) => {
      if (!prev.prognosisSection.table) return prev;
      const rows = prev.prognosisSection.table.rows.map((r, i) => (i === index ? { ...r, ...patch } : r));
      return {
        ...prev,
        prognosisSection: { ...prev.prognosisSection, table: { ...prev.prognosisSection.table, rows } },
      };
    });
  const addRow = () =>
    setForm((prev) => {
      const rows = [...(prev.prognosisSection.table?.rows ?? []), { stage: "", description: "", survival: "" }];
      const headers = prev.prognosisSection.table?.headers ?? ["Stage", "Description", "5-Year Survival"];
      return {
        ...prev,
        prognosisSection: { ...prev.prognosisSection, table: { headers, rows } },
      };
    });
  const removeRow = (index: number) =>
    setForm((prev) => {
      if (!prev.prognosisSection.table) return prev;
      const rows = prev.prognosisSection.table.rows.filter((_, i) => i !== index);
      return {
        ...prev,
        prognosisSection: {
          ...prev.prognosisSection,
          table: rows.length === 0 ? undefined : { ...prev.prognosisSection.table, rows },
        },
      };
    });

  return (
    <>
        <div className="px-4 pb-4">
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="flex flex-wrap h-auto gap-1 mb-4">
              {FORM_TABS.map((tab) => (
                <TabsTrigger key={tab.value} value={tab.value} className="text-xs px-3">
                  {tab.label}
                  {Object.keys(errors).some((key) => tabForFieldPath(key.split(".")) === tab.value) && (
                    <AlertCircle className="h-3 w-3 text-red-500 ml-1" />
                  )}
                </TabsTrigger>
              ))}
            </TabsList>

            {/* ------------------------------ Basics ------------------------------ */}
            <TabsContent value="basics" className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="ct-typeName">
                  Type Name (URL segment) <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="ct-typeName"
                  placeholder="adrenal-cancer"
                  value={form.typeName}
                  onChange={(e) => handleTypeNameChange(e.target.value)}
                />
                <FieldError message={errors["typeName"]} />
                <p className="text-xs text-muted-foreground">
                  Matches the page URL: /health-library/types-of-cancer/&lt;type-name&gt;
                </p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="ct-slug">
                  Slug <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="ct-slug"
                  placeholder="adrenal-cancer"
                  value={form.slug}
                  onChange={(e) => setForm((prev) => ({ ...prev, slug: e.target.value }))}
                />
                <FieldError message={errors["slug"]} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="ct-key">
                  Key (camelCase identifier) <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="ct-key"
                  placeholder="adrenalCancer"
                  value={form.key}
                  onChange={(e) => setForm((prev) => ({ ...prev, key: e.target.value }))}
                />
                <FieldError message={errors["key"]} />
              </div>
            </TabsContent>

            {/* ------------------------------ Hero ------------------------------ */}
            <TabsContent value="hero" className="space-y-4">
              <div className="space-y-2">
                <Label>Hero Banner Image <span className="text-red-500">*</span></Label>
                <ImageKitUploader
                  value={form.heroSection.Image}
                  onChange={(val: string | { url?: string } | null) =>
                    setHero({ Image: typeof val === "string" ? val : val?.url || "" })
                  }
                  folder={IMAGEKIT_FOLDER}
                  label="Upload banner"
                  helperText="Wide banner shown at the top of the cancer type page."
                />
                <FieldError message={errors["heroSection.Image"]} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="ct-hero-title">Hero Title <span className="text-red-500">*</span></Label>
                <Input
                  id="ct-hero-title"
                  placeholder="Understanding Adrenal Cancer"
                  value={form.heroSection.title}
                  onChange={(e) => setHero({ title: e.target.value })}
                />
                <FieldError message={errors["heroSection.title"]} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="ct-hero-desc">Hero Description</Label>
                <Textarea
                  id="ct-hero-desc"
                  placeholder="Comprehensive guide to symptoms, diagnosis, and treatment optionsâ€¦"
                  value={form.heroSection.description}
                  onChange={(e) => setHero({ description: e.target.value })}
                />
                <FieldError message={errors["heroSection.description"]} />
              </div>
            </TabsContent>

            {/* ---------------------------- Overview ---------------------------- */}
            <TabsContent value="overview" className="space-y-4">
              <div className="space-y-2">
                <Label>Overview Image</Label>
                <ImageKitUploader
                  value={form.overviewSection.Image}
                  onChange={(val: string | { url?: string } | null) =>
                    setOverview({ Image: typeof val === "string" ? val : val?.url || "" })
                  }
                  folder={IMAGEKIT_FOLDER}
                  label="Upload image"
                  helperText="Shown beside the overview heading."
                />
                <FieldError message={errors["overviewSection.Image"]} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="ct-ov-h2">
                  Heading <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="ct-ov-h2"
                  placeholder="What is Adrenal Cancer?"
                  value={form.overviewSection.h2}
                  onChange={(e) => setOverview({ h2: e.target.value })}
                />
                <FieldError message={errors["overviewSection.h2"]} />
              </div>
              <div className="space-y-2">
                <Label>Paragraphs <span className="text-red-500">*</span></Label>
                {form.overviewSection.paragraphs.map((paragraph, i) => (
                  <div key={i} className="flex items-start gap-2">
                    <Textarea
                      className="min-h-[80px]"
                      placeholder={i === 0 ? "Introduction paragraphâ€¦" : "Additional paragraphâ€¦"}
                      value={paragraph}
                      onChange={(e) => updateParagraph(i, e.target.value)}
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="text-red-500 shrink-0"
                      onClick={() => removeParagraph(i)}
                      aria-label="Remove paragraph"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
                {errors["overviewSection.paragraphs"] && (
                  <p className="text-xs font-medium text-red-500">{errors["overviewSection.paragraphs"]}</p>
                )}
                <Button type="button" variant="outline" size="sm" onClick={addParagraph}>
                  <Plus className="h-4 w-4 mr-1" /> Add Paragraph
                </Button>
              </div>
            </TabsContent>

            {/* ---------------------------- Symptoms ---------------------------- */}
            <TabsContent value="symptoms" className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="ct-sy-h2">
                  Heading <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="ct-sy-h2"
                  placeholder="Symptoms of Adrenal Cancer"
                  value={form.symptomsSection.h2}
                  onChange={(e) => setSymptomsSection({ h2: e.target.value })}
                />
                <FieldError message={errors["symptomsSection.h2"]} />
              </div>
              <div className="space-y-3">
                <Label>Symptom Cards <span className="text-red-500">*</span></Label>
                {form.symptomsSection.symptoms.map((symptom, i) => (
                  <div key={i} className="border rounded-lg p-3 space-y-2 relative">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="text-red-500 absolute top-2 right-2"
                      onClick={() => removeSymptom(i)}
                      aria-label="Remove symptom"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                    <div className="space-y-1 pr-9">
                      <Input
                        placeholder="Title (e.g. Hormonal Changes)"
                        value={symptom.title}
                        onChange={(e) => updateSymptom(i, { title: e.target.value })}
                      />
                      <FieldError message={errors[`symptomsSection.symptoms.${i}.title`]} />
                      <Textarea
                        placeholder="Short description"
                        value={symptom.description}
                        onChange={(e) => updateSymptom(i, { description: e.target.value })}
                      />
                      <FieldError message={errors[`symptomsSection.symptoms.${i}.description`]} />
                    </div>
                  </div>
                ))}
                {errors["symptomsSection.symptoms"] && (
                  <p className="text-xs font-medium text-red-500">{errors["symptomsSection.symptoms"]}</p>
                )}
                <Button type="button" variant="outline" size="sm" onClick={addSymptom}>
                  <Plus className="h-4 w-4 mr-1" /> Add Symptom
                </Button>
              </div>
            </TabsContent>

            {/* ---------------------------- Diagnosis --------------------------- */}
            <TabsContent value="diagnosis" className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="ct-di-h2">
                  Heading <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="ct-di-h2"
                  placeholder="Diagnosis and Tests"
                  value={form.diagnosisSection.h2}
                  onChange={(e) => setDiagnosisSection({ h2: e.target.value })}
                />
                <FieldError message={errors["diagnosisSection.h2"]} />
              </div>
              <div className="space-y-3">
                <Label>Diagnosis Steps <span className="text-red-500">*</span></Label>
                {form.diagnosisSection.diagnosis.map((item, i) => (
                  <div key={i} className="border rounded-lg p-3 space-y-2 relative">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="text-red-500 absolute top-2 right-2"
                      onClick={() => removeDiagnosis(i)}
                      aria-label="Remove diagnosis step"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                    <div className="grid grid-cols-[80px_1fr] gap-2 pr-9">
                      <div className="space-y-1">
                        <Input
                          placeholder="1"
                          value={item.index}
                          onChange={(e) => updateDiagnosis(i, { index: e.target.value })}
                        />
                        <FieldError message={errors[`diagnosisSection.diagnosis.${i}.index`]} />
                      </div>
                      <div className="space-y-1">
                        <Input
                          placeholder="Step title (e.g. Blood and Urine Tests)"
                          value={item.h3}
                          onChange={(e) => updateDiagnosis(i, { h3: e.target.value })}
                        />
                        <FieldError message={errors[`diagnosisSection.diagnosis.${i}.h3`]} />
                      </div>
                    </div>
                    <Textarea
                      placeholder="Step description"
                      value={item.paragraph}
                      onChange={(e) => updateDiagnosis(i, { paragraph: e.target.value })}
                    />
                    <FieldError message={errors[`diagnosisSection.diagnosis.${i}.paragraph`]} />
                  </div>
                ))}
                {errors["diagnosisSection.diagnosis"] && (
                  <p className="text-xs font-medium text-red-500">{errors["diagnosisSection.diagnosis"]}</p>
                )}
                <Button type="button" variant="outline" size="sm" onClick={() => addDiagnosis(form.diagnosisSection.diagnosis.length + 1)}>
                  <Plus className="h-4 w-4 mr-1" /> Add Step
                </Button>
              </div>
              <div className="space-y-2">
                <Label>Diagnosis Image</Label>
                <ImageKitUploader
                  value={form.diagnosisSection.Image}
                  onChange={(val: string | { url?: string } | null) =>
                    setDiagnosisSection({ Image: typeof val === "string" ? val : val?.url || "" })
                  }
                  folder={IMAGEKIT_FOLDER}
                  label="Upload image"
                />
                <FieldError message={errors["diagnosisSection.Image"]} />
              </div>
            </TabsContent>

            {/* ---------------------------- Treatment --------------------------- */}
            <TabsContent value="treatment" className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="ct-tr-h2">
                  Heading <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="ct-tr-h2"
                  placeholder="Treatment Options"
                  value={form.treatementOptionsSection.h2}
                  onChange={(e) => setTreatmentSection({ h2: e.target.value })}
                />
                <FieldError message={errors["treatementOptionsSection.h2"]} />
              </div>
              <div className="space-y-3">
                <Label>Treatment Options <span className="text-red-500">*</span></Label>
                {form.treatementOptionsSection.options.map((option, i) => (
                  <div key={i} className="border rounded-lg p-3 space-y-2 relative">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="text-red-500 absolute top-2 right-2"
                      onClick={() => removeOption(i)}
                      aria-label="Remove treatment option"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                    <div className="grid grid-cols-[80px_1fr] gap-2 pr-9">
                      <div className="space-y-1">
                        <Input
                          placeholder="1"
                          value={option.h3.span}
                          onChange={(e) => updateOptionH3(i, { span: e.target.value })}
                        />
                        <FieldError message={errors[`treatementOptionsSection.options.${i}.h3.span`]} />
                      </div>
                      <div className="space-y-1">
                        <Input
                          placeholder="Option title (e.g. Surgery)"
                          value={option.h3.copy}
                          onChange={(e) => updateOptionH3(i, { copy: e.target.value })}
                        />
                        <FieldError message={errors[`treatementOptionsSection.options.${i}.h3.copy`]} />
                      </div>
                    </div>
                    <Textarea
                      className="min-h-[80px]"
                      placeholder="Option description"
                      value={option.p}
                      onChange={(e) => updateOption(i, { p: e.target.value })}
                    />
                    <FieldError message={errors[`treatementOptionsSection.options.${i}.p`]} />
                    <div className="space-y-1">
                      <FieldError message={errors[`treatementOptionsSection.options.${i}.Image`]} />
                      <ImageKitUploader
                        value={option.Image ?? ""}
                        onChange={(val: string | { url?: string } | null) =>
                          updateOption(i, { Image: typeof val === "string" ? val : val?.url || "" })
                        }
                        folder={IMAGEKIT_FOLDER}
                        label="Option image"
                        compact
                      />
                    </div>
                  </div>
                ))}
                {errors["treatementOptionsSection.options"] && (
                  <p className="text-xs font-medium text-red-500">{errors["treatementOptionsSection.options"]}</p>
                )}
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => addOption(form.treatementOptionsSection.options.length + 1)}
                >
                  <Plus className="h-4 w-4 mr-1" /> Add Option
                </Button>
              </div>
            </TabsContent>

            {/* ---------------------------- Prognosis --------------------------- */}
            <TabsContent value="prognosis" className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="ct-pr-h2">
                  Heading <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="ct-pr-h2"
                  placeholder="Prognosis and Survival Rates"
                  value={form.prognosisSection.h2}
                  onChange={(e) => setPrognosisSection({ h2: e.target.value })}
                />
                <FieldError message={errors["prognosisSection.h2"]} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="ct-pr-p">Summary Paragraph</Label>
                <Textarea
                  className="min-h-[100px]"
                  placeholder="The outlook depends on several factors includingâ€¦"
                  value={form.prognosisSection.paragraph}
                  onChange={(e) => setPrognosisSection({ paragraph: e.target.value })}
                />
                <FieldError message={errors["prognosisSection.paragraph"]} />
              </div>

              <div className="space-y-3 border rounded-lg p-3">
                <div className="flex items-center justify-between">
                  <Label>Survival Rate Table</Label>
                  {hasTable && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="text-red-500"
                      onClick={() => setPrognosisSection({ table: undefined })}
                    >
                      <Trash2 className="h-4 w-4 mr-1" /> Remove table
                    </Button>
                  )}
                </div>

                {!hasTable ? (
                  <p className="text-xs text-muted-foreground">No table â€” add one to show stage-wise survival rates.</p>
                ) : (
                  <div className="space-y-3">
                    <div className="grid grid-cols-3 gap-2">
                      {form.prognosisSection.table!.headers.map((header, pos) => (
                        <div key={pos} className="space-y-1">
                          <Input
                            placeholder={`Header ${pos + 1}`}
                            value={header}
                            onChange={(e) => updateTableHeader(pos as 0 | 1 | 2, e.target.value)}
                          />
                          <FieldError message={errors[`prognosisSection.table.headers.${pos}`]} />
                        </div>
                      ))}
                    </div>
                    {form.prognosisSection.table!.rows.map((row, i) => (
                      <div key={i} className="grid grid-cols-[1fr_2fr_1fr_auto] gap-2 items-start">
                        <div className="space-y-1">
                          <Input
                            placeholder="Stage"
                            value={row.stage}
                            onChange={(e) => updateRow(i, { stage: e.target.value })}
                          />
                          <FieldError message={errors[`prognosisSection.table.rows.${i}.stage`]} />
                        </div>
                        <div className="space-y-1">
                          <Input
                            placeholder="Description"
                            value={row.description}
                            onChange={(e) => updateRow(i, { description: e.target.value })}
                          />
                          <FieldError message={errors[`prognosisSection.table.rows.${i}.description`]} />
                        </div>
                        <div className="space-y-1">
                          <Input
                            placeholder="Survival"
                            value={row.survival}
                            onChange={(e) => updateRow(i, { survival: e.target.value })}
                          />
                          <FieldError message={errors[`prognosisSection.table.rows.${i}.survival`]} />
                        </div>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="text-red-500"
                          onClick={() => removeRow(i)}
                          aria-label="Remove stage row"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                    <Button type="button" variant="outline" size="sm" onClick={addRow}>
                      <Plus className="h-4 w-4 mr-1" /> Add Stage Row
                    </Button>
                  </div>
                )}
                {!hasTable && (
                  <Button type="button" variant="outline" size="sm" onClick={addRow}>
                    <Plus className="h-4 w-4 mr-1" /> Add Table
                  </Button>
                )}
              </div>
            </TabsContent>
          </Tabs>
        </div>

        <SheetFooter>
          <Button type="button" onClick={handleSubmit} disabled={saving} className="w-full sm:w-auto">
            {saving ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" /> Savingâ€¦
              </>
            ) : (
              <>
                <Save className="h-4 w-4 mr-2" /> Save Cancer Type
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