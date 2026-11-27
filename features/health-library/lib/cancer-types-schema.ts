import { z } from "zod";
import type { CancerTypeData } from "@shared/types";

/**
 * Type-safe validation schemas for the Cancer Types admin module.
 * Mirrors the `CancerTypeData` interface in @shared/types (which is what the
 * public pages consume), so `z.infer` stays structurally compatible.
 */

/* ------------------------------------------------------------------ */
/* Primitive field schemas                                             */
/* ------------------------------------------------------------------ */

export const kebabSlugSchema = z
  .string()
  .trim()
  .min(1, "Required")
  .max(80, "Must be 80 characters or less")
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers and hyphens only (e.g. adrenal-cancer)");

export const camelKeySchema = z
  .string()
  .trim()
  .min(1, "Required")
  .max(80, "Must be 80 characters or less")
  .regex(/^[A-Za-z][A-Za-z0-9_]*$/, "Use camelCase letters, numbers and underscores only (e.g. adrenalCancer)");

/** Required display text */
const reqTextSchema = z.string({ message: "Must be text" }).trim().min(1, "Required").max(500);

/** Optional display text (may be empty) */
const optTextSchema = z.string({ message: "Must be text" }).trim().max(2000);

/** Image path / CDN URL. Hero image must be present; the rest may be empty. */
const reqImageSchema = z.string().trim().min(1, "Select or upload an image");
const optImageSchema = z.string().trim().max(500).default("");

/* ------------------------------------------------------------------ */
/* Repeating item schemas                                              */
/* ------------------------------------------------------------------ */

export const symptomItemSchema = z.object({
  title: reqTextSchema,
  description: optTextSchema,
});

export const diagnosisItemSchema = z.object({
  index: reqTextSchema,
  h3: reqTextSchema,
  paragraph: optTextSchema,
});

export const treatmentOptionItemSchema = z.object({
  h3: z.object({
    span: optTextSchema,
    copy: reqTextSchema,
  }),
  p: optTextSchema,
  Image: optImageSchema.optional(),
});

export const prognosisRowSchema = z.object({
  stage: reqTextSchema,
  description: optTextSchema,
  survival: optTextSchema,
});

export const prognosisTableSchema = z.object({
  headers: z.tuple([reqTextSchema, reqTextSchema, reqTextSchema]),
  rows: z.array(prognosisRowSchema).min(1, "Add at least one stage row"),
});

/* ------------------------------------------------------------------ */
/* Full cancer type schema                                             */
/* ------------------------------------------------------------------ */

export const cancerTypeSchema = z.object({
  /** URL name used by the page route, e.g. "adrenal-cancer" */
  typeName: kebabSlugSchema,
  slug: kebabSlugSchema,
  /** Loose API key used by other integrations, e.g. "adrenalCancer" */
  key: camelKeySchema,
  heroSection: z.object({
    Image: reqImageSchema,
    title: reqTextSchema,
    description: optTextSchema,
  }),
  overviewSection: z.object({
    Image: optImageSchema,
    h2: reqTextSchema,
    paragraphs: z.array(optTextSchema).min(1, "Add at least one paragraph"),
  }),
  symptomsSection: z.object({
    h2: reqTextSchema,
    symptoms: z.array(symptomItemSchema).min(1, "Add at least one symptom"),
  }),
  diagnosisSection: z.object({
    h2: reqTextSchema,
    diagnosis: z.array(diagnosisItemSchema).min(1, "Add at least one test"),
    Image: optImageSchema,
  }),
  treatementOptionsSection: z.object({
    h2: reqTextSchema,
    options: z.array(treatmentOptionItemSchema).min(1, "Add at least one treatment option"),
  }),
  prognosisSection: z.object({
    h2: reqTextSchema,
    paragraph: optTextSchema,
    table: prognosisTableSchema.optional(),
  }),
});

export type CancerTypeFormValues = z.infer<typeof cancerTypeSchema>;
export type SymptomItem = z.infer<typeof symptomItemSchema>;
export type DiagnosisItem = z.infer<typeof diagnosisItemSchema>;
export type TreatmentOptionItem = z.infer<typeof treatmentOptionItemSchema>;
export type PrognosisRow = z.infer<typeof prognosisRowSchema>;
export type LocaleKey = "en" | "hi";

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

/** Converts free text to a kebab-case slug. */
export function toKebabCase(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** Converts a slug like "adrenal-cancer" to a camelCase key like "adrenalCancer". */
export function toCamelCaseKey(value: string): string {
  const parts = value.trim().split(/[^a-zA-Z0-9]+/).filter(Boolean);
  if (parts.length === 0) return "";
  return parts
    .map((part, i) => (i === 0 ? part.toLowerCase() : part.charAt(0).toUpperCase() + part.slice(1).toLowerCase()))
    .join("");
}

/**
 * Normalizes any (possibly partial) stored entry into a fully-populated,
 * editable form value object with empty arrays as safe fallbacks.
 */
export function toEditableFormValues(item?: Partial<CancerTypeData> | null): CancerTypeFormValues {
  return {
    typeName: item?.typeName ?? "",
    slug: item?.slug ?? "",
    key: item?.key ?? "",
    heroSection: {
      Image: item?.heroSection?.Image ?? "",
      title: item?.heroSection?.title ?? "",
      description: item?.heroSection?.description ?? "",
    },
    overviewSection: {
      Image: item?.overviewSection?.Image ?? "",
      h2: item?.overviewSection?.h2 ?? "",
      paragraphs: item?.overviewSection?.paragraphs?.length ? [...item.overviewSection.paragraphs] : [""],
    },
    symptomsSection: {
      h2: item?.symptomsSection?.h2 ?? "",
      symptoms: item?.symptomsSection?.symptoms?.length ? item.symptomsSection.symptoms.map((s) => ({ ...s })) : [{ title: "", description: "" }],
    },
    diagnosisSection: {
      h2: item?.diagnosisSection?.h2 ?? "",
      diagnosis: item?.diagnosisSection?.diagnosis?.length
        ? item.diagnosisSection.diagnosis.map((d, i) => ({ index: d.index ?? String(i + 1), h3: d.h3 ?? "", paragraph: d.paragraph ?? "" }))
        : [{ index: "1", h3: "", paragraph: "" }],
      Image: item?.diagnosisSection?.Image ?? "",
    },
    treatementOptionsSection: {
      h2: item?.treatementOptionsSection?.h2 ?? "",
      options: item?.treatementOptionsSection?.options?.length
        ? item.treatementOptionsSection.options.map((o) => ({ h3: { ...o.h3 }, p: o.p ?? "", Image: o.Image ?? "" }))
        : [{ h3: { span: "1", copy: "" }, p: "", Image: "" }],
    },
    prognosisSection: {
      h2: item?.prognosisSection?.h2 ?? "",
      paragraph: item?.prognosisSection?.paragraph ?? "",
      table: item?.prognosisSection?.table
        ? { headers: [...item.prognosisSection.table.headers] as [string, string, string], rows: item.prognosisSection.table.rows.map((r) => ({ ...r })) }
        : undefined,
    },
  };
}

/** Blank starting point for a brand new cancer type. */
export function createEmptyCancerTypeForm(): CancerTypeFormValues {
  return toEditableFormValues(null);
}

/** Flattens a zod error into a `dotted.path -> message` map for form fields. */
export function collectFieldErrors(error: z.ZodError): Record<string, string> {
  const map: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.map(String).join(".") || "_root";
    if (!map[key]) map[key] = issue.message;
  }
  return map;
}

/** Which form tab owns a given dotted field path. */
export function tabForFieldPath(path: string[]): string {
  const root = path[0];
  if (root === "typeName" || root === "slug" || root === "key") return "basics";
  if (root === "heroSection") return "hero";
  if (root === "overviewSection") return "overview";
  if (root === "symptomsSection") return "symptoms";
  if (root === "diagnosisSection") return "diagnosis";
  if (root === "treatementOptionsSection") return "treatment";
  if (root === "prognosisSection") return "prognosis";
  return "basics";
}

export const FORM_TABS = [
  { value: "basics", label: "Basics" },
  { value: "hero", label: "Hero" },
  { value: "overview", label: "Overview" },
  { value: "symptoms", label: "Symptoms" },
  { value: "diagnosis", label: "Diagnosis" },
  { value: "treatment", label: "Treatment" },
  { value: "prognosis", label: "Prognosis" },
] as const;
