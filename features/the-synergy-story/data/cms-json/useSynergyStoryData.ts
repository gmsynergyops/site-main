import synergyStoryJson from "./the-synergy-story.json";
import { useLocale } from "next-intl";
import { useCmsData } from "@features/cms/components/CmsDataProvider";

export type SynergyStoryData = typeof synergyStoryJson;
export type SynergyStoryContent = typeof synergyStoryJson["en"];

export type OurMissionData = SynergyStoryContent["ourMission"];
export type OurVisionData = SynergyStoryContent["ourVision"];
export type OurExcellenceData = SynergyStoryContent["ourExcellence"];
export type OurLeadersHeaderData = SynergyStoryContent["ourLeaders"];
export type RestSectionsData = SynergyStoryContent["restSections"];

/**
 * Returns localized Synergy Story CMS data synchronously.
 * Can be used in both Server Components and Client Components.
 */
export function getSynergyStoryData(locale?: string): SynergyStoryContent {
  const currentLocale = (locale === "hi" ? "hi" : "en") as keyof SynergyStoryData;
  return synergyStoryJson[currentLocale] || synergyStoryJson.en;
}

/**
 * Client-side React hook to get localized Synergy Story CMS data based on active next-intl locale.
 */
export function useSynergyStoryData(): SynergyStoryContent {
  const fromDb = useCmsData<SynergyStoryContent>("the-synergy-story");
  if (fromDb) return fromDb;

  let locale = "en";
  try {
    // eslint-disable-next-line react-hooks/rules-of-hooks
    locale = useLocale();
  } catch {
    locale = "en";
  }
  return getSynergyStoryData(locale);
}
