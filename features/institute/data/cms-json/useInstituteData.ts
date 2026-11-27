import { useLocale } from "next-intl";
import instituteJson from "./institute.json";
import { useCmsData } from "@features/cms/components/CmsDataProvider";

export interface InstituteSection {
  title: string;
  description?: string[];
  items?: string[];
}

export interface InstituteData {
  slug: string;
  name: string;
  heroTitle: string;
  heroSubtitle: string;
  bannerImage: string;
  bannerImageMobile?: string;
  themeBgClass: string;
  sections: InstituteSection[];
}

export function useInstituteData(): InstituteData[] {
  const fromDb = useCmsData<InstituteData[]>("institute");
  if (fromDb && Array.isArray(fromDb)) return fromDb;

  let locale = "en";
  try {
    // eslint-disable-next-line react-hooks/rules-of-hooks
    locale = useLocale();
  } catch {
    locale = "en";
  }
  const lang = locale === "hi" ? "hi" : "en";
  return (instituteJson[lang] || instituteJson.en) as InstituteData[];
}

export function getInstituteData(locale = "en"): InstituteData[] {
  const lang = locale === "hi" ? "hi" : "en";
  return (instituteJson[lang] || instituteJson.en) as InstituteData[];
}

export function getInstitutePageBySlug(slug: string, locale = "en"): InstituteData | undefined {
  const items = getInstituteData(locale);
  return items.find((item) => item.slug === slug);
}
