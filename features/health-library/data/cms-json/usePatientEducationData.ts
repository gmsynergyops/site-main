import { useLocale } from "next-intl";
import patientEducationRaw from "./patient-education.json";
import { useCmsData } from "@features/cms/components/CmsDataProvider";
import {
  Apple,
  Brain,
  CupSoda,
  Dumbbell,
  FileBarChart2,
  FileCheck,
  FileSearch,
  FlaskConical,
  GlassWater,
  HeartPulse,
  Landmark,
  LucideIcon,
  MoonStar,
  Pill,
  Radiation,
  Salad,
  ScanLine,
  ShieldCheck,
  Stethoscope,
  Sun,
  Syringe,
} from "lucide-react";

export type PatientEducationCMSData = typeof patientEducationRaw.en;
export type CancerPreventionData = typeof patientEducationRaw.en.cancerPrevention;
export type DiagnosisAndStagingData = typeof patientEducationRaw.en.diagnosisAndStaging;
export type NutritionAndWellnessData = typeof patientEducationRaw.en.nutritionAndWellness;
export type TreatmentOptionsData = typeof patientEducationRaw.en.treatmentOptions;

export const patientEducationIconMap: Record<string, LucideIcon> = {
  ShieldCheck,
  Salad,
  Dumbbell,
  CupSoda,
  Sun,
  Syringe,
  HeartPulse,
  Stethoscope,
  FileSearch,
  ScanLine,
  FileCheck,
  FileBarChart2,
  Brain,
  GlassWater,
  Apple,
  MoonStar,
  Landmark,
  Radiation,
  FlaskConical,
  Pill,
};

export function getPatientEducationData(locale: string = "en"): PatientEducationCMSData {
  const normalizedLocale = (locale.toLowerCase().startsWith("hi") ? "hi" : "en") as keyof typeof patientEducationRaw;
  return (patientEducationRaw[normalizedLocale] || patientEducationRaw.en) as PatientEducationCMSData;
}

export function usePatientEducationData(): PatientEducationCMSData {
  // Hooks must ALWAYS run in the same order — never return before all hooks
  // fire, otherwise React throws a hooks-order violation once the DB-backed
  // provider starts supplying "patient-education" data.
  const fromDb = useCmsData<PatientEducationCMSData>("patient-education");
  let locale = "en";
  try {
    // eslint-disable-next-line react-hooks/rules-of-hooks
    locale = useLocale();
  } catch {
    locale = "en";
  }
  if (fromDb && typeof fromDb === "object") return fromDb;
  return getPatientEducationData(locale);
}

export function useCancerPreventionData(): CancerPreventionData {
  return usePatientEducationData().cancerPrevention;
}

export function useDiagnosisAndStagingData(): DiagnosisAndStagingData {
  return usePatientEducationData().diagnosisAndStaging;
}

export function useNutritionAndWellnessData(): NutritionAndWellnessData {
  return usePatientEducationData().nutritionAndWellness;
}

export function useTreatmentOptionsData(): TreatmentOptionsData {
  return usePatientEducationData().treatmentOptions;
}
