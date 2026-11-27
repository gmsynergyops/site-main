import mongoose, { Schema, Document } from "mongoose";

export interface IJobVacancy extends Document {
  title: string;
  department: string;
  location: string;
  type: "Full-time" | "Part-time" | "Contract" | "Locum";
  experience: string;
  openings: number;
  salary?: string;
  overview: string;
  responsibilities: string[];
  qualifications: string[];
  benefits: string[];
  status: "active" | "closed" | "draft";
  isFeatured?: boolean;
  slug?: string;
  flyerImage?: string;
  createdAt: Date;
  updatedAt: Date;
}

const JobVacancySchema = new Schema<IJobVacancy>(
  {
    title: {
      type: String,
      required: [true, "Job title is required"],
      trim: true,
    },
    department: {
      type: String,
      required: [true, "Department is required"],
      trim: true,
    },
    location: {
      type: String,
      default: "Gorakhpur (Main Hospital)",
      trim: true,
    },
    type: {
      type: String,
      enum: ["Full-time", "Part-time", "Contract", "Locum"],
      default: "Full-time",
    },
    experience: {
      type: String,
      required: [true, "Experience requirement is required"],
      trim: true,
    },
    openings: {
      type: Number,
      default: 1,
      min: 1,
    },
    salary: {
      type: String,
      default: "Best in industry / Negotiable",
      trim: true,
    },
    overview: {
      type: String,
      required: [true, "Job overview is required"],
      trim: true,
    },
    responsibilities: {
      type: [String],
      default: [],
    },
    qualifications: {
      type: [String],
      default: [],
    },
    benefits: {
      type: [String],
      default: [
        "Competitive compensation package",
        "Comprehensive health & accident insurance",
        "Supportive medical research environment",
        "Continuous medical education (CME) sponsorships",
      ],
    },
    status: {
      type: String,
      enum: ["active", "closed", "draft"],
      default: "active",
      index: true,
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
    flyerImage: {
      type: String,
      default: "",
    },
    slug: {
      type: String,
      trim: true,
      lowercase: true,
    },
  },
  {
    timestamps: true,
  }
);

// Auto-generate slug before saving if not present
JobVacancySchema.pre("save", function () {
  if (this.isModified("title") || !this.slug) {
    this.slug = this.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
  }
});

export const JobVacancy =
  mongoose.models.JobVacancy ||
  mongoose.model<IJobVacancy>("JobVacancy", JobVacancySchema);
