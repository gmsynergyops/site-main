import mongoose, { Schema, Model } from "mongoose";
import type { CancerTypeData } from "@shared/types";

/**
 * Cancer Types encyclopedia — backing store for `/health-library/types-of-cancer/<slug>` pages.
 *
 * The public serving chain (`features/cms/lib/cms-db.ts → getCmsPageData("cancer-types")`)
 * reads the `cancer-types-cms` collection, single document with `_id: "cancer-types-doc"`,
 * shaped as `{ en: CancerTypeData[], hi: CancerTypeData[] }`. This model is bound to that
 * same collection/document so the admin module and the public pages always stay in sync.
 * When the document does not exist yet, the serving chain falls back to the static
 * `cancer-types.json`; once an admin user saves anything, this document is seeded from
 * that JSON and becomes the source of truth.
 */

export const CANCER_TYPES_DOC_ID = "cancer-types-doc";

export interface ICancerTypesDocument {
  _id: string;
  en: CancerTypeData[];
  hi: CancerTypeData[];
  updatedBy?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

const CancerTypesDocumentSchema = new Schema(
  {
    _id: { type: String, required: true, default: CANCER_TYPES_DOC_ID },
    /** Array entries are validated by zod in the API layer before they reach here. */
    en: { type: [Schema.Types.Mixed], default: [] },
    hi: { type: [Schema.Types.Mixed], default: [] },
    updatedBy: { type: String, default: "" },
  },
  {
    timestamps: true,
    collection: "cancer-types-cms",
    versionKey: false,
  }
);

export const CancerTypesDocument: Model<ICancerTypesDocument> =
  (mongoose.models.CancerTypesDocument as Model<ICancerTypesDocument>) ||
  mongoose.model<ICancerTypesDocument>("CancerTypesDocument", CancerTypesDocumentSchema);
