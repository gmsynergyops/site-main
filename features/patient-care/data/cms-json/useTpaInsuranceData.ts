import tpaJson from "./tpa-insurance.json";
import { useLocale } from "next-intl";
import { useCmsData } from "@features/cms/components/CmsDataProvider";

export type TpaLocale = "en" | "hi";
export type TpaContent = typeof tpaJson.en;

export function getTpaInsuranceData(locale?: string): TpaContent {
  const currentLocale = (locale === "hi" ? "hi" : "en") as TpaLocale;
  return tpaJson[currentLocale] || tpaJson.en;
}

export function useTpaInsuranceData(): TpaContent {
  const fromDb = useCmsData<TpaContent>("tpa-insurance");
  if (fromDb) return fromDb;

  let locale = "en";
  try {
    // eslint-disable-next-line react-hooks/rules-of-hooks
    locale = useLocale();
  } catch {
    locale = "en";
  }
  return getTpaInsuranceData(locale);
}
