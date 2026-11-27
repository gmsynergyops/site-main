import { NextRequest, NextResponse } from "next/server";
import { withAuth } from "@features/users/lib/api-guard";
import { PERMISSIONS } from "@features/users/lib/rbac";
import { connectDB } from "@shared/lib/mongodb";
import { getCmsPageData } from "@features/cms/lib/cms-db";
import { revalidatePath } from "next/cache";
import {
  FAQS_DOC_ID,
  FaqsDocument,
  type IFaqsDocument as ImportedFaqsDocument,
} from "@features/health-library/models/Faq";
import {
  faqsSchema,
  toEditableFaqs,
} from "@features/health-library/lib/faqs-schema";
import type { FaqsFormValues, FaqLocale } from "@features/health-library/lib/faqs-schema";
import type { HydratedDocument } from "mongoose";

type FaqsHydratedDocument = HydratedDocument<ImportedFaqsDocument>;

/** Public pages rendered from this collection. */
const REVALIDATE_PATHS = [
  "/health-library/faqs",
  "/en/health-library/faqs",
  "/hi/health-library/faqs",
];

function isLocale(value: string): value is FaqLocale {
  return value === "en" || value === "hi";
}

/**
 * Loads the single bilingual document, seeding it from the static JSON
 * fallback (the data the public page currently serves) when it does not
 * exist yet. The seed is persisted immediately.
 */
async function getOrSeedDocument(): Promise<{
  doc: FaqsHydratedDocument;
  created: boolean;
}> {
  const existing = (await FaqsDocument.findById(FAQS_DOC_ID)) as
    | FaqsHydratedDocument
    | null;

  if (existing) return { doc: existing, created: false };

  const json = (await getCmsPageData("health-faqs")) as
    | Partial<{ en: FaqsFormValues; hi: FaqsFormValues }>
    | null;
  const seed = {
    _id: FAQS_DOC_ID,
    en: toEditableFaqs(json?.en ?? {}),
    hi: toEditableFaqs(json?.hi ?? {}),
  };
  const doc = (await FaqsDocument.create(seed)) as FaqsHydratedDocument;
  return { doc, created: true };
}

/* ------------------------------------------------------------------ */
/* GET — full bilingual document                                       */
/* ------------------------------------------------------------------ */

export const GET = withAuth(
  async () => {
    try {
      await connectDB();
      const existing = (await FaqsDocument.findById(FAQS_DOC_ID)
        .lean()) as Partial<ImportedFaqsDocument> | null;

      if (existing && existing.en && existing.hi) {
        return NextResponse.json({
          success: true,
          source: "db",
          en: existing.en,
          hi: existing.hi,
        });
      }

      // No document yet — surface the static JSON the public page currently serves.
      const json = await getCmsPageData("health-faqs");
      return NextResponse.json({
        success: true,
        source: "json",
        en: json?.en ?? null,
        hi: json?.hi ?? null,
      });
    } catch (error) {
      console.error("[faqs] GET failed:", error);
      return NextResponse.json({ error: "Failed to load FAQs data" }, { status: 500 });
    }
  },
  { requiredPermission: PERMISSIONS.CONTENT_VIEW }
);

/* ------------------------------------------------------------------ */
/* PUT — replace one locale's full document payload                    */
/* ------------------------------------------------------------------ */

export const PUT = withAuth(
  async (req: NextRequest, { user }) => {
    try {
      await connectDB();
      const body = await req.json();
      const locale = body?.locale;
      if (!isLocale(locale)) {
        return NextResponse.json({ error: "locale must be 'en' or 'hi'" }, { status: 400 });
      }

      const base = toEditableFaqs(body?.data);
      const parsed = faqsSchema.safeParse(base);
      if (!parsed.success) {
        const issues = parsed.error.issues.map((issue) => ({
          path: issue.path.map(String).join("."),
          message: issue.message,
        }));
        return NextResponse.json({ error: "Validation failed", issues }, { status: 400 });
      }

      const { doc, created } = await getOrSeedDocument();
      doc[locale] = parsed.data;
      doc.set("updatedBy", user.name || user.email || "");
      await doc.save();
      REVALIDATE_PATHS.forEach((path) => revalidatePath(path));

      return NextResponse.json({
        success: true,
        created,
        locale,
        data: parsed.data,
      });
    } catch (error) {
      console.error("[faqs] PUT failed:", error);
      return NextResponse.json({ error: "Failed to save FAQs data" }, { status: 500 });
    }
  },
  { requiredPermission: PERMISSIONS.CONTENT_EDIT }
);
