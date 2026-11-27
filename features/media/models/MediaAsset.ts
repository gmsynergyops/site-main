import mongoose, { Schema } from "mongoose";

export interface IMediaAsset {
  _id?: string;
  fileId: string;
  name: string;
  url: string;
  thumbnailUrl: string;
  fileType: "image" | "video" | "document";
  mimeType: string;
  size: number;
  width?: number;
  height?: number;
  altText: {
    en: string;
    hi: string;
  };
  caption: {
    en: string;
    hi: string;
  };
  tags: string[];
  uploadedBy?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

const MediaAssetSchema = new Schema(
  {
    fileId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    url: {
      type: String,
      required: true,
    },
    thumbnailUrl: {
      type: String,
      default: "",
    },
    fileType: {
      type: String,
      enum: ["image", "video", "document"],
      default: "image",
    },
    mimeType: {
      type: String,
      default: "",
    },
    size: {
      type: Number,
      default: 0,
    },
    width: {
      type: Number,
    },
    height: {
      type: Number,
    },
    altText: {
      en: { type: String, default: "" },
      hi: { type: String, default: "" },
    },
    caption: {
      en: { type: String, default: "" },
      hi: { type: String, default: "" },
    },
    tags: {
      type: [String],
      default: [],
    },
    uploadedBy: {
      type: String,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

export const MediaAsset =
  mongoose.models.MediaAsset || mongoose.model("MediaAsset", MediaAssetSchema);
