import mongoose, { Schema, Document } from "mongoose";

export interface ISEOMetadata extends Document {
  path: string;
  locale: "en" | "hi";
  pageName: string;
  pageGroup:
    | "core"
    | "services"
    | "cancer-care"
    | "health-library"
    | "patient-care"
    | "leadership"
    | "centers"
    | "legal"
    | "other";
  jsonFilePath: string;
  title: string;
  description: string;
  keywords: string[];
  ogTitle?: string;
  ogDescription?: string;
  ogImage?: string;
  twitterTitle?: string;
  twitterDescription?: string;
  canonicalUrl?: string;
  robotsIndex: boolean;
  robotsFollow: boolean;
  structuredData?: string;
  updatedBy?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

const SEOMetadataSchema = new Schema<ISEOMetadata>(
  {
    path: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    locale: {
      type: String,
      enum: ["en", "hi"],
      required: true,
      default: "en",
      index: true,
    },
    pageName: {
      type: String,
      default: "",
    },
    pageGroup: {
      type: String,
      enum: [
        "core",
        "services",
        "cancer-care",
        "health-library",
        "patient-care",
        "leadership",
        "centers",
        "legal",
        "other",
      ],
      default: "core",
      index: true,
    },
    jsonFilePath: {
      type: String,
      default: "",
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
      trim: true,
    },
    keywords: {
      type: [String],
      default: [],
    },
    ogTitle: {
      type: String,
      default: "",
    },
    ogDescription: {
      type: String,
      default: "",
    },
    ogImage: {
      type: String,
      default: "",
    },
    twitterTitle: {
      type: String,
      default: "",
    },
    twitterDescription: {
      type: String,
      default: "",
    },
    canonicalUrl: {
      type: String,
      default: "",
    },
    robotsIndex: {
      type: Boolean,
      default: true,
    },
    robotsFollow: {
      type: Boolean,
      default: true,
    },
    structuredData: {
      type: String,
      default: "",
    },
    updatedBy: {
      type: String,
      default: "System Admin",
    },
  },
  {
    timestamps: true,
  }
);

// Compound index on path + locale for fast lookups and uniqueness
SEOMetadataSchema.index({ path: 1, locale: 1 }, { unique: true });

export const SEOMetadata =
  mongoose.models.SEOMetadata ||
  mongoose.model<ISEOMetadata>("SEOMetadata", SEOMetadataSchema);
