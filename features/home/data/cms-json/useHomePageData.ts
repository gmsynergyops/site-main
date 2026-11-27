import homeJson from "./home.json";
import { useLocale } from "next-intl";
import { useCmsData } from "@features/cms/components/CmsDataProvider";

export type HomePageData = typeof homeJson;
export type HomePageContent = typeof homeJson["en"];

export type HospitalHighlightItem = HomePageContent["hospitalHighlights"]["items"][number];
export type FaqItem = HomePageContent["faqs"]["items"][number];
export type { SharedLeaderItem as LeaderItem } from "@features/leadership/data/cms-json/useLeadersData";
export type { SharedTestimonialItem as PatientTestimonialItem } from "@features/testimonials/data/cms-json/useTestimonialsData";

/**
 * Returns localized Home Page CMS data synchronously.
 * Can be used in both Server Components and Client Components.
 */
export function getHomePageData(locale?: string): HomePageContent {
  const currentLocale = (locale === "hi" ? "hi" : "en") as keyof HomePageData;
  return homeJson[currentLocale] || homeJson.en;
}

/**
 * Client-side React hook to get localized Home Page CMS data based on active next-intl locale.
 */
export function useHomePageData(): HomePageContent {
  const fromDb = useCmsData<HomePageContent>("home");
  if (fromDb) return fromDb;

  let locale = "en";
  try {
    // eslint-disable-next-line react-hooks/rules-of-hooks
    locale = useLocale();
  } catch {
    locale = "en";
  }
  return getHomePageData(locale);
}
