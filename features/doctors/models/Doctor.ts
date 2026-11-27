import mongoose, { Schema } from "mongoose";

export interface IDoctorAvailability {
  day: string;
  timeEn: string;
  timeHi: string;
}

export interface IDoctor {
  _id?: string;
  slug: string;
  nameEn: string;
  nameHi: string;
  departmentSlug: string;
  departmentEn: string;
  departmentHi: string;
  qualificationEn: string;
  qualificationHi: string;
  experienceYears: string;
  image: string;
  availability: IDoctorAvailability[];
  isSenior: boolean;
  order: number;
  isActive: boolean;
  status: "published" | "draft";
  opdRoom?: string;
  languages?: string[];
  specialties?: string[];
  shortBioEn?: string;
  shortBioHi?: string;
  updatedBy?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

const DoctorSchema = new Schema(
  {
    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      index: true,
    },
    nameEn: {
      type: String,
      required: true,
      trim: true,
    },
    nameHi: {
      type: String,
      required: true,
      trim: true,
    },
    departmentSlug: {
      type: String,
      default: "",
      index: true,
    },
    departmentEn: {
      type: String,
      required: true,
      trim: true,
    },
    departmentHi: {
      type: String,
      required: true,
      trim: true,
    },
    qualificationEn: {
      type: String,
      default: "",
    },
    qualificationHi: {
      type: String,
      default: "",
    },
    experienceYears: {
      type: String,
      default: "10+",
    },
    image: {
      type: String,
      default: "/doctors/default-doctor.webp",
    },
    availability: {
      type: [
        {
          day: { type: String, required: true },
          timeEn: { type: String, default: "10:00 AM - 5:00 PM" },
          timeHi: { type: String, default: "सुबह 10:00 - शाम 5:00" },
        },
      ],
      default: [],
    },
    isSenior: {
      type: Boolean,
      default: false,
    },
    order: {
      type: Number,
      default: 0,
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
    status: {
      type: String,
      enum: ["published", "draft"],
      default: "published",
      index: true,
    },
    opdRoom: {
      type: String,
      default: "",
    },
    languages: {
      type: [String],
      default: ["Hindi", "English"],
    },
    specialties: {
      type: [String],
      default: [],
    },
    shortBioEn: {
      type: String,
      default: "",
    },
    shortBioHi: {
      type: String,
      default: "",
    },
    updatedBy: {
      type: String,
      default: "",
    },
  },
  { timestamps: true }
);

export const Doctor =
  mongoose.models.Doctor ||
  mongoose.model("Doctor", DoctorSchema);
