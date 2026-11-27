import leadershipProfilesJson from "./leadership-profiles.json";
import { useLocale } from "next-intl";

export type LeadershipProfilesData = typeof leadershipProfilesJson;
export type LeadershipProfileContent = typeof leadershipProfilesJson["dr-alok-tiwari"]["en"];

/**
 * Normalize slug to key format (e.g. "Dr-Alok-Tiwari" -> "dr-alok-tiwari")
 */
function normalizeSlug(slug: string): string {
  return (slug || "").trim().toLowerCase();
}

/**
 * Returns localized leadership profile data synchronously.
 * Can be used in both Server Components and Client Components.
 */
export function getLeadershipProfileData(
  slug: string,
  locale?: string
): LeadershipProfileContent | null {
  const normalizedKey = normalizeSlug(slug);
  const entry = (leadershipProfilesJson as Record<string, any>)[normalizedKey];
  if (!entry) return null;

  const currentLocale = locale === "hi" ? "hi" : "en";
  return entry[currentLocale] || entry.en || null;
}

/**
 * Client-side React hook to get localized leadership profile data based on active locale and slug.
 */
export function useLeadershipProfileData(slug: string): LeadershipProfileContent | null {
  let locale = "en";
  try {
    // eslint-disable-next-line react-hooks/rules-of-hooks
    locale = useLocale();
  } catch {
    locale = "en";
  }
  return getLeadershipProfileData(slug, locale);
}
