import fs from "fs";
import path from "path";
import { revalidatePath } from "next/cache";

/**
 * SEO seed JSON files live inside their owning module after the module-based restructure:
 *   features/<module>/data/seo/<group>/<file>.json
 *
 * SEO records (DB) may still reference legacy relative paths such as:
 *   "home.json", "peripheral-opd.json", "services/radiation-oncology.json",
 *   "leadership/Dr-Alok-Tiwari.json"
 *
 * resolveSeoJsonPath maps those legacy paths onto the new per-module locations.
 */

// Legacy group directory -> feature module directory
const SEO_GROUP_MAP: Record<string, string> = {
  leadership: "features/leadership/data/seo/leadership",
  doctors: "features/doctors/data/seo/doctors",
  centers: "features/departments/data/seo/centers",
  "health-library": "features/health-library/data/seo/health-library",
  services: "features/services/data/seo/services",
  "patient-care": "features/patient-care/data/seo/patient-care",
  "cancer-care": "features/cancer-care/data/seo/cancer-care",
  institute: "features/institute/data/seo/institute",
  survivors: "features/cancer-survivors/data/seo/survivors",
  "cancer-survivors": "features/cancer-survivors/data/seo/survivors",
  "the-synergy-story": "features/the-synergy-story/data/seo/the-synergy-story",
};

// Legacy root-level JSON file -> owning feature module
const SEO_FILE_MAP: Record<string, string> = {
  "home.json": "features/home/data/seo/home.json",
  "book-appointment.json": "features/appointments/data/seo/book-appointment.json",
  "careers.json": "features/careers/data/seo/careers.json",
  "media-center.json": "features/media-center/data/seo/media-center.json",
  "contact.json": "features/contact/data/seo/contact.json",
  "peripheral-opd.json": "features/departments/data/seo/peripheral-opd.json",
  "the-synergy-story.json": "features/the-synergy-story/data/seo/the-synergy-story.json",
  "search.json": "features/website/data/seo/search.json",
  "privacy-policy.json": "features/website/data/seo/privacy-policy.json",
  "terms-and-conditions.json": "features/website/data/seo/terms-and-conditions.json",
};

/**
 * Resolves a legacy SEO relative path to its absolute path on disk.
 * Unknown paths are provisioned under the seo module's own folder.
 */
export function resolveSeoJsonPath(relFilePath: string): string {
  if (SEO_FILE_MAP[relFilePath]) {
    const mapped = SEO_FILE_MAP[relFilePath];
    const subPath = mapped.startsWith("features/") ? mapped.slice("features/".length) : mapped;
    return path.join(process.cwd(), "features", subPath);
  }

  const norm = relFilePath.replace(/\\/g, "/");
  const slashIdx = norm.indexOf("/");
  if (slashIdx > 0) {
    const group = norm.slice(0, slashIdx);
    const featureDir = SEO_GROUP_MAP[group];
    if (featureDir) {
      return path.join(process.cwd(), featureDir, norm.slice(slashIdx + 1));
    }
  }

  return path.join(process.cwd(), "features", "seo", "data", "seo-json", norm);
}

/**
 * Resolves the relative JSON filename from a route path.
 * e.g. "/" -> "home.json"
 *      "/contact" -> "contact.json"
 *      "/the-synergy-story/leadership/Dr-Alok-Tiwari" -> "leadership/Dr-Alok-Tiwari.json"
 *      "/services/radiation-oncology" -> "services/radiation-oncology.json"
 *      "/health-library/breast-cancer" -> "health-library/breast-cancer.json"
 */
export function getJsonPathFromRoute(routePath: string): string {
  const clean = routePath.trim().replace(/^\/+|\/+$/g, "");
  if (!clean || clean === "") return "home.json";

  if (clean.startsWith("the-synergy-story/leadership/")) {
    const leader = clean.replace("the-synergy-story/leadership/", "");
    return `leadership/${leader}.json`;
  }

  return `${clean}.json`;
}

/**
 * Synchronizes an SEO record (English or Hindi) directly into its module SEO json file
 */
export async function syncSEORecordToJson(record: {
  path: string;
  locale: "en" | "hi";
  title: string;
  description: string;
  keywords?: string[];
  ogTitle?: string;
  ogDescription?: string;
  ogImage?: string;
  twitterTitle?: string;
  twitterDescription?: string;
  canonicalUrl?: string;
  robotsIndex?: boolean;
  robotsFollow?: boolean;
  jsonFilePath?: string;
}): Promise<{ success: boolean; filePath: string }> {
  try {
    const relFile = record.jsonFilePath || getJsonPathFromRoute(record.path);
    const fullPath = resolveSeoJsonPath(relFile);

    if (!fs.existsSync(fullPath)) {
      console.warn(`SEO JSON file not found at: ${fullPath}, creating directory if needed`);
      const dir = path.dirname(fullPath);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
    }

    let currentJson: any = { en: {}, hi: {} };
    if (fs.existsSync(fullPath)) {
      try {
        currentJson = JSON.parse(fs.readFileSync(fullPath, "utf8"));
      } catch (e) {
        console.error("Error reading SEO JSON:", e);
      }
    }

    const locale = record.locale || "en";
    const locObj = currentJson[locale] || {};

    // Update Core Meta
    locObj.title = record.title.trim();
    locObj.description = record.description.trim();

    if (Array.isArray(record.keywords)) {
      locObj.keywords = record.keywords.filter(Boolean);
    }

    // OpenGraph
    locObj.openGraph = locObj.openGraph || {};
    locObj.openGraph.title = (record.ogTitle || record.title).trim();
    locObj.openGraph.description = (record.ogDescription || record.description).trim();
    const localizedPath = `/${locale === "hi" ? "hi" : "en"}${record.path === "/" ? "" : record.path}`;
    locObj.openGraph.url = record.canonicalUrl || localizedPath;

    if (record.ogImage) {
      locObj.openGraph.images = [
        {
          url: record.ogImage,
          width: 1200,
          height: 630,
          alt: record.title,
        },
      ];
    }

    // Twitter Card
    locObj.twitter = locObj.twitter || { card: "summary_large_image" };
    locObj.twitter.title = (record.twitterTitle || record.title).trim();
    locObj.twitter.description = (record.twitterDescription || record.description).trim();
    if (record.ogImage) {
      locObj.twitter.images = [record.ogImage];
    }

    // Canonical & Alternates
    locObj.alternates = locObj.alternates || {};
    locObj.alternates.canonical = record.canonicalUrl || localizedPath;

    // Robots Directives
    const index = typeof record.robotsIndex === "boolean" ? record.robotsIndex : true;
    const follow = typeof record.robotsFollow === "boolean" ? record.robotsFollow : true;

    locObj.robots = {
      index,
      follow,
      googleBot: {
        index,
        follow,
      },
    };

    currentJson[locale] = locObj;

    // Best-effort local JSON sync (production serverless filesystems are read-only)
    try {
      fs.writeFileSync(fullPath, JSON.stringify(currentJson, null, 2), "utf8");
    } catch {
      // Read-only filesystem in production; MongoDB remains the source of truth
    }

    // Revalidate public page cache across locales
    try {
      const cleanPath = record.path === "/" ? "" : record.path;
      revalidatePath(record.path);
      revalidatePath(`/en${cleanPath || ""}`);
      revalidatePath(`/hi${cleanPath || ""}`);
    } catch {
      // Ignored outside Next.js request context
    }

    return { success: true, filePath: relFile };
  } catch (err) {
    console.error("Failed to sync SEO record:", err);
    return { success: false, filePath: "" };
  }
}
