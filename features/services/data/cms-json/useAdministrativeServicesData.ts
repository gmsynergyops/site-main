import { useLocale } from "next-intl";
import administrativeDataRaw from "./administrative-services.json";
import { useCmsData } from "@features/cms/components/CmsDataProvider";

export type AdmissionFeature = {
  id: string;
  title: string;
  description: string;
  icon: string;
};

export type AdmissionSupport = {
  title: string;
  description: string;
  button: string;
  phoneKey: string;
};

export type AdmissionDischargeData = {
  id: string;
  slug: string;
  title: string;
  heroImage: string;
  features: AdmissionFeature[];
  support: AdmissionSupport;
};

export type MedicalRecordsFeature = {
  id: string;
  title: string;
  description: string;
  icon: string;
};

export type MedicalRecordsSecure = {
  title: string;
  description: string;
};

export type MedicalRecordsRequirement = {
  id: string;
  title: string;
  desc: string;
};

export type MedicalRecordsDesk = {
  title: string;
  description: string;
  requirements: MedicalRecordsRequirement[];
  directionsButton: string;
  callButton: string;
};

export type MedicalRecordsData = {
  id: string;
  slug: string;
  title: string;
  heroImage: string;
  secure: MedicalRecordsSecure;
  services: MedicalRecordsFeature[];
  desk: MedicalRecordsDesk;
};

export type AdministrativeServicesData = {
  admissionDischarge: AdmissionDischargeData;
  medicalRecords: MedicalRecordsData;
};

export function getAdministrativeServicesData(locale: string = "en"): AdministrativeServicesData {
  const normalizedLocale = (locale.toLowerCase().startsWith("hi") ? "hi" : "en") as keyof typeof administrativeDataRaw;
  const data = administrativeDataRaw[normalizedLocale] || administrativeDataRaw.en;
  return data as AdministrativeServicesData;
}

export function getAdmissionDischargeData(locale: string = "en"): AdmissionDischargeData {
  return getAdministrativeServicesData(locale).admissionDischarge;
}

export function getMedicalRecordsData(locale: string = "en"): MedicalRecordsData {
  return getAdministrativeServicesData(locale).medicalRecords;
}

export function useAdministrativeServicesData(): AdministrativeServicesData {
  const fromDb = useCmsData<AdministrativeServicesData>("administrative-services");
  if (fromDb) return fromDb;
  let locale = "en";
  try {
    locale = useLocale();
  } catch {
    locale = "en";
  }
  return getAdministrativeServicesData(locale);
}

export function useAdmissionDischargeData(): AdmissionDischargeData {
  const data = useAdministrativeServicesData();
  return data.admissionDischarge;
}

export function useMedicalRecordsData(): MedicalRecordsData {
  const data = useAdministrativeServicesData();
  return data.medicalRecords;
}
