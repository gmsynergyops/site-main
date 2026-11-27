import centersJson from "./centers.json";
import { useLocale } from "next-intl";
import { useCmsData } from "@features/cms/components/CmsDataProvider";

export interface CenterLocation {
  id: string;
  number: string;
  name: string;
  shortName: string;
  tag: string;
  address: string;
  description: string;
  mapUrl: string;
  accent: "blue" | "pink";
}

export interface CenterSection {
  title: string;
  description?: string[];
  items?: string[];
}

export interface SingleCenterPageData {
  slug: string;
  name: string;
  heroTitle: string;
  heroSubtitle: string;
  bannerImage: string;
  themeBgClass: string;
  centers?: CenterLocation[];
  sections: CenterSection[];
}

export type CentersUI = typeof centersJson.en.ui;

export interface CentersDataReturn {
  ui: CentersUI;
  pages: SingleCenterPageData[];
  getPage: (slug: string) => SingleCenterPageData | undefined;
}

/**
 * Returns localized Centers CMS data synchronously.
 * Can be used in both Server Components and Client Components.
 */
export function getCentersData(locale?: string): CentersDataReturn {
  const currentLocale = (locale === "hi" ? "hi" : "en") as keyof typeof centersJson;
  const content = centersJson[currentLocale] || centersJson.en;

  return {
    ui: content.ui,
    pages: content.pages as SingleCenterPageData[],
    getPage: (slug: string) =>
      (content.pages as SingleCenterPageData[]).find((p) => p.slug === slug),
  };
}

/**
 * Client-side React hook to get localized Centers CMS data based on active next-intl locale.
 */
export function useCentersData(): CentersDataReturn {
  const fromDb = useCmsData<any>("centers");
  if (fromDb && fromDb.pages) {
    return {
      ui: fromDb.ui || centersJson.en.ui,
      pages: fromDb.pages as SingleCenterPageData[],
      getPage: (slug: string) =>
        (fromDb.pages as SingleCenterPageData[]).find((p: any) => p.slug === slug),
    };
  }

  let locale = "en";
  try {
    // eslint-disable-next-line react-hooks/rules-of-hooks
    locale = useLocale();
  } catch {
    locale = "en";
  }
  return getCentersData(locale);
}
