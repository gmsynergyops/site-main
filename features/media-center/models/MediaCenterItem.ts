import mongoose, { Schema, Document } from "mongoose";

export type MediaCenterSection = "news" | "press" | "gallery";

export interface IMediaCenterItem extends Document {
  section: MediaCenterSection;
  itemId: string;
  titleEn: string;
  titleHi: string;
  date: string;
  order: number;
  featured: boolean;
  isActive: boolean;

  // News specific fields
  channelEn?: string;
  channelHi?: string;
  thumbnail?: string;
  videoUrl?: string;
  duration?: string;
  summaryEn?: string;
  summaryHi?: string;
  tagEn?: string;
  tagHi?: string;

  // Press release specific fields
  pressType?: "innovation" | "partnership" | "award" | "research" | "community";
  contentEn?: string;
  contentHi?: string;
  image?: string;
  authorEn?: string;
  authorHi?: string;
  locationEn?: string;
  locationHi?: string;
  pdfUrl?: string;
  keyHighlightsEn?: string[];
  keyHighlightsHi?: string[];

  // Gallery specific fields
  category?: string;
  mediaType?: "image" | "video";
  src?: string;
  descriptionEn?: string;
  descriptionHi?: string;

  createdBy?: string;
  updatedBy?: string;
  createdAt: Date;
  updatedAt: Date;
}

const MediaCenterItemSchema = new Schema<IMediaCenterItem>(
  {
    section: {
      type: String,
      required: true,
      enum: ["news", "press", "gallery"],
      index: true,
    },
    itemId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      index: true,
    },
    titleEn: { type: String, required: true, trim: true },
    titleHi: { type: String, required: true, trim: true },
    date: { type: String, default: () => new Date().toISOString().split("T")[0] },
    order: { type: Number, default: 0 },
    featured: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },

    // News
    channelEn: { type: String, default: "" },
    channelHi: { type: String, default: "" },
    thumbnail: { type: String, default: "" },
    videoUrl: { type: String, default: "" },
    duration: { type: String, default: "" },
    summaryEn: { type: String, default: "" },
    summaryHi: { type: String, default: "" },
    tagEn: { type: String, default: "" },
    tagHi: { type: String, default: "" },

    // Press Releases
    pressType: {
      type: String,
      enum: ["innovation", "partnership", "award", "research", "community"],
      default: "innovation",
    },
    contentEn: { type: String, default: "" },
    contentHi: { type: String, default: "" },
    image: { type: String, default: "" },
    authorEn: { type: String, default: "Synergy Media & Communications Desk" },
    authorHi: { type: String, default: "सिनर्जी मीडिया एवं संचार डेस्क" },
    locationEn: { type: String, default: "Gorakhpur, Uttar Pradesh" },
    locationHi: { type: String, default: "गोरखपुर, उत्तर प्रदेश" },
    pdfUrl: { type: String, default: "" },
    keyHighlightsEn: { type: [String], default: [] },
    keyHighlightsHi: { type: [String], default: [] },

    // Gallery
    category: {
      type: String,
      default: "Facilities & Infrastructure",
    },
    mediaType: {
      type: String,
      enum: ["image", "video"],
      default: "image",
    },
    src: { type: String, default: "" },
    descriptionEn: { type: String, default: "" },
    descriptionHi: { type: String, default: "" },

    createdBy: { type: String, default: "System Admin" },
    updatedBy: { type: String, default: "System Admin" },
  },
  {
    timestamps: true,
  }
);

export const MediaCenterItem =
  mongoose.models.MediaCenterItem ||
  mongoose.model<IMediaCenterItem>("MediaCenterItem", MediaCenterItemSchema);
