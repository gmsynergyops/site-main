import { useLocale } from "next-intl";
import cancerCareJson from "./cancer-care.json";
import { useCmsData } from "@features/cms/components/CmsDataProvider";

export interface CancerCareSection {
  title: string;
  description?: string[];
  items?: string[];
}

export interface CancerCareData {
  slug: string;
  name: string;
  heroTitle: string;
  heroSubtitle: string;
  bannerImage: string;
  themeBgClass: string;
  sections: CancerCareSection[];
}

export function useCancerCareData(): CancerCareData[] {
  // Hooks must ALWAYS run in the same order — never return before all hooks
  // fire, otherwise React throws a hooks-order violation once the DB-backed
  // provider starts supplying "cancer-care" data.
  const fromDb = useCmsData<CancerCareData[]>("cancer-care");
  let locale = "en";
  try {
    // eslint-disable-next-line react-hooks/rules-of-hooks
    locale = useLocale();
  } catch {
    locale = "en";
  }
  const lang = locale === "hi" ? "hi" : "en";
  if (fromDb && Array.isArray(fromDb)) return fromDb;
  return (cancerCareJson[lang] || cancerCareJson.en) as CancerCareData[];
}

export function getCancerCareData(locale = "en"): CancerCareData[] {
  const lang = locale === "hi" ? "hi" : "en";
  return (cancerCareJson[lang] || cancerCareJson.en) as CancerCareData[];
}

export function getCancerCareBySlug(slug: string, locale = "en"): CancerCareData | undefined {
  const items = getCancerCareData(locale);
  return items.find((item) =>
    item.slug === slug ||
    (slug === "medical-oncology" && item.slug === "medical-oncology-and-hemato-oncology")
  );
}
