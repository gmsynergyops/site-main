import mongoose, { Schema, Document } from "mongoose";

export interface ITestimonial extends Document {
  type: "written" | "video";
  patientNameEn: string;
  patientNameHi: string;
  storyEn?: string;
  storyHi?: string;
  videoTitleEn?: string;
  videoTitleHi?: string;
  image: string;
  videoUrl?: string;
  rating: number;
  treatmentEn?: string;
  treatmentHi?: string;
  locationEn?: string;
  locationHi?: string;
  order: number;
  isFeatured: boolean;
  isActive: boolean;
  createdBy?: string;
  updatedBy?: string;
  createdAt: Date;
  updatedAt: Date;
}

const TestimonialSchema = new Schema<ITestimonial>(
  {
    type: {
      type: String,
      enum: ["written", "video"],
      required: true,
      default: "written",
      index: true,
    },
    patientNameEn: { type: String, required: true, trim: true },
    patientNameHi: { type: String, required: true, trim: true },
    storyEn: { type: String, default: "" },
    storyHi: { type: String, default: "" },
    videoTitleEn: { type: String, default: "" },
    videoTitleHi: { type: String, default: "" },
    image: { type: String, required: true },
    videoUrl: { type: String, default: "" },
    rating: { type: Number, default: 5, min: 1, max: 5 },
    treatmentEn: { type: String, default: "Comprehensive Cancer Care" },
    treatmentHi: { type: String, default: "कैंसर एवं सुपर-स्पेशलिटी उपचार" },
    locationEn: { type: String, default: "Eastern UP" },
    locationHi: { type: String, default: "पूर्वांचल" },
    order: { type: Number, default: 0 },
    isFeatured: { type: Boolean, default: true },
    isActive: { type: Boolean, default: true, index: true },
    createdBy: { type: String },
    updatedBy: { type: String },
  },
  { timestamps: true }
);

export const Testimonial =
  mongoose.models.Testimonial ||
  mongoose.model<ITestimonial>("Testimonial", TestimonialSchema);
