import mongoose, { Schema, Model } from "mongoose";
import type { CancerCarePage } from "@features/cancer-care/lib/cancer-care-schema";

/**
 * Cancer Care sub-pages — backing store for the public /cancer-care/<slug> pages
 * (preventive, surgical, medical & hemato, radiation, tumour board, advanced
 * technology, patient-centric care).
 *
 * The public serving chain (`features/cms/lib/cms-db.ts → getCmsPageData("cancer-care")`)
 * reads the `cancer-care-cms` collection, single document with `_id: "cancer-care-doc"`,
 * shaped as `{ en: CancerCarePage[], hi: CancerCarePage[] }`. This model is bound to that
 * same collection/document so the admin module and the public pages always stay in sync.
 * When the document does not exist yet, the serving chain falls back to the static
 * `cancer-care.json`; once an admin user saves anything, this document is seeded from
 * that JSON and becomes the source of truth.
 */

export const CANCER_CARE_DOC_ID = "cancer-care-doc";

export interface ICancerCareDocument {
  _id: string;
  en: CancerCarePage[];
  hi: CancerCarePage[];
  updatedBy?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

const CancerCareDocumentSchema = new Schema(
  {
    _id: { type: String, required: true, default: CANCER_CARE_DOC_ID },
    /** Array entries are validated by zod in the API layer before they reach here. */
    en: { type: [Schema.Types.Mixed], default: [] },
    hi: { type: [Schema.Types.Mixed], default: [] },
    updatedBy: { type: String, default: "" },
  },
  {
    timestamps: true,
    collection: "cancer-care-cms",
    versionKey: false,
  }
);

export const CancerCareDocument: Model<ICancerCareDocument> =
  (mongoose.models.CancerCareDocument as Model<ICancerCareDocument>) ||
  mongoose.model<ICancerCareDocument>("CancerCareDocument", CancerCareDocumentSchema);
