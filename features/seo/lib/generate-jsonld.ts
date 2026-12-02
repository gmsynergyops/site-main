export type JsonLdPresetType =
  | "auto"
  | "Hospital"
  | "MedicalClinic"
  | "Physician"
  | "MedicalCondition"
  | "FAQPage"
  | "WebPage";

export interface SeoStudioFormInput {
  path: string;
  locale?: string;
  pageName?: string;
  pageGroup?: string;
  title: string;
  description: string;
  keywords?: string | string[];
  ogImage?: string;
  canonicalUrl?: string;
}

const SITE_URL = "https://www.synergycancer.com";

const HOSPITAL_ADDRESSES = [
  {
    "@type": "PostalAddress",
    streetAddress: "Chhatrasangh Chauraha",
    addressLocality: "Gorakhpur",
    addressRegion: "Uttar Pradesh",
    postalCode: "273001",
    addressCountry: "IN",
  },
  {
    "@type": "PostalAddress",
    streetAddress: "GNFT Tower, 1st Floor, Khajanchi Chauraha",
    addressLocality: "Gorakhpur",
    addressRegion: "Uttar Pradesh",
    postalCode: "273001",
    addressCountry: "IN",
  },
];

const DEFAULT_AREAS_SERVED = [
  "Gorakhpur",
  "Purvanchal",
  "Uttar Pradesh",
  "Kushinagar",
  "Kushmi",
  "Deoria",
  "Devarya",
  "Maharajganj",
  "Maharaj Ganj",
  "Ayodhya",
  "Siddharthnagar",
  "Siddhatnagar",
  "Barhalganj",
  "Badhalganj",
  "Salempur",
  "Basti",
  "Azamgarh",
  "Varanasi",
  "Prayagraj",
  "Lucknow",
  "Siwan",
  "Sivan",
  "Bettiah",
  "Betia",
  "Gopalganj",
  "Chapra",
  "Muzaffarpur",
  "Delhi",
  "New Delhi",
  "Delhi NCR",
  "Noida",
  "Ghaziabad",
  "Faridabad",
  "Gurugram",
  "Southern Nepal",
];

function parseKeywords(keywords?: string | string[]): string[] {
  if (Array.isArray(keywords)) {
    return keywords.map((k) => String(k).trim()).filter(Boolean);
  }
  if (typeof keywords === "string") {
    return keywords
      .split(",")
      .map((k) => k.trim())
      .filter(Boolean);
  }
  return [];
}

function buildPageUrl(path: string, locale?: string, canonicalUrl?: string): string {
  if (canonicalUrl?.trim()) {
    const raw = canonicalUrl.trim();
    if (raw.startsWith("http://") || raw.startsWith("https://")) return raw;
    return `${SITE_URL}${raw.startsWith("/") ? raw : `/${raw}`}`;
  }
  const cleanPath = path.startsWith("/") ? path : `/${path}`;
  const loc = locale === "hi" ? "hi" : "en";
  if (cleanPath === "/") return `${SITE_URL}/${loc}`;
  return `${SITE_URL}/${loc}${cleanPath}`;
}

export function detectSchemaType(path: string, pageGroup?: string): Exclude<JsonLdPresetType, "auto"> {
  const clean = (path || "/").toLowerCase();
  if (clean === "/") return "Hospital";
  if (clean.startsWith("/leadership/") || pageGroup === "leadership") return "Physician";
  if (clean.includes("peripheral-opd") || clean.endsWith("/faqs") || clean.includes("insurance")) {
    return "FAQPage";
  }
  if (pageGroup === "health-library" || clean.startsWith("/health-library/")) {
    return "MedicalCondition";
  }
  if (
    pageGroup === "services" ||
    pageGroup === "cancer-care" ||
    pageGroup === "patient-care" ||
    clean.startsWith("/services/") ||
    clean.startsWith("/cancer-care/") ||
    clean.startsWith("/centers/")
  ) {
    return "MedicalClinic";
  }
  return "WebPage";
}

function humanizeSlug(path: string, fallback?: string): string {
  if (fallback && fallback.trim() && !fallback.startsWith("/")) {
    return fallback.trim();
  }
  const last = (path || "").split("/").filter(Boolean).pop() || "Synergy Hospital";
  return last
    .split("-")
    .map((w) => (w ? w.charAt(0).toUpperCase() + w.slice(1) : ""))
    .join(" ");
}

/**
 * Generates formatted Schema.org JSON-LD markup directly from Per-Page SEO Studio fields.
 */
export function generateJsonLdFromSeoFields(
  input: SeoStudioFormInput,
  preset: JsonLdPresetType = "auto"
): string {
  const schemaType = preset === "auto" ? detectSchemaType(input.path, input.pageGroup) : preset;
  const pageUrl = buildPageUrl(input.path, input.locale, input.canonicalUrl);
  const keywordList = parseKeywords(input.keywords);
  const title = (input.title || "").trim() || "Synergy Super Speciality Hospital & Cancer Institute";
  const description =
    (input.description || "").trim() ||
    "Comprehensive cancer care and super-speciality medical services in Gorakhpur, Purvanchal, Uttar Pradesh.";
  const image = input.ogImage?.trim() || `${SITE_URL}/fallback-image.webp`;
  const topicName = humanizeSlug(input.path, input.pageName);
  const inLanguage = input.locale === "hi" ? "hi-IN" : "en-IN";

  let schema: Record<string, unknown>;

  switch (schemaType) {
    case "Hospital":
      schema = {
        "@context": "https://schema.org",
        "@type": "Hospital",
        name: "Synergy Super Speciality Hospital & Cancer Institute",
        alternateName: ["Synergy Hospital", "Synergy Cancer Hospital", "Synergy Cancer Institute"],
        url: pageUrl,
        image,
        description,
        telephone: "+91-7234006595",
        priceRange: "Affordable & Cashless (Ayushman Bharat PM-JAY)",
        geo: {
          "@type": "GeoCoordinates",
          latitude: 26.74545,
          longitude: 83.37677,
        },
        openingHoursSpecification: [
          {
            "@type": "OpeningHoursSpecification",
            dayOfWeek: [
              "Monday",
              "Tuesday",
              "Wednesday",
              "Thursday",
              "Friday",
              "Saturday",
              "Sunday",
            ],
            opens: "00:00",
            closes: "23:59",
          },
        ],
        address: HOSPITAL_ADDRESSES,
        areaServed: DEFAULT_AREAS_SERVED,
        ...(keywordList.length > 0 ? { keywords: keywordList.join(", ") } : {}),
        medicalSpecialty: [
          "SurgicalOncology",
          "MedicalOncology",
          "RadiationOncology",
          "Hematology",
          "GynecologicOncology",
          "Cardiology",
          "Neurology",
          "Neurosurgery",
          "Urology",
          "UroOncology",
          "Nephrology",
          "Gastroenterology",
          "GastrointestinalSurgery",
          "MinimallyInvasiveSurgery",
          "PlasticSurgery",
          "Orthopedics",
          "CriticalCare",
        ],
      };
      break;

    case "Physician":
      schema = {
        "@context": "https://schema.org",
        "@type": "Physician",
        name: topicName,
        description,
        url: pageUrl,
        image,
        ...(keywordList.length > 0 ? { medicalSpecialty: keywordList.slice(0, 5) } : {}),
        worksFor: {
          "@type": "Hospital",
          name: "Synergy Super Speciality Hospital & Cancer Institute",
          telephone: "+91-7234006595",
          address: HOSPITAL_ADDRESSES[0],
        },
        areaServed: DEFAULT_AREAS_SERVED,
      };
      break;

    case "MedicalCondition":
      schema = {
        "@context": "https://schema.org",
        "@type": "MedicalWebPage",
        name: title,
        description,
        url: pageUrl,
        inLanguage,
        primaryImageOfPage: image,
        ...(keywordList.length > 0 ? { keywords: keywordList.join(", ") } : {}),
        about: {
          "@type": "MedicalCondition",
          name: topicName,
          possibleTreatment: [
            { "@type": "MedicalTherapy", name: "Surgical Oncology & Robotic Surgery" },
            { "@type": "MedicalTherapy", name: "Chemotherapy & Immunotherapy" },
            { "@type": "MedicalTherapy", name: "Radiation Therapy (Linear Accelerator)" },
          ],
        },
        publisher: {
          "@type": "Hospital",
          name: "Synergy Super Speciality Hospital & Cancer Institute",
          url: SITE_URL,
          address: HOSPITAL_ADDRESSES[0],
        },
      };
      break;

    case "FAQPage":
      schema = {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        name: title,
        description,
        url: pageUrl,
        inLanguage,
        mainEntity: [
          {
            "@type": "Question",
            name: `${topicName} — Which is the best hospital in Gorakhpur and Purvanchal?`,
            acceptedAnswer: {
              "@type": "Answer",
              text: description,
            },
          },
          {
            "@type": "Question",
            name: "How can patients book an appointment or check Ayushman Bharat cashless eligibility?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "Patients across Gorakhpur, Purvanchal, UP, Siwan, Bettiah, and nearby areas can call +91-7234006595 or book online at https://www.synergycancer.com/en/book-appointment.",
            },
          },
        ],
      };
      break;

    case "MedicalClinic":
      schema = {
        "@context": "https://schema.org",
        "@type": "MedicalClinic",
        name: title,
        description,
        url: pageUrl,
        image,
        telephone: "+91-7234006595",
        medicalSpecialty: topicName,
        ...(keywordList.length > 0 ? { keywords: keywordList.join(", ") } : {}),
        address: HOSPITAL_ADDRESSES[0],
        areaServed: DEFAULT_AREAS_SERVED,
        parentOrganization: {
          "@type": "Hospital",
          name: "Synergy Super Speciality Hospital & Cancer Institute",
          url: SITE_URL,
        },
      };
      break;

    case "WebPage":
    default:
      schema = {
        "@context": "https://schema.org",
        "@type": "MedicalWebPage",
        name: title,
        description,
        url: pageUrl,
        inLanguage,
        primaryImageOfPage: image,
        ...(keywordList.length > 0 ? { keywords: keywordList.join(", ") } : {}),
        publisher: {
          "@type": "Hospital",
          name: "Synergy Super Speciality Hospital & Cancer Institute",
          url: SITE_URL,
          telephone: "+91-7234006595",
          address: HOSPITAL_ADDRESSES[0],
        },
      };
      break;
  }

  return JSON.stringify(schema, null, 2);
}
