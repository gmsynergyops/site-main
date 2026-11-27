import doctorsJson from "./doctors.json";
import { useLocale } from "next-intl";

export interface DoctorAvailability {
  day: string;
  time: string;
}

export interface LocalizedDoctor {
  id: number;
  image: string;
  isSenior: boolean;
  availability: DoctorAvailability[];
  name: string;
  department: string;
  qualification: string;
  experience: string;
  specialties?: string[];
}

export interface DoctorsFilterLabels {
  filters: string;
  department: string;
  allDepartments: string;
  specialty: string;
  allSpecialties: string;
  dayAvailable: string;
  anyDay: string;
  timeRange: string;
  anyTime: string;
  morning: string;
  afternoon: string;
  seniorDoctor: string;
  experience: string;
  availability: string;
  bookAppointment: string;
  noDoctorsFound: string;
  adjustFilters: string;
}

export interface DoctorsPageHeader {
  title: string;
  subtitle: string;
  searchPlaceholder: string;
  filterLabels: DoctorsFilterLabels;
  days: Record<string, string>;
}

export interface DoctorsPageData {
  pageHeader: DoctorsPageHeader;
  doctors: LocalizedDoctor[];
}

type JsonDoctor = (typeof doctorsJson.doctors)[number];

/**
 * Returns localized Doctors CMS data synchronously.
 * Can be used in both Server Components and Client Components.
 */
export function getDoctorsData(locale?: string): DoctorsPageData {
  const currentLocale = (locale === "hi" ? "hi" : "en") as "en" | "hi";
  const header = doctorsJson.pageHeader[currentLocale] || doctorsJson.pageHeader.en;

  const localizedDoctors: LocalizedDoctor[] = doctorsJson.doctors.map((rawDoc) => {
    const doc = rawDoc as unknown as JsonDoctor & { specialties?: string[] };
    const loc = currentLocale === "hi" ? doc.hi || doc.en : doc.en;
    const rawExp = loc.experience || "10+ years";
    const cleanExp = String(rawExp)
      .replace(/years\s+years/gi, "years")
      .replace(/years\s+वर्ष/gi, "वर्ष")
      .trim();

    return {
      id: doc.id,
      image: doc.image || "/doctors/fallback-male-doctor.png",
      isSenior: doc.isSenior,
      availability: doc.availability,
      name: loc.name,
      department: loc.department,
      qualification: loc.qualification,
      experience: cleanExp,
      specialties: Array.isArray(doc.specialties) ? doc.specialties : [],
    };
  });

  return {
    pageHeader: header,
    doctors: localizedDoctors,
  };
}

/**
 * Client-side React hook to get localized Doctors CMS data based on active next-intl locale.
 */
export function useDoctorsData(): DoctorsPageData {
  let locale = "en";
  try {
    // eslint-disable-next-line react-hooks/rules-of-hooks
    locale = useLocale();
  } catch {
    locale = "en";
  }
  return getDoctorsData(locale);
}

export const useDoctors = (): LocalizedDoctor[] => {
  return useDoctorsData().doctors;
};
