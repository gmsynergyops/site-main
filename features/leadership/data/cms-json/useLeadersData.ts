import leadersJson from "./leaders.json";
import { useLocale } from "next-intl";

export type LeadersData = typeof leadersJson;
export type LeadersContent = typeof leadersJson["en"];
export type SharedLeaderItem = LeadersContent["items"][number];

/**
 * Returns localized Leaders CMS data synchronously.
 * Can be used in both Server Components and Client Components.
 */
export function getLeadersData(locale?: string): LeadersContent {
  const currentLocale = (locale === "hi" ? "hi" : "en") as keyof LeadersData;
  return leadersJson[currentLocale] || leadersJson.en;
}

/**
 * Client-side React hook to get localized Leaders CMS data based on active next-intl locale.
 */
export function useLeadersData(): LeadersContent {
  let locale = "en";
  try {
    // eslint-disable-next-line react-hooks/rules-of-hooks
    locale = useLocale();
  } catch {
    locale = "en";
  }
  return getLeadersData(locale);
}
