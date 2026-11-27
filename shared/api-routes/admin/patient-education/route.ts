import { NextRequest, NextResponse } from "next/server";
import { withAuth } from "@features/users/lib/api-guard";
import { PERMISSIONS } from "@features/users/lib/rbac";
import { connectDB } from "@shared/lib/mongodb";
import { getCmsPageData } from "@features/cms/lib/cms-db";
import { revalidatePath } from "next/cache";
import {
  PATIENT_EDUCATION_DOC_ID,
  PatientEducationDocument,
  type IPatientEducationDocument as ImportedPatientEducationDocument,
} from "@features/health-library/models/PatientEducation";
import {
  patientEducationSchema,
  toEditablePatientEducation,
} from "@features/health-library/lib/patient-education-schema";
import type { PatientEducationFormValues, PatientEducationLocale } from "@features/health-library/lib/patient-education-schema";
import type { HydratedDocument } from "mongoose";

type PatientEducationHydratedDocument = HydratedDocument<ImportedPatientEducationDocument>;

/** Public pages rendered from this collection. */
const REVALIDATE_PATHS = [
  "/health-library/prevention",
  "/health-library/diagnosis",
  "/health-library/treatments",
  "/health-library/nutrition",
  "/en/health-library/prevention",
  "/en/health-library/diagnosis",
  "/en/health-library/treatments",
  "/en/health-library/nutrition",
  "/hi/health-library/prevention",
  "/hi/health-library/diagnosis",
  "/hi/health-library/treatments",
  "/hi/health-library/nutrition",
];

function isLocale(value: string): value is PatientEducationLocale {
  return value === "en" || value === "hi";
}

/**
 * Loads the single bilingual document, seeding it from the static JSON
 * fallback (the data the public pages currently serve) when it does not
 * exist yet. The seed is persisted immediately.
 */
async function getOrSeedDocument(): Promise<{
  doc: PatientEducationHydratedDocument;
  created: boolean;
}> {
  const existing = (await PatientEducationDocument.findById(PATIENT_EDUCATION_DOC_ID)) as
    | PatientEducationHydratedDocument
    | null;

  if (existing) return { doc: existing, created: false };

  const json = (await getCmsPageData("patient-education")) as
    | Partial<{ en: PatientEducationFormValues; hi: PatientEducationFormValues }>
    | null;
  const seed = {
    _id: PATIENT_EDUCATION_DOC_ID,
    en: json?.en ?? {},
    hi: json?.hi ?? {},
  };
  const doc = (await PatientEducationDocument.create(seed)) as PatientEducationHydratedDocument;
  return { doc, created: true };
}

/* ------------------------------------------------------------------ */
/* GET — full bilingual document                                       */
/* ------------------------------------------------------------------ */

export const GET = withAuth(
  async () => {
    try {
      await connectDB();
      const existing = (await PatientEducationDocument.findById(PATIENT_EDUCATION_DOC_ID)
        .lean()) as (Partial<ImportedPatientEducationDocument>) | null;

      if (existing && existing.en && existing.hi) {
        return NextResponse.json({
          success: true,
          source: "db",
          en: existing.en,
          hi: existing.hi,
        });
      }

      // No document yet — surface the static JSON the public pages currently serve.
      const json = await getCmsPageData("patient-education");
      return NextResponse.json({
        success: true,
        source: "json",
        en: json?.en ?? null,
        hi: json?.hi ?? null,
      });
    } catch (error) {
      console.error("[patient-education] GET failed:", error);
      return NextResponse.json({ error: "Failed to load patient education data" }, { status: 500 });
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

      const base = toEditablePatientEducation(body?.data);
      const parsed = patientEducationSchema.safeParse(base);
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
      console.error("[patient-education] PUT failed:", error);
      return NextResponse.json({ error: "Failed to save patient education data" }, { status: 500 });
    }
  },
  { requiredPermission: PERMISSIONS.CONTENT_EDIT }
);
