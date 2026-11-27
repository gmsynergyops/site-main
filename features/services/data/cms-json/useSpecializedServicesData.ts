import { useLocale } from "next-intl";
import {
  Activity,
  BedDouble,
  HeartPulse,
  PersonStanding,
  Scissors,
  ShieldCheck,
  Siren,
  Syringe,
  Users,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import specializedDataRaw from "./specialized-services.json";
import { useCmsData } from "@features/cms/components/CmsDataProvider";

export type ServiceKey = "ICU" | "OT" | "PHYSIOTHERAPY";
export const serviceKeys: ServiceKey[] = ["ICU", "OT", "PHYSIOTHERAPY"];

export type StatItem = { value: string; label: string };
export type ChecklistItem = { kind: "line"; text: string } | { kind: "card"; title: string; desc: string };
export type Block = { title: string; icon: LucideIcon; type: "check" | "tag"; items: string[] };

export type Service = {
  id: string;
  key: ServiceKey;
  label: string;
  shortLabel: string;
  title: string;
  subtitle: string;
  description: string;
  secondaryDescription: string;
  icon: LucideIcon;
  stats: StatItem[];
  servicesTitle: string;
  serviceItems: ChecklistItem[];
  blocks: Block[];
  whyTitle: string;
  why: string[];
  commitment?: string;
  images: string[];
};

export type SpecializedCMSHeader = {
  eyebrow: string;
  title: string;
  subtitle: string;
};

export type SpecializedCMSButtons = {
  bookAppointment: string;
  emergencyHotline: string;
};

export type SpecializedCMSSections = {
  whatWeOffer: string;
  synergyDifference: string;
  ourCommitment: string;
};

export type SpecializedCMSEmergencyBanner = {
  title: string;
  description: string;
};

export type SpecializedCMSData = {
  header: SpecializedCMSHeader;
  buttons: SpecializedCMSButtons;
  sections: SpecializedCMSSections;
  emergencyBanner: SpecializedCMSEmergencyBanner;
  services: Record<ServiceKey, Service>;
};

const iconMap: Record<string, LucideIcon> = {
  HeartPulse,
  Syringe,
  PersonStanding,
  Siren,
  BedDouble,
  Activity,
  Scissors,
  ShieldCheck,
  Users,
};

function formatServices(locale: "en" | "hi", overrideRaw?: any): SpecializedCMSData {
  const currentLocale = (locale === "hi" ? "hi" : "en") as keyof typeof specializedDataRaw;
  const raw = overrideRaw || specializedDataRaw[currentLocale] || specializedDataRaw.en;

  const services = (Object.keys(raw.services) as ServiceKey[]).reduce((acc, key) => {
    const s = raw.services[key];
    acc[key] = {
      id: s.id,
      key,
      label: s.label,
      shortLabel: s.shortLabel,
      title: s.title,
      subtitle: s.subtitle,
      description: s.description,
      secondaryDescription: s.secondaryDescription,
      icon: iconMap[s.iconKey] || HeartPulse,
      stats: s.stats,
      servicesTitle: s.servicesTitle,
      serviceItems: s.serviceItems as ChecklistItem[],
      blocks: (s.blocks || []).map((b: any) => ({
        title: b.title,
        icon: iconMap[b.iconKey] || Activity,
        type: b.type as "check" | "tag",
        items: b.items,
      })),
      whyTitle: s.whyTitle,
      why: s.why,
      commitment: "commitment" in s ? (s as { commitment?: string }).commitment : undefined,
      images: s.images,
    };
    return acc;
  }, {} as Record<ServiceKey, Service>);

  return {
    header: raw.header,
    buttons: raw.buttons,
    sections: raw.sections,
    emergencyBanner: raw.emergencyBanner,
    services,
  };
}

export function getSpecializedServicesData(locale: string = "en"): SpecializedCMSData {
  const normalizedLocale = locale.toLowerCase().startsWith("hi") ? "hi" : "en";
  return formatServices(normalizedLocale);
}

export function useSpecializedServicesCMS(): SpecializedCMSData {
  const fromDb = useCmsData<any>("specialized-services");
  let locale = "en";
  try {
    // eslint-disable-next-line react-hooks/rules-of-hooks
    locale = useLocale();
  } catch {
    locale = "en";
  }
  const normalizedLocale = locale.toLowerCase().startsWith("hi") ? "hi" : "en";
  return formatServices(normalizedLocale, fromDb);
}

export function useSpecializedServicesData(): Record<ServiceKey, Service> {
  const cms = useSpecializedServicesCMS();
  return cms.services;
}
