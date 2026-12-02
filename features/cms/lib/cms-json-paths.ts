import path from "path";

/**
 * Central registry of CMS seed JSON files after the module-based restructure.
 * Keys are the legacy relative paths (used across admins / sync helpers),
 * values are cwd-relative paths inside each feature module.
 *
 * Layout: features/<module>/data/cms-json/<page>.json
 */
export const CMS_JSON_FILE_MAP: Record<string, string> = {
  "home.json": "features/home/data/cms-json/home.json",
  "the-synergy-story.json": "features/the-synergy-story/data/cms-json/the-synergy-story.json",
  "centers.json": "features/departments/data/cms-json/centers.json",
  "site-config.json": "features/site-config/data/cms-json/site-config.json",
  "testimonials.json": "features/testimonials/data/cms-json/testimonials.json",
  "media-center.json": "features/media-center/data/cms-json/media-center.json",
  "doctors.json": "features/doctors/data/cms-json/doctors.json",
  "leaders.json": "features/leadership/data/cms-json/leaders.json",
  "leadership-profiles.json": "features/leadership/data/cms-json/leadership-profiles.json",
  "cancer-survivors/survivors.json": "features/cancer-survivors/data/cms-json/survivors.json",
  "careers/careers-page.json": "features/careers/data/cms-json/careers-page.json",
  "careers/vacancies.json": "features/careers/data/cms-json/vacancies.json",
  "cancer-care/cancer-care.json": "features/cancer-care/data/cms-json/cancer-care.json",
  "institute/institute.json": "features/institute/data/cms-json/institute.json",
  "health-library/faqs.json": "features/health-library/data/cms-json/faqs.json",
  "health-library/patient-education.json": "features/health-library/data/cms-json/patient-education.json",
  "health-library/cancer-types.json": "features/health-library/data/cms-json/cancer-types.json",
  "services/administrative-services.json": "features/services/data/cms-json/administrative-services.json",
  "services/patient-care.json": "features/patient-care/data/cms-json/patient-care.json",
  "services/specialized-services.json": "features/services/data/cms-json/specialized-services.json",
  "services/support-services.json": "features/services/data/cms-json/support-services.json",
  "services/tpa-insurance.json": "features/patient-care/data/cms-json/tpa-insurance.json",
};

/**
 * Resolves a legacy cms-json relative path to its absolute path on disk.
 * Falls back to the cms module folder for any newly added files.
 */
export function resolveCmsJsonPath(relPath: string): string {
  const mapped = CMS_JSON_FILE_MAP[relPath];
  if (mapped) {
    const subPath = mapped.startsWith("features/") ? mapped.slice("features/".length) : mapped;
    return path.join(process.cwd(), "features", subPath);
  }
  return path.join(process.cwd(), "features", "cms", "data", "cms-json", relPath);
}
