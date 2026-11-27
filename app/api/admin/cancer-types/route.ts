import { NextRequest, NextResponse } from "next/server";
import { withAuth } from "@features/users/lib/api-guard";
import { PERMISSIONS } from "@features/users/lib/rbac";
import { connectDB } from "@shared/lib/mongodb";
import { getCmsPageData } from "@features/cms/lib/cms-db";
import {
  CANCER_TYPES_DOC_ID,
  CancerTypesDocument,
  type ICancerTypesDocument as ImportedCancerTypesDocument,
} from "@features/health-library/models/CancerType";
import { cancerTypeSchema, toEditableFormValues } from "@features/health-library/lib/cancer-types-schema";
import { revalidatePath } from "next/cache";
import type { CancerTypeData } from "@shared/types";
import type { HydratedDocument } from "mongoose";

/** Public pages rendered from this collection (fast-refresh after every mutation). */
const REVALIDATE_PATHS = [
  "/health-library/types-of-cancer",
  "/en/health-library/types-of-cancer",
  "/hi/health-library/types-of-cancer",
];

type LocaleKey = "en" | "hi";

type CancerTypesHydratedDocument = HydratedDocument<ImportedCancerTypesDocument>;

interface BilingualDoc {
  en: CancerTypeData[];
  hi: CancerTypeData[];
}

function isLocale(value: string | null): value is LocaleKey {
  return value === "en" || value === "hi";
}

/**
 * Loads the single bilingual document, seeding it from the static JSON
 * fallback (same data the public pages currently serve) when it does not
 * exist yet. Seeded document is persisted immediately, so subsequent GETs
 * report `source: "db"`.
 */
async function getOrSeedDocument(): Promise<{ doc: CancerTypesHydratedDocument; created: boolean }> {
  const existing = (await CancerTypesDocument.findById(CANCER_TYPES_DOC_ID)) as
    | CancerTypesHydratedDocument
    | null;

  if (existing) return { doc: existing, created: false };

  const json = (await getCmsPageData("cancer-types")) as Partial<BilingualDoc> | null;
  const seed = {
    _id: CANCER_TYPES_DOC_ID,
    en: Array.isArray(json?.en) ? json!.en : [],
    hi: Array.isArray(json?.hi) ? json!.hi : [],
  };
  const doc = (await CancerTypesDocument.create(seed)) as CancerTypesHydratedDocument;
  return { doc, created: true };
}

/** Strips unknown keys and fills section defaults via the shared normalizer + zod schema. */
function validateCancerTypePayload(raw: unknown):
  | { ok: true; data: CancerTypeData }
  | { ok: false; issues: { path: string; message: string }[] } {
  const base = toEditableFormValues(raw as Partial<CancerTypeData>);

  const parsed = cancerTypeSchema.safeParse({
    ...base,
    slug: base.slug.trim().toLowerCase(),
  });
  if (!parsed.success) {
    return {
      ok: false,
      issues: parsed.error.issues.map((issue) => ({
        path: issue.path.map(String).join("."),
        message: issue.message,
      })),
    };
  }
  return { ok: true, data: parsed.data as CancerTypeData };
}

function findIndexBySlug(list: CancerTypeData[], slug: string): number {
  return list.findIndex((t) => t.slug === slug || t.typeName === slug);
}

function hasDuplicate(list: CancerTypeData[], t: CancerTypeData, ignoreSlug?: string): boolean {
  return list.some(
    (item) =>
      item.slug !== ignoreSlug &&
      (item.slug === t.slug || item.typeName === t.typeName || item.key === t.key)
  );
}

/* ------------------------------------------------------------------ */
/* GET — full bilingual list                                           */
/* ------------------------------------------------------------------ */

export const GET = withAuth(
  async () => {
    try {
      await connectDB();
      const existing = (await CancerTypesDocument.findById(CANCER_TYPES_DOC_ID)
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
      const json = (await getCmsPageData("cancer-types")) as Partial<BilingualDoc> | null;
      return NextResponse.json({
        success: true,
        source: "json",
        en: Array.isArray(json?.en) ? json!.en : [],
        hi: Array.isArray(json?.hi) ? json!.hi : [],
      });
    } catch (error) {
      console.error("[cancer-types] GET failed:", error);
      return NextResponse.json({ error: "Failed to load cancer types" }, { status: 500 });
    }
  },
  { requiredPermission: PERMISSIONS.CONTENT_VIEW }
);

/* ------------------------------------------------------------------ */
/* POST — create a cancer type in one or both locales                  */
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
      const validation = validateCancerTypePayload(body?.data);
      if (!validation.ok) {
        return NextResponse.json({ error: "Validation failed", issues: validation.issues }, { status: 400 });
      }
      const data = validation.data;

      const { doc, created } = await getOrSeedDocument();
      const targets: LocaleKey[] = locale === "both" ? ["en", "hi"] : [locale];
      for (const target of targets) {
        if (hasDuplicate(doc[target] as CancerTypeData[], data)) {
          return NextResponse.json(
            { error: `A cancer type with the same slug, typeName or key already exists in ${target.toUpperCase()}` },
            { status: 409 }
          );
        }
        (doc[target] as CancerTypeData[]).push(target === "hi" ? structuredClone(data) : data);
      }

      doc.set("updatedBy", user.name || user.email || "");
      await doc.save();
      REVALIDATE_PATHS.forEach((path) => revalidatePath(path));

      return NextResponse.json({
        success: true,
        created,
        source: "db",
        cancerType: data,
      });
    } catch (error) {
      console.error("[cancer-types] POST failed:", error);
      return NextResponse.json({ error: "Failed to create cancer type" }, { status: 500 });
    }
  },
  { requiredPermission: PERMISSIONS.CONTENT_EDIT }
);

/* ------------------------------------------------------------------ */
/* PUT — update an existing cancer type                                */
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

      const validation = validateCancerTypePayload(body?.data);
      if (!validation.ok) {
        return NextResponse.json({ error: "Validation failed", issues: validation.issues }, { status: 400 });
      }
      const data = validation.data;

      const existing = (await CancerTypesDocument.findById(CANCER_TYPES_DOC_ID)) as
        | CancerTypesHydratedDocument
        | null;
      if (!existing) {
        return NextResponse.json({ error: "Document missing — create or reload first" }, { status: 404 });
      }

      const targets: LocaleKey[] = locale === "both" ? ["en", "hi"] : [locale];
      let replaced = 0;
      for (const target of targets) {
        const list = existing[target] as CancerTypeData[];
        const idx = findIndexBySlug(list, originalSlug);
        if (idx === -1) continue;
        if (hasDuplicate(list, data, originalSlug)) {
          return NextResponse.json(
            { error: `Another cancer type with the same slug, typeName or key exists in ${target.toUpperCase()}` },
            { status: 409 }
          );
        }
        list[idx] = target === "hi" ? structuredClone(data) : data;
        replaced += 1;
      }
      if (replaced === 0) {
        return NextResponse.json({ error: `Cancer type "${originalSlug}" not found` }, { status: 404 });
      }

      existing.set("updatedBy", user.name || user.email || "");
      await existing.save(); // saves all locales that were mutated in place
      REVALIDATE_PATHS.forEach((path) => revalidatePath(path));

      return NextResponse.json({ success: true, replaced, cancerType: data });
    } catch (error) {
      console.error("[cancer-types] PUT failed:", error);
      return NextResponse.json({ error: "Failed to update cancer type" }, { status: 500 });
    }
  },
  { requiredPermission: PERMISSIONS.CONTENT_EDIT }
);

/* ------------------------------------------------------------------ */
/* DELETE — remove a cancer type from one or both locales              */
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

      const existing = (await CancerTypesDocument.findById(CANCER_TYPES_DOC_ID)) as
        | CancerTypesHydratedDocument
        | null;
      if (!existing) {
        return NextResponse.json({ error: "Document missing" }, { status: 404 });
      }

      const targets: LocaleKey[] = locale === "both" ? ["en", "hi"] : [locale];
      let removed = 0;
      for (const target of targets) {
        const list = existing[target] as CancerTypeData[];
        const idx = findIndexBySlug(list, slug);
        if (idx !== -1) {
          list.splice(idx, 1);
          removed += 1;
        }
      }
      if (removed === 0) {
        return NextResponse.json({ error: `Cancer type "${slug}" not found` }, { status: 404 });
      }

      await existing.save();
      REVALIDATE_PATHS.forEach((path) => revalidatePath(path));

      return NextResponse.json({ success: true, removed });
    } catch (error) {
      console.error("[cancer-types] DELETE failed:", error);
      return NextResponse.json({ error: "Failed to delete cancer type" }, { status: 500 });
    }
  },
  { requiredPermission: PERMISSIONS.CONTENT_EDIT }
);

/* ------------------------------------------------------------------ */
/* (Revalidation is done via the top-level `revalidatePath` import)    */
/* ------------------------------------------------------------------ */
