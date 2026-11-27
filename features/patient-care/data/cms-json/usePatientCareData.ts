import { useLocale } from "next-intl";
import patientCareRaw from "./patient-care.json";
import { useCmsData } from "@features/cms/components/CmsDataProvider";

export type PatientCareCMSData = typeof patientCareRaw.en;
export type SecondOpinionData = typeof patientCareRaw.en.secondOpinion;
export type EmergencyCareData = typeof patientCareRaw.en.emergencyCare;
export type InPatientFacilitiesData = typeof patientCareRaw.en.inPatient;
export type OutPatientClinicData = typeof patientCareRaw.en.outPatient;
export type HealthChecksData = typeof patientCareRaw.en.healthChecks;

export function getPatientCareData(locale: string = "en"): PatientCareCMSData {
  const normalizedLocale = (locale.toLowerCase().startsWith("hi") ? "hi" : "en") as keyof typeof patientCareRaw;
  const data = patientCareRaw[normalizedLocale] || patientCareRaw.en;
  return data as PatientCareCMSData;
}

export function getSecondOpinionData(locale: string = "en"): SecondOpinionData {
  return getPatientCareData(locale).secondOpinion;
}

export function getEmergencyCareData(locale: string = "en"): EmergencyCareData {
  return getPatientCareData(locale).emergencyCare;
}

export function getInPatientFacilitiesData(locale: string = "en"): InPatientFacilitiesData {
  return getPatientCareData(locale).inPatient;
}

export function getOutPatientClinicData(locale: string = "en"): OutPatientClinicData {
  return getPatientCareData(locale).outPatient;
}

export function getHealthChecksData(locale: string = "en"): HealthChecksData {
  return getPatientCareData(locale).healthChecks;
}

export function usePatientCareData(): PatientCareCMSData {
  const fromDb = useCmsData<PatientCareCMSData>("patient-care");
  if (fromDb) return fromDb;
  let locale = "en";
  try {
    locale = useLocale();
  } catch {
    locale = "en";
  }
  return getPatientCareData(locale);
}

export function useSecondOpinionData(): SecondOpinionData {
  const data = usePatientCareData();
  return data.secondOpinion;
}

export function useEmergencyCareData(): EmergencyCareData {
  const data = usePatientCareData();
  return data.emergencyCare;
}

export function useInPatientFacilitiesData(): InPatientFacilitiesData {
  const data = usePatientCareData();
  return data.inPatient;
}

export function useOutPatientClinicData(): OutPatientClinicData {
  const data = usePatientCareData();
  return data.outPatient;
}

export function useHealthChecksData(): HealthChecksData {
  const data = usePatientCareData();
  return data.healthChecks;
}
