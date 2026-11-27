import mongoose, { Schema, Model } from "mongoose";
import type { PatientEducationFormValues } from "@features/health-library/lib/patient-education-schema";

/**
 * Patient Education — backing store for the four fixed Health Library pages:
 *   /health-library/prevention   → cancerPrevention
 *   /health-library/diagnosis    → diagnosisAndStaging
 *   /health-library/nutrition    → nutritionAndWellness
 *   /health-library/treatments   → treatmentOptions
 *
 * The public serving chain (`features/cms/lib/cms-db.ts → getCmsPageData("patient-education")`)
 * reads the `patient-education-cms` collection, single document `_id: "patient-education-doc"`,
 * shaped as `{ en: PatientEducationFormValues, hi: PatientEducationFormValues }`, falling back to
 * the static `patient-education.json` when the document does not exist yet. This model binds to
 * that same collection/document so admin edits go live straight away.
 */

export const PATIENT_EDUCATION_DOC_ID = "patient-education-doc";

export interface IPatientEducationDocument {
  _id: string;
  en: PatientEducationFormValues;
  hi: PatientEducationFormValues;
  updatedBy?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

const PatientEducationDocumentSchema = new Schema(
  {
    _id: { type: String, required: true, default: PATIENT_EDUCATION_DOC_ID },
    /** Payloads are zod-validated in the API layer before reaching here. */
    en: { type: Schema.Types.Mixed, default: {} },
    hi: { type: Schema.Types.Mixed, default: {} },
    updatedBy: { type: String, default: "" },
  },
  {
    timestamps: true,
    collection: "patient-education-cms",
    versionKey: false,
  }
);

export const PatientEducationDocument: Model<IPatientEducationDocument> =
  (mongoose.models.PatientEducationDocument as Model<IPatientEducationDocument>) ||
  mongoose.model<IPatientEducationDocument>("PatientEducationDocument", PatientEducationDocumentSchema);
