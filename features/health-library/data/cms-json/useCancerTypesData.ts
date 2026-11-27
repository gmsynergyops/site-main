import { useLocale } from "next-intl";
import { CancerTypeData } from "@shared/types";
import cancerTypesRaw from "./cancer-types.json";
import { useCmsData } from "@features/cms/components/CmsDataProvider";

export function getCancerTypesData(locale: string = "en"): CancerTypeData[] {
  const normalizedLocale = (locale.toLowerCase().startsWith("hi") ? "hi" : "en") as keyof typeof cancerTypesRaw;
  const list = cancerTypesRaw[normalizedLocale] || cancerTypesRaw.en;
  return list as unknown as CancerTypeData[];
}

export function getCancerTypeBySlug(slug: string, locale: string = "en"): CancerTypeData | undefined {
  const list = getCancerTypesData(locale);
  return list.find((c) => c.typeName === slug);
}

export function useCancerTypesData(): CancerTypeData[] {
  // Hooks must ALWAYS run in the same order — never return before all hooks
  // fire, otherwise React throws a hooks-order violation once the DB-backed
  // provider starts supplying "cancer-types" data.
  const fromDb = useCmsData<CancerTypeData[]>("cancer-types");
  let locale = "en";
  try {
    // eslint-disable-next-line react-hooks/rules-of-hooks
    locale = useLocale();
  } catch {
    locale = "en";
  }
  if (fromDb && Array.isArray(fromDb)) return fromDb as CancerTypeData[];
  return getCancerTypesData(locale);
}
