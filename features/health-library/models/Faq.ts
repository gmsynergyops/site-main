import mongoose, { Schema, Model } from "mongoose";
import type { FaqsFormValues } from "@features/health-library/lib/faqs-schema";

/**
 * FAQs — backing store for the public Health Library FAQ page
 * (/health-library/faqs), which renders four fixed question categories:
 *   General · Before You Visit · During Treatment · After Treatment
 *
 * The public serving chain (`features/cms/lib/cms-db.ts → getCmsPageData("health-faqs")`)
 * reads the `health-faqs-cms` collection, single document `_id: "health-faqs-doc"`,
 * shaped as `{ en: FaqsFormValues, hi: FaqsFormValues }`, falling back to the
 * static `faqs.json` when the document does not exist yet. This model binds to
 * that same collection/document so admin edits go live straight away.
 */

export const FAQS_DOC_ID = "health-faqs-doc";

export interface IFaqsDocument {
  _id: string;
  en: FaqsFormValues;
  hi: FaqsFormValues;
  updatedBy?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

const FaqsDocumentSchema = new Schema(
  {
    _id: { type: String, required: true, default: FAQS_DOC_ID },
    /** Payloads are zod-validated in the API layer before reaching here. */
    en: { type: Schema.Types.Mixed, default: {} },
    hi: { type: Schema.Types.Mixed, default: {} },
    updatedBy: { type: String, default: "" },
  },
  {
    timestamps: true,
    collection: "health-faqs-cms",
    versionKey: false,
  }
);

export const FaqsDocument: Model<IFaqsDocument> =
  (mongoose.models.FaqsDocument as Model<IFaqsDocument>) ||
  mongoose.model<IFaqsDocument>("FaqsDocument", FaqsDocumentSchema);
