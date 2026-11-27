import testimonialsJson from "./testimonials.json";
import { useLocale } from "next-intl";

export type TestimonialsData = typeof testimonialsJson;
export type TestimonialsContent = typeof testimonialsJson["en"];
export type SharedTestimonialItem = TestimonialsContent["items"][number];

export function getTestimonialsData(locale?: string): TestimonialsContent {
  const currentLocale = (locale === "hi" ? "hi" : "en") as keyof TestimonialsData;
  return testimonialsJson[currentLocale] || testimonialsJson.en;
}

export function useTestimonialsData(): TestimonialsContent {
  let locale = "en";
  try {
    // eslint-disable-next-line react-hooks/rules-of-hooks
    locale = useLocale();
  } catch {
    locale = "en";
  }
  return getTestimonialsData(locale);
}
