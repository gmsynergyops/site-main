import { z } from "zod";
import { isIconColorClass } from "@features/health-library/lib/icon-colors";

/**
 * Type-safe validation schemas for the Patient Education admin module.
 * Mirrors the JSON-inferred `PatientEducationCMSData` shape used by the
 * public pages (features/health-library/components/patient-education/*).
 * Data layout: `{ en: {...}, hi: {...} }`, each locale containing the
 * four fixed pages below, stored in the `patient-education-cms` collection.
 */

/* Valid lucide icon keys (kept in sync with patientEducationIconMap in
   features/health-library/data/cms-json/usePatientEducationData.ts). */
export const PATIENT_EDUCATION_ICON_KEYS = [
  "ShieldCheck",
  "Salad",
  "Dumbbell",
  "CupSoda",
  "Sun",
  "Syringe",
  "HeartPulse",
  "Stethoscope",
  "FileSearch",
  "ScanLine",
  "FileCheck",
  "FileBarChart2",
  "Brain",
  "GlassWater",
  "Apple",
  "MoonStar",
  "Landmark",
  "Radiation",
  "FlaskConical",
  "Pill",
] as const;

export type PatientEducationIconKey = (typeof PATIENT_EDUCATION_ICON_KEYS)[number];

export function isPatientEducationIconKey(value: string): value is PatientEducationIconKey {
  return (PATIENT_EDUCATION_ICON_KEYS as readonly string[]).includes(value);
}

/* ------------------------------------------------------------------ */
/* Primitive field schemas                                             */
/* ------------------------------------------------------------------ */

const reqTextSchema = z.string({ message: "Must be text" }).trim().min(1, "Required").max(300);
const optTextSchema = z.string({ message: "Must be text" }).trim().max(2000);
const optIdSchema = z.string().trim().max(80).default("");
const reqImageSchema = z.string().trim().min(1, "Select or upload a banner image");

const iconKeySchema = z
  .string()
  .trim()
  .max(40)
  .refine((v) => !v || isPatientEducationIconKey(v), "Pick one of the available icons");

const iconColorSchema = z
  .string()
  .trim()
  .max(40)
  .refine((v) => !v || isIconColorClass(v), "Pick a color from the Tailwind palette");

/* ------------------------------------------------------------------ */
/* Repeating item + section schemas                                    */
/* ------------------------------------------------------------------ */

export const patientEducationItemSchema = z.object({
  title: reqTextSchema,
  description: optTextSchema,
  iconKey: iconKeySchema,
  iconColor: iconColorSchema,
});

export type PatientEducationItem = z.infer<typeof patientEducationItemSchema>;

export const heroSchema = z.object({
  banner: reqImageSchema,
  title: reqTextSchema,
});

export const introSchema = z.object({
  title: reqTextSchema,
  description: optTextSchema,
});

/* ------------------------------------------------------------------ */
/* The four fixed pages                                                */
/* ------------------------------------------------------------------ */

export const cancerPreventionSchema = z.object({
  id: optIdSchema,
  slug: optIdSchema,
  hero: heroSchema,
  intro: introSchema,
  tipsSection: z.object({
    title: reqTextSchema,
    tips: z.array(patientEducationItemSchema).min(1, "Add at least one tip"),
  }),
});

export const diagnosisAndStagingSchema = z.object({
  id: optIdSchema,
  slug: optIdSchema,
  hero: heroSchema,
  intro: introSchema,
  stagesSection: z.object({
    title: reqTextSchema,
    stages: z.array(patientEducationItemSchema).min(1, "Add at least one stage"),
  }),
});

export const nutritionAndWellnessSchema = z.object({
  id: optIdSchema,
  slug: optIdSchema,
  hero: heroSchema,
  intro: introSchema,
  tipsSection: z.object({
    title: reqTextSchema,
    tips: z.array(patientEducationItemSchema).min(1, "Add at least one tip"),
  }),
});

export const treatmentOptionsSchema = z.object({
  id: optIdSchema,
  slug: optIdSchema,
  hero: heroSchema,
  intro: introSchema,
  treatmentsSection: z.object({
    title: reqTextSchema,
    treatments: z.array(patientEducationItemSchema).min(1, "Add at least one treatment"),
  }),
});

export const patientEducationSchema = z.object({
  cancerPrevention: cancerPreventionSchema,
  diagnosisAndStaging: diagnosisAndStagingSchema,
  nutritionAndWellness: nutritionAndWellnessSchema,
  treatmentOptions: treatmentOptionsSchema,
});

/** z.infer output — matches the serving contract for CmsDataProvider["patient-education"]. */
export type PatientEducationFormValues = z.infer<typeof patientEducationSchema>;

export type CancerPreventionPage = z.infer<typeof cancerPreventionSchema>;
export type DiagnosisAndStagingPage = z.infer<typeof diagnosisAndStagingSchema>;
export type NutritionAndWellnessPage = z.infer<typeof nutritionAndWellnessSchema>;
export type TreatmentOptionsPage = z.infer<typeof treatmentOptionsSchema>;

export type PatientEducationPageKey =
  | "cancerPrevention"
  | "diagnosisAndStaging"
  | "nutritionAndWellness"
  | "treatmentOptions";

export type AnyPatientEducationPage =
  | CancerPreventionPage
  | DiagnosisAndStagingPage
  | NutritionAndWellnessPage
  | TreatmentOptionsPage;

/** Maps a page key to its exact concrete editable type. */
export type PageValueOf<K extends PatientEducationPageKey> = K extends "cancerPrevention"
  ? CancerPreventionPage
  : K extends "diagnosisAndStaging"
    ? DiagnosisAndStagingPage
    : K extends "nutritionAndWellness"
      ? NutritionAndWellnessPage
      : TreatmentOptionsPage;

export type PatientEducationLocale = "en" | "hi";

/** Which repeater section each page uses (for generic form handling). */
export const PAGE_CONFIG: Record<
  PatientEducationPageKey,
  {
    label: string;
    liveSlug: string;
    itemsSectionKey: "tipsSection" | "stagesSection" | "treatmentsSection";
    itemsLabel: string;
    itemsAddLabel: string;
    bannerFolder: string;
  }
> = {
  cancerPrevention: {
    label: "Cancer Prevention",
    liveSlug: "prevention",
    itemsSectionKey: "tipsSection",
    itemsLabel: "Prevention Tips",
    itemsAddLabel: "Add Tip",
    bannerFolder: "/hospital-cms/patient-education",
  },
  diagnosisAndStaging: {
    label: "Diagnosis & Staging",
    liveSlug: "diagnosis",
    itemsSectionKey: "stagesSection",
    itemsLabel: "Diagnosis Stages",
    itemsAddLabel: "Add Stage",
    bannerFolder: "/hospital-cms/patient-education",
  },
  nutritionAndWellness: {
    label: "Nutrition & Wellness",
    liveSlug: "nutrition",
    itemsSectionKey: "tipsSection",
    itemsLabel: "Nutrition Tips",
    itemsAddLabel: "Add Tip",
    bannerFolder: "/hospital-cms/patient-education",
  },
  treatmentOptions: {
    label: "Treatment Options",
    liveSlug: "treatments",
    itemsSectionKey: "treatmentsSection",
    itemsLabel: "Treatments",
    itemsAddLabel: "Add Treatment",
    bannerFolder: "/hospital-cms/patient-education",
  },
};

export const PATIENT_EDUCATION_PAGE_KEYS = Object.keys(PAGE_CONFIG) as PatientEducationPageKey[];

/** Live URL for a page in a locale. */
export function patientEducationLiveHref(pageKey: PatientEducationPageKey, locale: string): string {
  return `/${locale}/health-library/${PAGE_CONFIG[pageKey].liveSlug}`;
}

/* ------------------------------------------------------------------ */
/* Normalizers                                                         */
/* ------------------------------------------------------------------ */

function normalizeItem(item?: Partial<PatientEducationItem> | null): PatientEducationItem {
  const iconColor = typeof item?.iconColor === "string" ? item.iconColor : "";
  return {
    title: item?.title ?? "",
    description: item?.description ?? "",
    iconKey: item?.iconKey && isPatientEducationIconKey(item.iconKey) ? item.iconKey : "",
    iconColor: isIconColorClass(iconColor) ? iconColor : "",
  };
}

function normalizeList(list?: Partial<PatientEducationItem>[] | null): PatientEducationItem[] {
  if (list?.length) return list.map((entry) => normalizeItem(entry));
  return [{ title: "", description: "", iconKey: "", iconColor: "" }];
}

function normalizeHero(hero?: Partial<{ banner: string; title: string }> | null) {
  return {
    banner: hero?.banner ?? "",
    title: hero?.title ?? "",
  };
}

function normalizeIntro(intro?: Partial<{ title: string; description: string }> | null) {
  return {
    title: intro?.title ?? "",
    description: intro?.description ?? "",
  };
}

/** Loose raw page (any of the four JSON shapes). */
export type RawPatientEducationPage = {
  id?: string;
  slug?: string;
  hero?: Partial<{ banner: string; title: string }> | null;
  intro?: Partial<{ title: string; description: string }> | null;
  tipsSection?: { title?: string; tips?: Partial<PatientEducationItem>[] | null } | null;
  stagesSection?: { title?: string; stages?: Partial<PatientEducationItem>[] | null } | null;
  treatmentsSection?: { title?: string; treatments?: Partial<PatientEducationItem>[] | null } | null;
};

/** Normalizes any JSON-shaped page into a concrete, fully-populated one. */
export function toEditablePage(raw?: Partial<RawPatientEducationPage> | null): AnyPatientEducationPage {
  const id = raw?.id ?? "";
  const slug = raw?.slug ?? "";
  const hero = normalizeHero(raw?.hero);
  const intro = normalizeIntro(raw?.intro);

  if (raw?.treatmentsSection) {
    return {
      id,
      slug,
      hero,
      intro,
      treatmentsSection: {
        title: raw.treatmentsSection.title ?? "",
        treatments: normalizeList(raw.treatmentsSection.treatments),
      },
    };
  }
  if (raw?.stagesSection) {
    return {
      id,
      slug,
      hero,
      intro,
      stagesSection: {
        title: raw.stagesSection.title ?? "",
        stages: normalizeList(raw.stagesSection.stages),
      },
    };
  }
  return {
    id,
    slug,
    hero,
    intro,
    tipsSection: {
      title: raw?.tipsSection?.title ?? "",
      tips: normalizeList(raw?.tipsSection?.tips),
    },
  };
}

/** Blank page object for a given key (correct section shape included). */
export function emptyPageFor(pageKey: PatientEducationPageKey): AnyPatientEducationPage {
  return toEditablePage(
    pageKey === "treatmentOptions"
      ? { treatmentsSection: { title: "", treatments: [] } }
      : pageKey === "diagnosisAndStaging"
        ? { stagesSection: { title: "", stages: [] } }
        : null
  );
}

/** Reads the page's { title, items } repeater regardless of section kind. */
export function pageSection(page: AnyPatientEducationPage): {
  title: string;
  items: PatientEducationItem[];
} {
  if ("tipsSection" in page) return { title: page.tipsSection.title, items: page.tipsSection.tips };
  if ("stagesSection" in page) return { title: page.stagesSection.title, items: page.stagesSection.stages };
  return { title: page.treatmentsSection.title, items: page.treatmentsSection.treatments };
}

/** Rebuilds the page preserving hero/intro/id/slug but replacing the list section. */
export function applyPageSection<K extends PatientEducationPageKey>(
  pageKey: K,
  page: PageValueOf<K>,
  section: { title: string; items: PatientEducationItem[] }
): PageValueOf<K> {
  switch (pageKey) {
    case "treatmentOptions":
      return {
        ...(page as TreatmentOptionsPage),
        treatmentsSection: { title: section.title, treatments: section.items },
      } as unknown as PageValueOf<K>;
    case "diagnosisAndStaging":
      return {
        ...(page as DiagnosisAndStagingPage),
        stagesSection: { title: section.title, stages: section.items },
      } as unknown as PageValueOf<K>;
    default:
      return {
        ...(page as CancerPreventionPage),
        tipsSection: { title: section.title, tips: section.items },
      } as unknown as PageValueOf<K>;
  }
}

/** Normalizes any (possibly partial) stored document into a fully editable one. */
export function toEditablePatientEducation(
  raw?: Partial<PatientEducationFormValues> | null
): PatientEducationFormValues {
  return {
    cancerPrevention: toEditablePage(raw?.cancerPrevention) as CancerPreventionPage,
    diagnosisAndStaging: toEditablePage(raw?.diagnosisAndStaging) as DiagnosisAndStagingPage,
    nutritionAndWellness: toEditablePage(raw?.nutritionAndWellness) as NutritionAndWellnessPage,
    treatmentOptions: toEditablePage(raw?.treatmentOptions) as TreatmentOptionsPage,
  };
}

/* ------------------------------------------------------------------ */
/* Error helpers                                                       */
/* ------------------------------------------------------------------ */

export function collectFieldErrors(error: z.ZodError): Record<string, string> {
  const map: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.map(String).join(".") || "_root";
    if (!map[key]) map[key] = issue.message;
  }
  return map;
}

export function tabForFieldPath(path: string[]): string {
  const root = path[0];
  if (root === "hero") return "hero";
  if (root === "intro") return "intro";
  if (root === "tipsSection" || root === "stagesSection" || root === "treatmentsSection") return "items";
  return "hero";
}
