import { connectDB } from "@shared/lib/mongodb";
import {
  ADMIN_SECTION_BY_SLUG,
  PAGE_TYPE_BY_SLUG,
  PATIENT_CARE_SECTION_BY_SLUG,
  SPECIALIZED_TAB_BY_SLUG,
} from "./department-page-slugs";

/**
 * DIRECT DB RENDER for Medical Services pages managed by the Department module.
 *
 * Public page components read their content through CmsDataProvider keys
 * ("patient-care", "administrative-services", "tpa-insurance",
 * "specialized-services"). This helper pulls the matching Department
 * documents (pageType + pageContent) from MongoDB and deep-merges them over
 * the base CMS JSON content, so admin edits made in the department module go
 * live directly — with the static JSON still acting as the fallback.
 *
 * NOTE: the slug maps live in ./department-page-slugs (a client-safe module
 * with no server-only imports) so the admin editors can share them without
 * pulling mongoose into the client bundle.
 */

export {
  ADMIN_SECTION_BY_SLUG,
  PAGE_TYPE_BY_SLUG,
  PATIENT_CARE_SECTION_BY_SLUG,
  SPECIALIZED_TAB_BY_SLUG,
};


function isPlainObject(value: any): boolean {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

/**
 * Recursively merges `override` into `base` — arrays and scalars from the
 * override replace the base values wholesale, object keys merge recursively.
 */
export function deepMergeContent(base: any, override: any): any {
  if (Array.isArray(override)) return override;
  if (!isPlainObject(override)) return override !== undefined && override !== null ? override : base;
  if (!isPlainObject(base)) return override;
  const out: Record<string, any> = { ...base };
  for (const key of Object.keys(override)) {
    out[key] = deepMergeContent(base[key], override[key]);
  }
  return out;
}

/**
 * Applies Department-module content overrides for a given public page
 * (section/slug) over the base CMS page content, for the requested locale.
 *
 * @param baseDoc Content already loaded for the cmsSlug (may be null when no
 *                JSON/doc content exists yet).
 * @param section Public route section, e.g. "services" | "patient-care".
 * @param slug    Public route slug, e.g. "second-opinion".
 * @param locale  "en" | "hi" (any locale string; falls back to "en").
 */
export async function applyDepartmentOverrides(
  baseDoc: any,
  section: string,
  slug: string,
  locale: string
): Promise<any> {
  const pageType = PAGE_TYPE_BY_SLUG[slug];
  if (!pageType) return baseDoc;

  const isServicesRoute = section === "services" && (pageType === "administrative" || pageType === "specialized");
  const isPatientCareRoute = section === "patient-care" && (pageType === "patient-care" || pageType === "tpa-insurance");
  if (!isServicesRoute && !isPatientCareRoute) return baseDoc;

  try {
    const conn = await connectDB();
    if (!conn?.connection?.db) return baseDoc;

    const col = conn.connection.db.collection("departments");
    const docs =
      pageType === "specialized"
        ? await col
            .find({ pageType: "specialized", isActive: { $ne: false }, isDraft: { $ne: true } })
            .toArray()
        : await col
            .find({ pageType, slug, isActive: { $ne: false }, isDraft: { $ne: true } })
            .limit(1)
            .toArray();

    if (!docs.length) return baseDoc;

    const lang = locale?.toLowerCase().startsWith("hi") ? "hi" : "en";
    let merged = baseDoc ?? {};

    const pickLocaleContent = (doc: any): any => doc?.pageContent?.[lang] || doc?.pageContent?.en || null;

    if (pageType === "patient-care") {
      const sectionKey = PATIENT_CARE_SECTION_BY_SLUG[slug];
      const content = pickLocaleContent(docs[0]);
      if (content) {
        merged = { ...merged, [sectionKey]: deepMergeContent(merged?.[sectionKey], content) };
      }
    } else if (pageType === "tpa-insurance") {
      const content = pickLocaleContent(docs[0]);
      if (content) {
        merged = deepMergeContent(merged, content);
      }
    } else if (pageType === "administrative") {
      const sectionKey = ADMIN_SECTION_BY_SLUG[slug];
      const content = pickLocaleContent(docs[0]);
      if (content) {
        merged = { ...merged, [sectionKey]: deepMergeContent(merged?.[sectionKey], content) };
      }
    } else if (pageType === "specialized") {
      for (const doc of docs) {
        const content = pickLocaleContent(doc);
        const tabKey = doc?.pageContent?.[lang]?.tabKey || doc?.pageContent?.en?.tabKey;
        const tabData = content?.data;
        if (tabKey && tabData) {
          merged = {
            ...merged,
            services: {
              ...(merged?.services || {}),
              [tabKey]: deepMergeContent(merged?.services?.[tabKey], tabData),
            },
          };
        }
      }
    }

    return merged;
  } catch (err: any) {
    console.warn("[DEPT-PAGE-DATA] Failed to apply department overrides:", err?.message || err);
    return baseDoc;
  }
}
