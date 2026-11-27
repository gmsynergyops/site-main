import mongoose, { Schema } from "mongoose";

export interface IPageBlock {
  _id?: string;
  pageSlug: string; // e.g. "home", "the-synergy-story", "contact", etc.
  sectionKey: string; // e.g. "hero", "clinical-excellence", "stats", "faqs"
  title: string; // Human readable title for CMS UI (e.g. "Hero Video Banner")
  order: number;
  contentEn: Record<string, any>;
  contentHi: Record<string, any>;
  status: "draft" | "published";
  publishedAt?: Date;
  updatedBy?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

const PageBlockSchema = new Schema(
  {
    pageSlug: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    sectionKey: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    title: {
      type: String,
      default: "",
    },
    order: {
      type: Number,
      default: 0,
    },
    contentEn: {
      type: Schema.Types.Mixed,
      default: {},
    },
    contentHi: {
      type: Schema.Types.Mixed,
      default: {},
    },
    status: {
      type: String,
      enum: ["draft", "published"],
      default: "published",
      index: true,
    },
    publishedAt: {
      type: Date,
      default: Date.now,
    },
    updatedBy: {
      type: String,
      default: "",
    },
  },
  { timestamps: true }
);

PageBlockSchema.index({ pageSlug: 1, sectionKey: 1 }, { unique: true });

export const PageBlock =
  mongoose.models.PageBlock ||
  mongoose.model("PageBlock", PageBlockSchema);
