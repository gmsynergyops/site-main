import departmentsJson from "./departments.json";
import { DepartmentData } from "@shared/types";
import { useLocale } from "next-intl";

export type DepartmentLocale = "en" | "hi";

/**
 * Returns localized list of departments synchronously.
 * Safe to use in both Server Components and Client Components.
 */
export function getDepartmentsData(locale?: string): DepartmentData[] {
  const currentLocale = (locale === "hi" ? "hi" : "en") as DepartmentLocale;
  const content = departmentsJson[currentLocale] || departmentsJson.en;
  return content.departments as unknown as DepartmentData[];
}

/**
 * Finds a single department by slug (with alias resolution for medical-oncology)
 */
export function getDepartmentBySlug(slug: string, locale?: string): DepartmentData | undefined {
  const depts = getDepartmentsData(locale);
  return depts.find(
    (dept) =>
      dept.slug === slug ||
      dept.id === slug ||
      (slug === "medical-oncology" && dept.slug === "medical-oncology-and-hemato-oncology") ||
      (slug === "medical-oncology-and-hemato-oncology" && dept.slug === "medical-oncology") ||
      (slug === "head-and-neck" && dept.id === "head-neck") ||
      (slug === "emergency-and-critical-care" && dept.id === "emergency-critical-care")
  );
}

/**
 * React hook to get localized departments list in Client Components.
 */
export function useDepartmentsData(): DepartmentData[] {
  let locale = "en";
  try {
    // eslint-disable-next-line react-hooks/rules-of-hooks
    locale = useLocale();
  } catch {
    locale = "en";
  }
  return getDepartmentsData(locale);
}

export const useDepartmentData = useDepartmentsData;


/**
 * React hook to get a single department by slug in Client Components.
 */
export function useDepartment(slug: string): DepartmentData | undefined {
  const depts = useDepartmentsData();
  return depts.find(
    (dept) =>
      dept.slug === slug ||
      dept.id === slug ||
      (slug === "medical-oncology" && dept.slug === "medical-oncology-and-hemato-oncology") ||
      (slug === "medical-oncology-and-hemato-oncology" && dept.slug === "medical-oncology") ||
      (slug === "head-and-neck" && dept.id === "head-neck") ||
      (slug === "emergency-and-critical-care" && dept.id === "emergency-critical-care")
  );
}
