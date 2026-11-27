import mongoose, { Schema, Document } from "mongoose";

export interface ILocationConfig {
  id: string;
  labelEn: string;
  labelHi: string;
  tagEn: string;
  tagHi: string;
  addressEn: string;
  addressHi: string;
  mapURL: string;
  directMapURL: string;
}

export interface ISiteConfig extends Document {
  configKey: string; // "default"
  hospitalNameEn: string;
  hospitalNameHi: string;
  email: string;
  phoneNumbers: {
    primary: string;
    primaryFormatted: string;
    secondary: string;
    secondaryFormatted: string;
    emergency: string;
    emergencyFormatted: string;
    ambulance: string;
    ambulanceFormatted: string;
    admissionDesk: string;
    admissionDeskFormatted: string;
  };
  whatsapp: {
    number: string;
    url: string;
  };
  socialUrls: {
    instagram: string;
    youtube: string;
    facebook: string;
    googleMaps: string;
  };
  locations: ILocationConfig[];
  announcementBar: {
    enabled: boolean;
    badgeEn: string;
    badgeHi: string;
    textEn: string;
    textHi: string;
    link: string;
  };
  footerCopyrightEn: string;
  footerCopyrightHi: string;
  updatedBy: string;
  updatedAt: Date;
  createdAt: Date;
}

const LocationConfigSchema = new Schema<ILocationConfig>(
  {
    id: { type: String, required: true },
    labelEn: { type: String, default: "" },
    labelHi: { type: String, default: "" },
    tagEn: { type: String, default: "" },
    tagHi: { type: String, default: "" },
    addressEn: { type: String, default: "" },
    addressHi: { type: String, default: "" },
    mapURL: { type: String, default: "" },
    directMapURL: { type: String, default: "" },
  },
  { _id: false }
);

const SiteConfigSchema = new Schema<ISiteConfig>(
  {
    configKey: {
      type: String,
      required: true,
      unique: true,
      default: "default",
      index: true,
    },
    hospitalNameEn: {
      type: String,
      default: "Synergy Superspeciality Hospital & Cancer Institute",
    },
    hospitalNameHi: {
      type: String,
      default: "सिनर्जी सुपर स्पेशलिटी अस्पताल और कैंसर संस्थान",
    },
    email: { type: String, default: "synergycancer1@gmail.com" },
    phoneNumbers: {
      primary: { type: String, default: "+917234006595" },
      primaryFormatted: { type: String, default: "+91 7234006595" },
      secondary: { type: String, default: "+917234006597" },
      secondaryFormatted: { type: String, default: "+91 7234006597" },
      emergency: { type: String, default: "18005706595" },
      emergencyFormatted: { type: String, default: "1800-570-6595" },
      ambulance: { type: String, default: "+917234006597" },
      ambulanceFormatted: { type: String, default: "+91-7234006597" },
      admissionDesk: { type: String, default: "+917234001617" },
      admissionDeskFormatted: { type: String, default: "+91 7234001610" },
    },
    whatsapp: {
      number: { type: String, default: "917234006595" },
      url: { type: String, default: "https://wa.me/917234006595" },
    },
    socialUrls: {
      instagram: {
        type: String,
        default: "https://www.instagram.com/synergycancergkp/",
      },
      youtube: {
        type: String,
        default: "https://www.youtube.com/@Synergycancer1",
      },
      facebook: {
        type: String,
        default: "https://www.facebook.com/synergysuperspecialityhospital",
      },
      googleMaps: {
        type: String,
        default: "https://maps.app.goo.gl/MXM5snovbSDPidJy5",
      },
    },
    locations: { type: [LocationConfigSchema], default: [] },
    announcementBar: {
      enabled: { type: Boolean, default: false },
      badgeEn: { type: String, default: "Urgent Update" },
      badgeHi: { type: String, default: "महत्वपूर्ण सूचना" },
      textEn: { type: String, default: "" },
      textHi: { type: String, default: "" },
      link: { type: String, default: "" },
    },
    footerCopyrightEn: {
      type: String,
      default:
        "Synergy Super Speciality Hospital & Cancer Institute © 2026 All Rights Reserved",
    },
    footerCopyrightHi: {
      type: String,
      default:
        "सिनर्जी सुपर स्पेशलिटी अस्पताल एवं कैंसर संस्थान © 2026 सर्वाधिकार सुरक्षित",
    },
    updatedBy: { type: String, default: "System Admin" },
  },
  {
    timestamps: true,
  }
);

export const SiteConfig =
  mongoose.models.SiteConfig ||
  mongoose.model<ISiteConfig>("SiteConfig", SiteConfigSchema);
