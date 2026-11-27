import mongoose, { Schema } from "mongoose";

export interface ICareerSubmission {
  _id?: string;
  name: string;
  sex: string;
  department: string;
  jobTitle?: string;
  number: string;
  email: string;
  resumeFileName?: string;
  resumeFileId?: string;
  resumeUrl?: string;
  status: "new" | "reviewed" | "shortlisted" | "rejected" | "hired";
  notes?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

const CareerSubmissionSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    sex: {
      type: String,
      default: "",
    },
    department: {
      type: String,
      required: true,
      trim: true,
    },
    jobTitle: {
      type: String,
      default: "",
      trim: true,
    },
    number: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },
    resumeFileName: {
      type: String,
      default: "",
    },
    resumeFileId: {
      type: String,
      default: "",
    },
    resumeUrl: {
      type: String,
      default: "",
    },
    status: {
      type: String,
      enum: ["new", "reviewed", "shortlisted", "rejected", "hired"],
      default: "new",
    },
    notes: {
      type: String,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

export const CareerSubmission =
  mongoose.models.CareerSubmission ||
  mongoose.model("CareerSubmission", CareerSubmissionSchema);
