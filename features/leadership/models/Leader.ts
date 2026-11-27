import mongoose, { Schema, Document } from "mongoose";

export interface ILeader extends Document {
  slug: string;
  nameEn: string;
  nameHi: string;
  roleEn: string;
  roleHi: string;
  qualificationEn: string;
  qualificationHi: string;
  shortBioEn: string;
  shortBioHi: string;
  image: string;
  fullImage?: string;
  greetingEn?: string;
  greetingHi?: string;
  messageEn: string[];
  messageHi: string[];
  visionTitleEn?: string;
  visionTitleHi?: string;
  visionTextEn?: string;
  visionTextHi?: string;
  supportingMessageEn?: string;
  supportingMessageHi?: string;
  commitmentEn: string[];
  commitmentHi: string[];
  closingEn?: string;
  closingHi?: string;
  organizationEn?: string;
  organizationHi?: string;
  order: number;
  isActive: boolean;
  isDraft?: boolean;
  createdBy?: string;
  updatedBy?: string;
  createdAt: Date;
  updatedAt: Date;
}

const LeaderSchema = new Schema<ILeader>(
  {
    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      index: true,
    },
    nameEn: { type: String, required: true, trim: true },
    nameHi: { type: String, required: true, trim: true },
    roleEn: { type: String, required: true, trim: true },
    roleHi: { type: String, required: true, trim: true },
    qualificationEn: { type: String, default: "" },
    qualificationHi: { type: String, default: "" },
    shortBioEn: { type: String, default: "" },
    shortBioHi: { type: String, default: "" },
    image: { type: String, required: true },
    fullImage: { type: String, default: "" },
    greetingEn: { type: String, default: "Namaste and Warm Greetings," },
    greetingHi: { type: String, default: "नमस्ते एवं सादर अभिवादन," },
    messageEn: { type: [String], default: [] },
    messageHi: { type: [String], default: [] },
    visionTitleEn: { type: String, default: "Our Vision for Care" },
    visionTitleHi: { type: String, default: "स्वास्थ्य सेवा के लिए हमारा दृष्टिकोण" },
    visionTextEn: { type: String, default: "" },
    visionTextHi: { type: String, default: "" },
    supportingMessageEn: { type: String, default: "" },
    supportingMessageHi: { type: String, default: "" },
    commitmentEn: { type: [String], default: [] },
    commitmentHi: { type: [String], default: [] },
    closingEn: { type: String, default: "With Warm Regards," },
    closingHi: { type: String, default: "सादर शुभकामनाओं सहित," },
    organizationEn: { type: String, default: "Synergy Super Speciality Hospital & Cancer Institute" },
    organizationHi: { type: String, default: "सिनर्जी सुपर-स्पेशलिटी हॉस्पिटल एवं कैंसर संस्थान" },
    order: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true, index: true },
    isDraft: { type: Boolean, default: false, index: true },
    createdBy: { type: String },
    updatedBy: { type: String },
  },
  { timestamps: true }
);

export const Leader =
  mongoose.models.Leader || mongoose.model<ILeader>("Leader", LeaderSchema);
