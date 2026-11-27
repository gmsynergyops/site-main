import { useLocale } from "next-intl";
import survivorsJson from "./survivors.json";
import { useCmsData } from "@features/cms/components/CmsDataProvider";

export interface SurvivorSection {
  title: string;
  description?: string[];
  items?: string[];
  isQuotes?: boolean;
}

export interface SurvivorData {
  slug: string;
  name: string;
  heroTitle: string;
  heroSubtitle: string;
  bannerImage: string;
  bannerImageMobile?: string;
  themeBgClass: string;
  sections: SurvivorSection[];
}

export function useSurvivorsData(): SurvivorData[] {
  const fromDb = useCmsData<any>("cancer-survivors");
  if (fromDb && Array.isArray(fromDb.megaArray)) {
    return fromDb.megaArray as SurvivorData[];
  }

  let locale = "en";
  try {
    // eslint-disable-next-line react-hooks/rules-of-hooks
    locale = useLocale();
  } catch {
    locale = "en";
  }
  const lang = locale === "hi" ? "hi" : "en";
  const content = survivorsJson[lang] || survivorsJson.en;
  return content.megaArray as SurvivorData[];
}

export function getSurvivorsData(locale = "en"): SurvivorData[] {
  const lang = locale === "hi" ? "hi" : "en";
  const content = survivorsJson[lang] || survivorsJson.en;
  return content.megaArray as SurvivorData[];
}

export function getSurvivorPageBySlug(slug: string, locale = "en"): SurvivorData | undefined {
  const items = getSurvivorsData(locale);
  return items.find((item) => item.slug === slug);
}

export function useSurvivorsSupportContent() {
  const locale = useLocale();
  const lang = locale === "hi" ? "hi" : "en";
  const content = survivorsJson[lang] || survivorsJson.en;
  return {
    storiesOfHope: content.storiesOfHope,
    supportPrograms: content.supportPrograms,
    getInvolved: content.getInvolved,
  };
}
