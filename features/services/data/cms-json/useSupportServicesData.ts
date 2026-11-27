import supportServicesJson from "./support-services.json";
import { useLocale } from "next-intl";
import { useCmsData } from "@features/cms/components/CmsDataProvider";
import { IconType } from "react-icons/lib";
import {
  FaPills,
  FaHandHoldingDroplet,
  FaUtensils,
  FaShieldHalved,
  FaTruckMedical,
  FaPersonWalking,
  FaXRay,
} from "react-icons/fa6";
import { SupportServiceProps } from "@shared/types";

const ICON_MAP: Record<string, IconType> = {
  FaPills,
  FaHandHoldingDroplet,
  FaUtensils,
  FaShieldHalved,
  FaTruckMedical,
  FaPersonWalking,
  FaXRay,
};

export type SupportServiceLocale = "en" | "hi";

export interface SingleSupportService {
  id: string;
  slug: string;
  heroImage: string;
  title: string;
  description: string;
  services: {
    id: string;
    title: string;
    description: string;
    iconKey: string;
    details: string;
    commonUses: string[];
  }[];
  preparationTips: string[];
  whyChoose: {
    title: string;
    items: {
      badge: string;
      title: string;
      description: string;
    }[];
  };
  faqs: {
    question: string;
    answer: string;
  }[];
  cta: {
    title: string;
    description: string;
    buttons: {
      text: string;
      variant: string;
      href: string;
    }[];
  };
}

/**
 * Converts a SingleSupportService to SupportServiceProps with React icon component.
 */
function toSupportServiceProps(raw: SingleSupportService): SupportServiceProps {
  return {
    heroImage: raw.heroImage,
    title: raw.title,
    description: raw.description,
    services: raw.services.map((s) => ({
      ...s,
      icon: ICON_MAP[s.iconKey] || FaXRay,
    })),
    preparationTips: raw.preparationTips,
    whyChoose: raw.whyChoose,
    faqs: raw.faqs,
    cta: {
      title: raw.cta.title,
      description: raw.cta.description,
      buttons: raw.cta.buttons.map((b) => ({
        text: b.text,
        variant: (b.variant as any) || "default",
        href: b.href,
      })),
    },
  };
}

export function getSupportServicesData(locale?: string): SingleSupportService[] {
  const currentLocale = (locale === "hi" ? "hi" : "en") as SupportServiceLocale;
  const content = supportServicesJson[currentLocale] || supportServicesJson.en;
  return content.services as SingleSupportService[];
}

export function getSupportServiceBySlug(slug: string, locale?: string): SupportServiceProps | undefined {
  const list = getSupportServicesData(locale);
  const found = list.find((s) => s.slug === slug || s.id === slug);
  return found ? toSupportServiceProps(found) : undefined;
}

export function useSupportService(slug: string): SupportServiceProps | undefined {
  const fromDb = useCmsData<any>("support-services");
  if (fromDb && Array.isArray(fromDb.services)) {
    const found = fromDb.services.find((s: any) => s.slug === slug || s.id === slug);
    if (found) return toSupportServiceProps(found);
  }

  let locale = "en";
  try {
    // eslint-disable-next-line react-hooks/rules-of-hooks
    locale = useLocale();
  } catch {
    locale = "en";
  }
  return getSupportServiceBySlug(slug, locale);
}

export const useAmbulanceData = () => useSupportService("ambulance")!;
export const useBloodBankData = () => useSupportService("blood-bank")!;
export const useDiagnosticImagingData = () => useSupportService("diagnostic-imaging")!;
export const useDialysisData = () => useSupportService("dialysis")!;
export const useDietaryData = () => useSupportService("dietary")!;
export const useLaboratoryData = () => useSupportService("laboratory")!;
export const usePharmacyData = () => useSupportService("pharmacy")!;
export const usePhysiotherapyData = () => useSupportService("physiotherapy")!;
export const useSecurityData = () => useSupportService("security")!;

export const diagnosticImagingData = getSupportServiceBySlug("diagnostic-imaging", "en")!;
export const dialysisData = getSupportServiceBySlug("dialysis", "en")!;
export const laboratoryData = getSupportServiceBySlug("laboratory", "en")!;


