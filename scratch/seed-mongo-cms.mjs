import dotenv from "dotenv";
dotenv.config({ path: ".env.local" });
if (!process.env.MONGODB_URI) dotenv.config({ path: ".env" });

import mongoose from "mongoose";
import fs from "fs";
import path from "path";

const CMS_JSON_DIR = path.join(process.cwd(), "data", "norm", "cms-json");

const PAGE_SLUG_TO_FILE = {
  home: "home.json",
  "the-synergy-story": "the-synergy-story.json",
  centers: "centers.json",
  contact: "site-config.json",
  "careers-page": path.join("careers", "careers-page.json"),
  "careers-vacancies": path.join("careers", "vacancies.json"),
  "cancer-care": path.join("cancer-care", "cancer-care.json"),
  "cancer-survivors": path.join("cancer-survivors", "survivors.json"),
  institute: path.join("institute", "institute.json"),
  "patient-care": path.join("services", "patient-care.json"),
  "specialized-services": path.join("services", "specialized-services.json"),
  "support-services": path.join("services", "support-services.json"),
  "administrative-services": path.join("services", "administrative-services.json"),
  "tpa-insurance": path.join("services", "tpa-insurance.json"),
  "cancer-types": path.join("health-library", "cancer-types.json"),
  "patient-education": path.join("health-library", "patient-education.json"),
  "health-faqs": path.join("health-library", "faqs.json"),
};

async function seedMongoCms() {
  try {
    await mongoose.connect(process.env.MONGODB_URI, { dbName: "synergy_hospital" });
    console.log("Connected to MongoDB database: synergy_hospital");

    for (const [pageSlug, relPath] of Object.entries(PAGE_SLUG_TO_FILE)) {
      const filePath = path.join(CMS_JSON_DIR, relPath);
      if (!fs.existsSync(filePath)) {
        console.log("Missing file:", filePath);
        continue;
      }
      const raw = fs.readFileSync(filePath, "utf8");
      const json = JSON.parse(raw);
      const collectionName = `${pageSlug}-cms`;
      const col = mongoose.connection.db.collection(collectionName);

      const updateData = {
        _id: `${pageSlug}-doc`,
        pageSlug,
        en: json.en,
        hi: json.hi,
        updatedAt: new Date(),
        sourceFile: relPath,
      };

      await col.updateOne(
        { _id: `${pageSlug}-doc` },
        { $set: updateData },
        { upsert: true }
      );
      console.log(`[OK] Seeded collection "${collectionName}" from ${relPath}`);
    }

    const collections = await mongoose.connection.db.listCollections().toArray();
    const cmsCols = collections.filter((c) => c.name.endsWith("-cms")).map((c) => c.name);
    console.log("\nAll *-cms collections currently in MongoDB:");
    console.log(cmsCols);
  } catch (err) {
    console.error("Migration error:", err);
  } finally {
    await mongoose.disconnect();
  }
}

seedMongoCms();

