import { connectDB } from "@shared/lib/mongodb";
import fs from "fs";
import { resolveCmsJsonPath } from "./cms-json-paths";

/**
 * Legacy cms-json relative path for each page slug, resolved through the
 * central registry in ./cms-json-paths (features/<module>/data/cms-json/...).
 */
const FILE_MAP: Record<string, string> = {
  home: "home.json",
  "the-synergy-story": "the-synergy-story.json",
  centers: "centers.json",
  "peripheral-opd": "centers.json",
  contact: "site-config.json",
  "careers-page": "careers/careers-page.json",
  "careers-vacancies": "careers/vacancies.json",
  "cancer-care": "cancer-care/cancer-care.json",
  "cancer-survivors": "cancer-survivors/survivors.json",
  institute: "institute/institute.json",
  "patient-care": "services/patient-care.json",
  "specialized-services": "services/specialized-services.json",
  "support-services": "services/support-services.json",
  "administrative-services": "services/administrative-services.json",
  "tpa-insurance": "services/tpa-insurance.json",
  "cancer-types": "health-library/cancer-types.json",
  "patient-education": "health-library/patient-education.json",
  "health-faqs": "health-library/faqs.json",
};

/**
 * Resolves the MongoDB collection slug for a given pageSlug.
 */
export function resolveMongoCmsSlug(pageSlug: string): string {
  if (pageSlug === "peripheral-opd") return "centers";
  return pageSlug;
}

/**
 * Primary fetcher for CMS page data from MongoDB.
 * Queries the dedicated `<pageSlug>-cms` collection in MongoDB.
 * Falls back to disk JSON if DB is temporarily unreachable or doc not found.
 */
export async function getCmsPageData(
  pageSlug: string,
  locale?: string
): Promise<any> {
  const lang = locale === "hi" ? "hi" : "en";
  const mongoSlug = resolveMongoCmsSlug(pageSlug);
  const collectionName = `${mongoSlug}-cms`;

  // 1. Primary: Fetch from MongoDB dedicated collection
  try {
    const conn = await connectDB();
    if (conn && conn.connection && conn.connection.db) {
      const col = conn.connection.db.collection(collectionName);
      const doc = await col.findOne({ _id: `${mongoSlug}-doc` as any });
      if (doc) {
        if (locale) {
          if (doc[lang]) return doc[lang];
          if (doc.en) return doc.en;
        } else {
          return { en: doc.en, hi: doc.hi };
        }
      }
    }
  } catch (err: any) {
    console.warn(`[CMS-DB] Failed to fetch ${collectionName} from MongoDB:`, err?.message || err);
  }

  // 2. Fallback: Read from disk JSON file
  try {
    const relFile = FILE_MAP[mongoSlug];
    if (relFile) {
      const filePath = resolveCmsJsonPath(relFile);
      if (fs.existsSync(filePath)) {
        const raw = fs.readFileSync(filePath, "utf8");
        const parsed = JSON.parse(raw);
        if (locale) {
          return parsed[lang] || parsed.en;
        }
        return parsed;
      }
    }
  } catch (err: any) {
    console.error(`[CMS-DB] Fallback failed for pageSlug "${pageSlug}":`, err?.message || err);
  }

  return null;
}

/**
 * Fetches the full bilingual document for a CMS page from MongoDB.
 */
export async function getFullCmsDocument(pageSlug: string): Promise<{ en: any; hi: any } | null> {
  return getCmsPageData(pageSlug);
}

