import { NextRequest, NextResponse } from "next/server";
import { withAuth } from "@features/users/lib/api-guard";
import { PERMISSIONS } from "@features/users/lib/rbac";
import { connectDB } from "@shared/lib/mongodb";
import { getCmsPageData } from "@features/cms/lib/cms-db";
import {
  CANCER_CARE_DOC_ID,
  CancerCareDocument,
  type ICancerCareDocument as ImportedCancerCareDocument,
} from "@features/cancer-care/models/CancerCare";
import {
  cancerCarePageSchema,
  toEditablePageValues,
  toStoredPageValues,
} from "@features/cancer-care/lib/cancer-care-schema";
import type { CancerCarePage } from "@features/cancer-care/lib/cancer-care-schema";
import { revalidatePath } from "next/cache";
import type { HydratedDocument } from "mongoose";

type LocaleKey = "en" | "hi";

interface BilingualDoc {
  en: CancerCarePage[];
  hi: CancerCarePage[];
}

type CancerCareHydratedDocument = HydratedDocument<ImportedCancerCareDocument>;

/** The current public sub-pages rendered from this collection. */
const CURRENT_SLUGS = [
  "preventive-oncology",
  "surgical-oncology",
  "medical-oncology-and-hemato-oncology",
  "radiation-oncology",
  "multidisciplinary-tumour-board",
  "advanced-technology",
  "patient-centric-care",
];

/** Bare + per-locale paths for every public cancer-care page. */
const REVALIDATE_PATHS = CURRENT_SLUGS.flatMap((slug) => [
  `/cancer-care/${slug}`,
  `/en/cancer-care/${slug}`,
  `/hi/cancer-care/${slug}`,
]);

function isLocale(value: string | null): value is LocaleKey {
  return value === "en" || value === "hi";
}

/**
 * Loads the single bilingual document, seeding it from the static JSON
 * fallback (same data the public pages currently serve) when it does not
 * exist yet. Seeded document is persisted immediately, so subsequent GETs
 * report `source: "db"`.
 */
async function getOrSeedDocument(): Promise<{ doc: CancerCareHydratedDocument; created: boolean }> {
  const existing = (await CancerCareDocument.findById(CANCER_CARE_DOC_ID)) as
    | CancerCareHydratedDocument
    | null;

  if (existing) return { doc: existing, created: false };

  const json = (await getCmsPageData("cancer-care")) as Partial<BilingualDoc> | null;
  const seed = {
    _id: CANCER_CARE_DOC_ID,
    en: Array.isArray(json?.en) ? json!.en : [],
    hi: Array.isArray(json?.hi) ? json!.hi : [],
  };
  const doc = (await CancerCareDocument.create(seed)) as CancerCareHydratedDocument;
  return { doc, created: true };
}

/** Strips unknown keys and fills section defaults via the shared normalizer + zod schema. */
function validateCancerCarePayload(
  raw: unknown
): { ok: true; data: CancerCarePage } | { ok: false; issues: { path: string; message: string }[] } {
  const base = toStoredPageValues(toEditablePageValues(raw as Partial<CancerCarePage>));

  const parsed = cancerCarePageSchema.safeParse(base);
  if (!parsed.success) {
    return {
      ok: false,
      issues: parsed.error.issues.map((issue) => ({
        path: issue.path.map(String).join("."),
        message: issue.message,
      })),
    };
  }
  return { ok: true, data: parsed.data };
}

function findIndexBySlug(list: CancerCarePage[], slug: string): number {
  return list.findIndex((p) => p.slug === slug);
}

function hasDuplicate(list: CancerCarePage[], slug: string, ignoreSlug?: string): boolean {
  return list.some((item) => item.slug !== ignoreSlug && item.slug === slug);
}

/* ------------------------------------------------------------------ */
/* GET — full bilingual list                                           */
/* ------------------------------------------------------------------ */

export const GET = withAuth(
  async () => {
    try {
      await connectDB();
      const existing = (await CancerCareDocument.findById(CANCER_CARE_DOC_ID)
        .lean()) as { en?: unknown[]; hi?: unknown[] } | null;

      if (existing && Array.isArray(existing.en) && Array.isArray(existing.hi)) {
        return NextResponse.json({
          success: true,
          source: "db",
          en: existing.en,
          hi: existing.hi,
        });
      }

      // No document yet — surface the static JSON the public pages currently serve.
      const json = (await getCmsPageData("cancer-care")) as Partial<BilingualDoc> | null;
      return NextResponse.json({
        success: true,
        source: "json",
        en: Array.isArray(json?.en) ? json!.en : [],
        hi: Array.isArray(json?.hi) ? json!.hi : [],
      });
    } catch (error) {
      console.error("[cancer-care] GET failed:", error);
      return NextResponse.json({ error: "Failed to load cancer-care pages" }, { status: 500 });
    }
  },
  { requiredPermission: PERMISSIONS.CONTENT_VIEW }
);

/* ------------------------------------------------------------------ */
/* POST — create a sub-page in one or both locales                     */
/* ------------------------------------------------------------------ */

export const POST = withAuth(
  async (req: NextRequest, { user }) => {
    try {
      await connectDB();
      const body = await req.json();
      const locale = body?.locale;
      if (!isLocale(locale) && locale !== "both") {
        return NextResponse.json({ error: "locale must be 'en', 'hi' or 'both'" }, { status: 400 });
      }
      const validation = validateCancerCarePayload(body?.data);
      if (!validation.ok) {
        return NextResponse.json({ error: "Validation failed", issues: validation.issues }, { status: 400 });
      }
      const data = validation.data;

      const { doc, created } = await getOrSeedDocument();
      const targets: LocaleKey[] = locale === "both" ? ["en", "hi"] : [locale];
      for (const target of targets) {
        if (hasDuplicate(doc[target] as CancerCarePage[], data.slug)) {
          return NextResponse.json(
            { error: `A cancer-care page with slug "${data.slug}" already exists in ${target.toUpperCase()}` },
            { status: 409 }
          );
        }
        (doc[target] as CancerCarePage[]).push(target === "hi" ? structuredClone(data) : data);
      }

      doc.set("updatedBy", user.name || user.email || "");
      await doc.save();
      revalidatePath(`/cancer-care/${data.slug}`);
      revalidatePath(`/en/cancer-care/${data.slug}`);
      revalidatePath(`/hi/cancer-care/${data.slug}`);

      return NextResponse.json({
        success: true,
        created,
        source: "db",
        page: data,
      });
    } catch (error) {
      console.error("[cancer-care] POST failed:", error);
      return NextResponse.json({ error: "Failed to create cancer-care page" }, { status: 500 });
    }
  },
  { requiredPermission: PERMISSIONS.CONTENT_EDIT }
);

/* ------------------------------------------------------------------ */
/* PUT — update an existing sub-page                                   */
/* ------------------------------------------------------------------ */

export const PUT = withAuth(
  async (req: NextRequest, { user }) => {
    try {
      await connectDB();
      const body = await req.json();
      const { locale, originalSlug } = body ?? {};
      if (!isLocale(locale) && locale !== "both") {
        return NextResponse.json({ error: "locale must be 'en', 'hi' or 'both'" }, { status: 400 });
      }
      if (typeof originalSlug !== "string" || !originalSlug) {
        return NextResponse.json({ error: "originalSlug is required for updates" }, { status: 400 });
      }

      const validation = validateCancerCarePayload(body?.data);
      if (!validation.ok) {
        return NextResponse.json({ error: "Validation failed", issues: validation.issues }, { status: 400 });
      }
      const data = validation.data;

      const existing = (await CancerCareDocument.findById(CANCER_CARE_DOC_ID)) as
        | CancerCareHydratedDocument
        | null;
      if (!existing) {
        return NextResponse.json({ error: "Document missing — create or reload first" }, { status: 404 });
      }

      const targets: LocaleKey[] = locale === "both" ? ["en", "hi"] : [locale];
      let replaced = 0;
      for (const target of targets) {
        const list = existing[target] as CancerCarePage[];
        const idx = findIndexBySlug(list, originalSlug);
        if (idx === -1) continue;
        if (hasDuplicate(list, data.slug, originalSlug)) {
          return NextResponse.json(
            { error: `Another cancer-care page with slug "${data.slug}" exists in ${target.toUpperCase()}` },
            { status: 409 }
          );
        }
        list[idx] = target === "hi" ? structuredClone(data) : data;
        replaced += 1;
      }
      if (replaced === 0) {
        return NextResponse.json({ error: `Cancer-care page "${originalSlug}" not found` }, { status: 404 });
      }

      existing.set("updatedBy", user.name || user.email || "");
      await existing.save(); // saves all locales that were mutated in place

      // Revalidate both the old and the new path (the slug may have changed).
      const affectedSlugs = Array.from(new Set([originalSlug, data.slug]));
      const paths = affectedSlugs.flatMap((slug) => [
        `/cancer-care/${slug}`,
        `/en/cancer-care/${slug}`,
        `/hi/cancer-care/${slug}`,
      ]);
      // Revalidating an unknown path is a no-op, so also refresh the current set.
      paths.push(...REVALIDATE_PATHS);
      Array.from(new Set(paths)).forEach((path) => revalidatePath(path));

      return NextResponse.json({ success: true, replaced, page: data });
    } catch (error) {
      console.error("[cancer-care] PUT failed:", error);
      return NextResponse.json({ error: "Failed to update cancer-care page" }, { status: 500 });
    }
  },
  { requiredPermission: PERMISSIONS.CONTENT_EDIT }
);

/* ------------------------------------------------------------------ */
/* DELETE — remove a sub-page from one or both locales                 */
/* ------------------------------------------------------------------ */

export const DELETE = withAuth(
  async (req: NextRequest) => {
    try {
      await connectDB();
      const { searchParams } = new URL(req.url);
      const slug = searchParams.get("slug");
      const locale = searchParams.get("locale");
      if (!slug) {
        return NextResponse.json({ error: "slug query param is required" }, { status: 400 });
      }
      if (!isLocale(locale) && locale !== "both") {
        return NextResponse.json({ error: "locale must be 'en', 'hi' or 'both'" }, { status: 400 });
      }

      const existing = (await CancerCareDocument.findById(CANCER_CARE_DOC_ID)) as
        | CancerCareHydratedDocument
        | null;
      if (!existing) {
        return NextResponse.json({ error: "Document missing" }, { status: 404 });
      }

      const targets: LocaleKey[] = locale === "both" ? ["en", "hi"] : [locale];
      let removed = 0;
      for (const target of targets) {
        const list = existing[target] as CancerCarePage[];
        const idx = findIndexBySlug(list, slug);
        if (idx !== -1) {
          list.splice(idx, 1);
          removed += 1;
        }
      }
      if (removed === 0) {
        return NextResponse.json({ error: `Cancer-care page "${slug}" not found` }, { status: 404 });
      }

      await existing.save();
      REVALIDATE_PATHS.forEach((path) => revalidatePath(path));

      return NextResponse.json({ success: true, removed });
    } catch (error) {
      console.error("[cancer-care] DELETE failed:", error);
      return NextResponse.json({ error: "Failed to delete cancer-care page" }, { status: 500 });
    }
  },
  { requiredPermission: PERMISSIONS.CONTENT_EDIT }
);
