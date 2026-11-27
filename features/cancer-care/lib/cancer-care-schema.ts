import { z } from "zod";

/**
 * Type-safe validation schemas for the Cancer Care admin module.
 * Mirrors the JSON-inferred `CancerCareData` shape used by the public
 * /cancer-care/<slug> pages (features/cancer-care/components/CancerCarePage.tsx).
 * Data layout: `{ en: CancerCarePage[], hi: CancerCarePage[] }`, stored in the
 * `cancer-care-cms` collection (served via getCmsPageData("cancer-care")).
 */

/* ------------------------------------------------------------------ */
/* Primitive field schemas                                             */
/* ------------------------------------------------------------------ */

export const kebabSlugSchema = z
  .string()
  .trim()
  .min(1, "Required")
  .max(80, "Must be 80 characters or less")
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers and hyphens only (e.g. surgical-oncology)");

/** Required display text */
const reqTextSchema = z.string({ message: "Must be text" }).trim().min(1, "Required").max(300);

/** Optional display text (may be empty) */
const optTextSchema = z.string({ message: "Must be text" }).trim().max(2000);

/** Banner image path / CDN URL — required for the page hero. */
const reqImageSchema = z.string().trim().min(1, "Select or upload an image");

/* ------------------------------------------------------------------ */
/* Page + section schemas                                              */
/* ------------------------------------------------------------------ */

export const cancerCareSectionSchema = z.object({
  title: reqTextSchema,
  /** Multi-paragraph copy; rendered as stacked paragraphs. */
  description: z.array(optTextSchema).optional(),
  /** Bullet list items; rendered as check-marked list. */
  items: z.array(optTextSchema).optional(),
});

export type CancerCareSection = z.infer<typeof cancerCareSectionSchema>;

export const cancerCarePageSchema = z.object({
  /** URL name used by the page route, e.g. "surgical-oncology" */
  slug: kebabSlugSchema,
  /** Card + navigation display name */
  name: reqTextSchema,
  /** Hero heading */
  heroTitle: reqTextSchema,
  /** Hero sub-heading */
  heroSubtitle: reqTextSchema,
  /** Wide banner shown at the top of the page */
  bannerImage: reqImageSchema,
  /** Hero background classes (Tailwind literal, e.g. "from-teal-50 via-white to-emerald-50") */
  themeBgClass: reqTextSchema,
  sections: z.array(cancerCareSectionSchema).min(1, "Add at least one section"),
});

export type CancerCarePage = z.infer<typeof cancerCarePageSchema>;

export type CancerCareLocale = "en" | "hi";

/** Form values are identical to the stored shape (sections use re-joined text). */
export type CancerCareFormValues = CancerCarePage;

/** Hero background options offered in the form, extracted from the existing JSON. */
export const THEME_BG_OPTIONS = [
  { value: "bg-linear-to-br from-teal-50 via-white to-emerald-50", label: "Teal / Emerald" },
  { value: "bg-linear-to-br from-sky-50 via-white to-blue-50", label: "Sky / Blue" },
  { value: "bg-linear-to-br from-blue-50 via-white to-indigo-50", label: "Blue / Indigo" },
  { value: "bg-linear-to-br from-violet-50 via-white to-purple-50", label: "Violet / Purple" },
  { value: "bg-linear-to-br from-rose-50 via-white to-pink-50", label: "Rose / Pink" },
  { value: "bg-linear-to-br from-orange-50 via-white to-amber-50", label: "Orange / Amber" },
  { value: "bg-linear-to-br from-slate-50 via-white to-gray-100", label: "Slate / Gray" },
] as const;

/** Live URL for one cancer-care sub-page in a locale. */
export function cancerCareLiveHref(slug: string, locale: string): string {
  return `/${locale}/cancer-care/${slug}`;
}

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

/* ------------------------------------------------------------------ */
/* Normalizers                                                         */
/* ------------------------------------------------------------------ */

function splitLines(text?: string): string[] {
  if (!text) return [];
  return text
    .replace(/\r\n/g, "\n")
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean);
}

function joinLines(list?: string[]): string {
  return (list ?? []).join("\n");
}

/**
 * Editable section shape: description/items re-joined with newlines so a
 * multiline textarea can edit them (one paragraph / item per line).
 */
export interface EditableCancerCareSection {
  title: string;
  descriptionText: string;
  itemsText: string;
}

export interface EditableCancerCarePage {
  slug: string;
  name: string;
  heroTitle: string;
  heroSubtitle: string;
  bannerImage: string;
  themeBgClass: string;
  sections: EditableCancerCareSection[];
}

/** Normalizes any (possibly partial) stored section into an editable one. */
export function toEditableSection(raw?: Partial<CancerCareSection> | null): EditableCancerCareSection {
  return {
    title: raw?.title ?? "",
    descriptionText: joinLines(raw?.description),
    itemsText: joinLines(raw?.items),
  };
}

/**
 * Normalizes any (possibly partial) stored page into a fully-populated,
 * editable form value object.
 */
export function toEditablePageValues(raw?: Partial<CancerCarePage> | null): EditableCancerCarePage {
  return {
    slug: raw?.slug ?? "",
    name: raw?.name ?? "",
    heroTitle: raw?.heroTitle ?? "",
    heroSubtitle: raw?.heroSubtitle ?? "",
    bannerImage: raw?.bannerImage ?? "",
    themeBgClass: raw?.themeBgClass ?? THEME_BG_OPTIONS[0].value,
    sections: raw?.sections?.length
      ? raw.sections.map((s) => toEditableSection(s))
      : [toEditableSection(null)],
  };
}

/** Blank starting point for a brand new cancer-care page. */
export function createEmptyCancerCarePage(): EditableCancerCarePage {
  return toEditablePageValues(null);
}

/** Converts editable sections back into the stored shape (splits on newlines). */
export function toStoredSections(sections: EditableCancerCareSection[]): CancerCareSection[] {
  return sections.map((s) => {
    const description = splitLines(s.descriptionText);
    const items = splitLines(s.itemsText);
    return {
      title: s.title,
      ...(description.length ? { description } : {}),
      ...(items.length ? { items } : {}),
    };
  });
}

/** Editable form → stored/zod-validated payload shape. */
export function toStoredPageValues(form: EditableCancerCarePage): CancerCarePage {
  return {
    slug: form.slug.trim().toLowerCase(),
    name: form.name.trim(),
    heroTitle: form.heroTitle.trim(),
    heroSubtitle: form.heroSubtitle.trim(),
    bannerImage: form.bannerImage.trim(),
    themeBgClass: form.themeBgClass.trim(),
    sections: toStoredSections(form.sections),
  };
}

/* ------------------------------------------------------------------ */
/* Error helpers                                                       */
/* ------------------------------------------------------------------ */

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
  if (root === "slug" || root === "name") return "basics";
  if (root === "heroTitle" || root === "heroSubtitle" || root === "bannerImage" || root === "themeBgClass") {
    return "hero";
  }
  return "sections";
}

export const FORM_TABS = [
  { value: "basics", label: "Basics" },
  { value: "hero", label: "Hero" },
  { value: "sections", label: "Sections" },
] as const;
