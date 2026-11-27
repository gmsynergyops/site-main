import { useLocale } from "next-intl";
import faqsRaw from "./faqs.json";
import { useCmsData } from "@features/cms/components/CmsDataProvider";

export type FaqQuestion = {
  id: string;
  question: string;
  answer: string;
};

export type FaqCategory = {
  id: string;
  title: string;
  p1: string;
  p2: string;
  questions: FaqQuestion[];
};

export type FaqsCMSData = {
  general: FaqCategory;
  beforeVisit: FaqCategory;
  duringTreatment: FaqCategory;
  afterTreatment: FaqCategory;
};

export function getFaqsData(locale: string = "en"): FaqsCMSData {
  const normalizedLocale = (locale.toLowerCase().startsWith("hi") ? "hi" : "en") as keyof typeof faqsRaw;
  return (faqsRaw[normalizedLocale] || faqsRaw.en) as FaqsCMSData;
}

export function useFaqsData(): FaqsCMSData {
  // Hooks must ALWAYS run in the same order — never return before all hooks
  // fire, otherwise React throws a hooks-order violation once the DB-backed
  // provider starts supplying "health-faqs" data.
  const fromDb = useCmsData<FaqsCMSData>("health-faqs");
  let locale = "en";
  try {
    // eslint-disable-next-line react-hooks/rules-of-hooks
    locale = useLocale();
  } catch {
    locale = "en";
  }
  if (fromDb && typeof fromDb === "object") return fromDb;
  return getFaqsData(locale);
}

export function useGeneralQuestions(): FaqQuestion[] {
  return useFaqsData().general.questions;
}

export function useBeforeVisitQuestions(): FaqQuestion[] {
  return useFaqsData().beforeVisit.questions;
}

export function useDuringTreatmentQuestions(): FaqQuestion[] {
  return useFaqsData().duringTreatment.questions;
}

export function useAfterTreatmentQuestions(): FaqQuestion[] {
  return useFaqsData().afterTreatment.questions;
}
