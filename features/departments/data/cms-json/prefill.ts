import patientCareJson from "@features/patient-care/data/cms-json/patient-care.json";
import tpaJson from "@features/patient-care/data/cms-json/tpa-insurance.json";
import adminJson from "@features/services/data/cms-json/administrative-services.json";
import specializedJson from "@features/services/data/cms-json/specialized-services.json";
import {
  ADMIN_SECTION_BY_SLUG,
  PATIENT_CARE_SECTION_BY_SLUG,
  SPECIALIZED_TAB_BY_SLUG,
} from "@features/departments/lib/department-page-slugs";

/**
 * Prefill helpers: when a Department-managed page is created in the admin,
 * its bilingual pageContent can be seeded from the live site's static JSON
 * so the editor starts with the current public content.
 */

export function prefillPageContent(
  pageType: string,
  slug: string
): { en: any; hi: any } | null {
  switch (pageType) {
    case "patient-care": {
      const key = PATIENT_CARE_SECTION_BY_SLUG[slug];
      if (!key) return null;
      const en = (patientCareJson as any)?.en?.[key];
      const hi = (patientCareJson as any)?.hi?.[key];
      return { en: en ?? null, hi: hi ?? en ?? null };
    }
    case "tpa-insurance": {
      return {
        en: (tpaJson as any).en ?? null,
        hi: (tpaJson as any).hi ?? (tpaJson as any).en ?? null,
      };
    }
    case "administrative": {
      const key = ADMIN_SECTION_BY_SLUG[slug];
      if (!key) return null;
      const en = (adminJson as any)?.en?.[key];
      const hi = (adminJson as any)?.hi?.[key];
      return { en: en ?? null, hi: hi ?? en ?? null };
    }
    case "specialized": {
      const tabKey = SPECIALIZED_TAB_BY_SLUG[slug];
      if (!tabKey) return null;
      const enTab = (specializedJson as any)?.en?.services?.[tabKey];
      const hiTab = (specializedJson as any)?.hi?.services?.[tabKey];
      return {
        en: { tabKey, data: enTab ?? null },
        hi: { tabKey, data: hiTab ?? enTab ?? null },
      };
    }
    default:
      return null;
  }
}
