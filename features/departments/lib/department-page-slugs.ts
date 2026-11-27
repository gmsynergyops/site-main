/**
 * Client-safe slug maps shared between the server-side Department overrides
 * (department-page-data.ts) and the client-side admin editors (prefill.ts).
 *
 * IMPORTANT: keep this module free of any server-only imports (mongoose, fs)
 * so it can safely be bundled into client components.
 */

/** /patient-care/<slug> -> section key inside the patient-care CMS doc */
export const PATIENT_CARE_SECTION_BY_SLUG: Record<string, string> = {
  "second-opinion": "secondOpinion",
  emergency: "emergencyCare",
  "in-patient": "inPatient",
  "out-patient": "outPatient",
  "health-checks": "healthChecks",
};

/** /services/<slug> -> section key inside the administrative-services CMS doc */
export const ADMIN_SECTION_BY_SLUG: Record<string, string> = {
  "admission-and-discharge": "admissionDischarge",
  "medical-records": "medicalRecords",
};

export const PAGE_TYPE_BY_SLUG: Record<string, string> = {
  ...Object.fromEntries(Object.keys(PATIENT_CARE_SECTION_BY_SLUG).map((s) => [s, "patient-care"])),
  insurance: "tpa-insurance",
  "admission-and-discharge": "administrative",
  "medical-records": "administrative",
  "specialized-services": "specialized",
};

/**
 * Specialized Services tab keys as used by public specialized-services.json
 * ("services.ICU" | "services.OT" | "services.PHYSIOTHERAPY").
 */
export const SPECIALIZED_TAB_BY_SLUG: Record<string, string> = {
  icu: "ICU",
  ot: "OT",
  physiotherapy: "PHYSIOTHERAPY",
};
