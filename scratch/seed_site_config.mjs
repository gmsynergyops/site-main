import mongoose from "mongoose";
import fs from "fs";
import path from "path";
import dotenv from "dotenv";

dotenv.config({ path: ".env.local" });
dotenv.config({ path: ".env" });

const MONGODB_URI = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/synergy";

const LocationConfigSchema = new mongoose.Schema(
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

const SiteConfigSchema = new mongoose.Schema(
  {
    configKey: { type: String, required: true, unique: true, default: "default" },
    hospitalNameEn: { type: String, default: "" },
    hospitalNameHi: { type: String, default: "" },
    email: { type: String, default: "" },
    phoneNumbers: {
      primary: { type: String, default: "" },
      primaryFormatted: { type: String, default: "" },
      secondary: { type: String, default: "" },
      secondaryFormatted: { type: String, default: "" },
      emergency: { type: String, default: "" },
      emergencyFormatted: { type: String, default: "" },
      ambulance: { type: String, default: "" },
      ambulanceFormatted: { type: String, default: "" },
      admissionDesk: { type: String, default: "" },
      admissionDeskFormatted: { type: String, default: "" },
    },
    whatsapp: {
      number: { type: String, default: "" },
      url: { type: String, default: "" },
    },
    socialUrls: {
      instagram: { type: String, default: "" },
      youtube: { type: String, default: "" },
      facebook: { type: String, default: "" },
      googleMaps: { type: String, default: "" },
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
    footerCopyrightEn: { type: String, default: "" },
    footerCopyrightHi: { type: String, default: "" },
    updatedBy: { type: String, default: "System Seed" },
  },
  { timestamps: true }
);

const SiteConfig = mongoose.models.SiteConfig || mongoose.model("SiteConfig", SiteConfigSchema);

async function seed() {
  console.log("Connecting to MongoDB:", MONGODB_URI);
  await mongoose.connect(MONGODB_URI);
  console.log("Connected successfully!");

  const raw = JSON.parse(fs.readFileSync(path.join(process.cwd(), "data/norm/cms-json/site-config.json"), "utf8"));
  const enContact = raw.en?.contact || {};
  const hiContact = raw.hi?.contact || {};
  const enFooter = raw.en?.footer || {};
  const hiFooter = raw.hi?.footer || {};

  const locations = (enContact.locations || []).map((loc) => {
    const hiLoc = (hiContact.locations || []).find((h) => h.id === loc.id) || loc;
    return {
      id: loc.id,
      labelEn: loc.label,
      labelHi: hiLoc.label || loc.label,
      tagEn: loc.tag,
      tagHi: hiLoc.tag || loc.tag,
      addressEn: loc.address,
      addressHi: hiLoc.address || loc.address,
      mapURL: loc.mapURL,
      directMapURL: loc.directMapURL,
    };
  });

  const payload = {
    configKey: "default",
    hospitalNameEn: enContact.hospitalName || "Synergy Superspeciality Hospital & Cancer Institute",
    hospitalNameHi: hiContact.hospitalName || "सिनर्जी सुपर स्पेशलिटी अस्पताल और कैंसर संस्थान",
    email: enContact.email || "synergycancer1@gmail.com",
    phoneNumbers: enContact.phoneNumbers || {},
    whatsapp: enContact.whatsapp || {},
    socialUrls: enContact.socialUrls || {},
    locations,
    announcementBar: {
      enabled: false,
      badgeEn: "Urgent Notice",
      badgeHi: "महत्वपूर्ण सूचना",
      textEn: "24x7 Cancer Emergency and Advanced Trauma Centre Operational in Gorakhpur.",
      textHi: "24x7 कैंसर इमरजेंसी और उन्नत ट्रॉमा केंद्र गोरखपुर में पूरी तरह सक्रिय है।",
      link: "/contact",
    },
    footerCopyrightEn: enFooter.copyright || "Synergy Super Speciality Hospital & Cancer Institute © 2026 All Rights Reserved",
    footerCopyrightHi: hiFooter.copyright || "सिनर्जी सुपर स्पेशलिटी अस्पताल एवं कैंसर संस्थान © 2026 सर्वाधिकार सुरक्षित",
    updatedBy: "System Seed",
  };

  const doc = await SiteConfig.findOneAndUpdate(
    { configKey: "default" },
    payload,
    { upsert: true, returnDocument: "after" }
  );

  console.log("SiteConfig seeded successfully with ID:", doc._id);
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error("Seed error:", err);
  process.exit(1);
});
