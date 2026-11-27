import { z } from "zod";

/**
 * Type-safe validation schemas for the FAQs admin module.
 * Mirrors the JSON-inferred `FaqsCMSData` shape used by the public FAQ page
 * (features/health-library/components/faqs/Faqs.tsx). Data layout:
 * `{ en, hi }`, each locale holding the four fixed categories below, stored
 * in the `health-faqs-cms` collection (served via getCmsPageData("health-faqs")).
 */

/* ------------------------------------------------------------------ */
/* Primitive field schemas                                             */
/* ------------------------------------------------------------------ */

const reqTextSchema = z.string({ message: "Must be text" }).trim().min(1, "Required").max(300);
const optTextSchema = z.string({ message: "Must be text" }).trim().max(2000);
const optIdSchema = z.string().trim().max(80).default("");

/* ------------------------------------------------------------------ */
/* Category + question schemas                                         */
/* ------------------------------------------------------------------ */

export const faqQuestionSchema = z.object({
  id: optIdSchema,
  question: reqTextSchema,
  answer: reqTextSchema,
});

export type FaqQuestion = z.infer<typeof faqQuestionSchema>;

export const faqCategorySchema = z.object({
  id: optIdSchema,
  title: reqTextSchema,
  p1: reqTextSchema,
  p2: optTextSchema,
  questions: z.array(faqQuestionSchema).min(1, "Add at least one question"),
});

export type FaqCategory = z.infer<typeof faqCategorySchema>;

export const faqsSchema = z.object({
  general: faqCategorySchema,
  beforeVisit: faqCategorySchema,
  duringTreatment: faqCategorySchema,
  afterTreatment: faqCategorySchema,
});

/** z.infer output — matches the serving contract for CmsDataProvider["health-faqs"]. */
export type FaqsFormValues = z.infer<typeof faqsSchema>;

export type FaqCategoryKey = "general" | "beforeVisit" | "duringTreatment" | "afterTreatment";

export type FaqLocale = "en" | "hi";

/** Anchor id used by the public page sections (id="..." + /faqs#anchor links). */
export const FAQ_CATEGORY_CONFIG: Record<
  FaqCategoryKey,
  { label: string; anchor: string; description: string }
> = {
  general: {
    label: "General Questions",
    anchor: "general",
    description: "Hospital overview, services, insurance & payments",
  },
  beforeVisit: {
    label: "Before You Visit",
    anchor: "before-visit",
    description: "Appointments, documents & first-visit preparation",
  },
  duringTreatment: {
    label: "During Treatment",
    anchor: "during-treatment",
    description: "Chemotherapy, stays, meals & support services",
  },
  afterTreatment: {
    label: "After Treatment",
    anchor: "after-treatment",
    description: "Follow-ups, rehabilitation & long-term care",
  },
};

export const FAQ_CATEGORY_KEYS = Object.keys(
  FAQ_CATEGORY_CONFIG
) as FaqCategoryKey[];

/** Live URL for the public FAQ page in a locale. */
export function faqsLiveHref(locale: string): string {
  return `/${locale}/health-library/faqs`;
}

/** Anchor link for one category section on the public FAQ page. */
export function faqCategoryHref(categoryKey: FaqCategoryKey, locale: string): string {
  return `${faqsLiveHref(locale)}#${FAQ_CATEGORY_CONFIG[categoryKey].anchor}`;
}

/* ------------------------------------------------------------------ */
/* Normalizers                                                         */
/* ------------------------------------------------------------------ */

/** Suggests an id from the question text (camelCase-ish, JSON-faithful). */
function suggestQuestionId(question: string, index: number): string {
  const camel = question
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((w, i) => (i === 0 ? w : w.charAt(0).toUpperCase() + w.slice(1)))
    .join("")
    .slice(0, 60);
  return camel || `q${index + 1}`;
}

function normalizeQuestion(
  question?: Partial<FaqQuestion> | null,
  index = 0
): FaqQuestion {
  return {
    id: question?.id ?? suggestQuestionId(question?.question ?? "", index),
    question: question?.question ?? "",
    answer: question?.answer ?? "",
  };
}

function normalizeCategory(raw?: Partial<FaqCategory> | null): FaqCategory {
  return {
    id: raw?.id ?? "",
    title: raw?.title ?? "",
    p1: raw?.p1 ?? "",
    p2: raw?.p2 ?? "",
    questions: raw?.questions?.length
      ? raw.questions.map((q, i) => normalizeQuestion(q, i))
      : [{ id: "q1", question: "", answer: "" }],
  };
}

/** Normalizes any (possibly partial) stored category into a fully editable one. */
export function toEditableCategory(
  raw?: Partial<FaqCategory> | null
): FaqCategory {
  return normalizeCategory(raw);
}

/** Normalizes any (possibly partial) stored document into a fully editable one. */
export function toEditableFaqs(
  raw?: Partial<FaqsFormValues> | null
): FaqsFormValues {
  return {
    general: normalizeCategory(
      raw?.general as Partial<FaqCategory> | null | undefined
    ),
    beforeVisit: normalizeCategory(
      raw?.beforeVisit as Partial<FaqCategory> | null | undefined
    ),
    duringTreatment: normalizeCategory(
      raw?.duringTreatment as Partial<FaqCategory> | null | undefined
    ),
    afterTreatment: normalizeCategory(
      raw?.afterTreatment as Partial<FaqCategory> | null | undefined
    ),
  };
}

export function emptyCategory(): FaqCategory {
  return normalizeCategory(null);
}

/** Reads a locale's category from the full document, tolerating unknown data. */
export function categoryFor(
  doc: FaqsFormValues | null,
  categoryKey: FaqCategoryKey
): FaqCategory | null {
  return doc ? (doc[categoryKey] as FaqCategory | undefined) ?? null : null;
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
  if (root === "questions") return "questions";
  return "info";
}
