import mongoose from "mongoose";
import fs from "fs";
import path from "path";
import dotenv from "dotenv";

dotenv.config({ path: ".env.local" });
dotenv.config({ path: ".env" });

const MONGODB_URI = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/synergy";

const SEOMetadataSchema = new mongoose.Schema(
  {
    path: { type: String, required: true, trim: true, index: true },
    locale: { type: String, enum: ["en", "hi"], required: true, default: "en", index: true },
    pageName: { type: String, default: "" },
    pageGroup: {
      type: String,
      enum: [
        "core",
        "services",
        "cancer-care",
        "health-library",
        "patient-care",
        "leadership",
        "centers",
        "legal",
        "other",
      ],
      default: "core",
      index: true,
    },
    jsonFilePath: { type: String, default: "" },
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    keywords: { type: [String], default: [] },
    ogTitle: { type: String, default: "" },
    ogDescription: { type: String, default: "" },
    ogImage: { type: String, default: "" },
    twitterTitle: { type: String, default: "" },
    twitterDescription: { type: String, default: "" },
    canonicalUrl: { type: String, default: "" },
    robotsIndex: { type: Boolean, default: true },
    robotsFollow: { type: Boolean, default: true },
    structuredData: { type: String, default: "" },
    updatedBy: { type: String, default: "System Seed" },
  },
  { timestamps: true }
);

SEOMetadataSchema.index({ path: 1, locale: 1 }, { unique: true });

const SEOMetadata = mongoose.models.SEOMetadata || mongoose.model("SEOMetadata", SEOMetadataSchema);

const SEO_ROOT = path.join(process.cwd(), "data", "norm", "metadata-and-seo-json");

function walk(dir, base = "") {
  let res = [];
  const files = fs.readdirSync(dir);
  for (const f of files) {
    const p = path.join(dir, f);
    const rel = path.join(base, f);
    if (fs.statSync(p).isDirectory()) {
      res = res.concat(walk(p, rel));
    } else if (f.endsWith(".json")) {
      res.push(rel.replace(/\\/g, "/"));
    }
  }
  return res;
}

function getGroupAndRoute(rel) {
  if (rel === "home.json") {
    return { route: "/", group: "core", name: "Homepage" };
  }
  if (rel.startsWith("cancer-care/")) {
    const slug = rel.replace("cancer-care/", "").replace(".json", "");
    const name = slug.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
    return { route: `/cancer-care/${slug}`, group: "cancer-care", name: `Cancer Care: ${name}` };
  }
  if (rel.startsWith("services/")) {
    const slug = rel.replace("services/", "").replace(".json", "");
    const name = slug.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
    return { route: `/services/${slug}`, group: "services", name: `Speciality: ${name}` };
  }
  if (rel.startsWith("health-library/")) {
    const slug = rel.replace("health-library/", "").replace(".json", "");
    const name = slug.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
    return { route: `/health-library/${slug}`, group: "health-library", name: `Health Library: ${name}` };
  }
  if (rel.startsWith("patient-care/")) {
    const slug = rel.replace("patient-care/", "").replace(".json", "");
    const name = slug.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
    return { route: `/patient-care/${slug}`, group: "patient-care", name: `Patient Care: ${name}` };
  }
  if (rel.startsWith("leadership/")) {
    const slug = rel.replace("leadership/", "").replace(".json", "");
    const name = slug.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
    return { route: `/the-synergy-story/leadership/${slug}`, group: "leadership", name: `Leadership: ${name}` };
  }
  if (rel.startsWith("centers/")) {
    const slug = rel.replace("centers/", "").replace(".json", "");
    const name = slug.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
    return { route: `/centers/${slug}`, group: "centers", name: `Centers: ${name}` };
  }
  if (rel.startsWith("institute/")) {
    const slug = rel.replace("institute/", "").replace(".json", "");
    const name = slug.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
    return { route: `/institute/${slug}`, group: "core", name: `Institute: ${name}` };
  }
  if (rel.startsWith("doctors/")) {
    const slug = rel.replace("doctors/", "").replace(".json", "");
    return { route: `/doctors/${slug}`, group: "core", name: `Doctors: ${slug}` };
  }
  if (rel === "privacy-policy.json" || rel === "terms-and-conditions.json") {
    const slug = rel.replace(".json", "");
    const name = slug.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
    return { route: `/${slug}`, group: "legal", name };
  }

  const slug = rel.replace(".json", "");
  const name = slug.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
  return { route: `/${slug}`, group: "core", name };
}

async function seed() {
  console.log("Connecting to MongoDB:", MONGODB_URI);
  await mongoose.connect(MONGODB_URI);
  console.log("Connected successfully!");

  const allFiles = walk(SEO_ROOT);
  console.log(`Found ${allFiles.length} SEO files to seed.`);

  let seededCount = 0;

  for (const rel of allFiles) {
    const fullPath = path.join(SEO_ROOT, rel);
    try {
      const data = JSON.parse(fs.readFileSync(fullPath, "utf8"));
      const { route, group, name } = getGroupAndRoute(rel);

      for (const locale of ["en", "hi"]) {
        const item = data[locale];
        if (!item || !item.title) continue;

        const ogImg = item.openGraph?.images?.[0]?.url || item.twitter?.images?.[0] || "";

        const payload = {
          path: route,
          locale,
          pageName: name,
          pageGroup: group,
          jsonFilePath: rel,
          title: item.title,
          description: item.description || "",
          keywords: Array.isArray(item.keywords) ? item.keywords : [],
          ogTitle: item.openGraph?.title || item.title,
          ogDescription: item.openGraph?.description || item.description || "",
          ogImage: ogImg,
          twitterTitle: item.twitter?.title || item.title,
          twitterDescription: item.twitter?.description || item.description || "",
          canonicalUrl: item.alternates?.canonical || (locale === "hi" ? `/hi${route}` : route),
          robotsIndex: item.robots?.index !== false,
          robotsFollow: item.robots?.follow !== false,
          updatedBy: "System Seed",
        };

        await SEOMetadata.findOneAndUpdate(
          { path: route, locale },
          payload,
          { upsert: true, returnDocument: "after" }
        );

        seededCount++;
      }
    } catch (e) {
      console.error(`Error processing ${rel}:`, e);
    }
  }

  console.log(`Successfully seeded ${seededCount} SEO records into MongoDB!`);
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error("Seed error:", err);
  process.exit(1);
});
