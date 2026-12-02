import type { MetadataRoute } from "next";
import { routing } from "@/i18n/routing";
import leadershipProfilesJson from "@features/leadership/data/cms-json/leadership-profiles.json";
import { pressReleasesDataEn } from "@features/media-center/data/cms-json/useMediaCenterData";

const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  process.env.NEXT_PUBLIC_APP_URL ||
  "https://www.synergycancer.com"
).replace(/\/$/, "");

const STATIC_PATHS = [
  "",
  "/book-appointment",
  "/careers",
  "/contact",
  "/media-center",
  "/peripheral-opd",
  "/the-synergy-story",
  "/privacy-policy",
  "/terms-and-conditions",
  "/search",
];

const SECTION_SLUGS: Record<string, string[]> = {
  services: [
    "all",
    "specialized-services",
    "support-services",
    "diagnostic-services",
    "medical-oncology",
    "medical-oncology-and-hemato-oncology",
    "surgical-oncology",
    "radiation-oncology",
    "gynecology",
    "neurology",
    "neurosurgery",
    "gastroenterology",
    "cardiology",
    "nephrology",
    "urology",
    "orthopedics",
    "anesthesia",
    "general-surgery",
    "pediatrics",
    "head-and-neck",
    "emergency-and-critical-care",
    "pain-and-palliative-care",
    "pharmacy",
    "blood-bank",
    "dietary",
    "security",
    "ambulance",
    "physiotherapy",
    "diagnostic-imaging",
    "dialysis",
    "radiology",
    "pathology",
    "microbiology",
    "biochemistry",
    "admission-and-discharge",
    "medical-records",
  ],
  "health-library": [
    "faqs",
    "types-of-cancer",
    "prevention",
    "diagnosis",
    "treatments",
    "nutrition",
    "adrenal-cancer",
    "anal-cancer",
    "bile-duct-cancer",
    "bladder-cancer",
    "blood-cancer",
    "bone-cancer",
    "brain-cancer",
    "breast-cancer",
    "breast-cancer-in-men",
    "cervical-cancer",
    "colon-rectal-cancer",
    "endometrial-cancer",
    "esophageal-cancer",
    "eye-cancer",
    "gallbladder-cancer",
    "gastric-cancer",
    "head-and-neck-cancer",
    "kidney-cancer",
    "laryngeal-cancer",
    "liver-cancer",
    "lung-cancer",
    "multiple-myeloma",
    "neuroendocrine-tumors",
    "non-hodgkin-lymphoma",
    "oral-cancer",
    "ovarian-cancer",
    "pancreatic-cancer",
    "penile-cancer",
    "pituitary-tumors",
    "prostate-cancer",
    "salivary-gland-cancer",
    "skin-cancer",
    "stomach-cancer",
    "uterine-cancer",
  ],
  "patient-care": [
    "second-opinion",
    "emergency",
    "in-patient",
    "out-patient",
    "health-checks",
    "insurance",
  ],
  doctors: ["all"],
  survivors: [
    "cancer-survivor-mean",
    "support-for-families",
    "testimonials",
    "victory-stories",
    "counseling",
    "rehab",
    "awareness-campaigns",
    "volunteer",
  ],
  "cancer-care": [
    "preventive-oncology",
    "surgical-oncology",
    "medical-oncology",
    "medical-oncology-and-hemato-oncology",
    "radiation-oncology",
    "multidisciplinary-tumour-board",
    "advanced-technology",
    "patient-centric-care",
  ],
  institute: ["overview", "vision"],
  centers: ["network", "outstation-support", "find-center"],
};

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const entries: MetadataRoute.Sitemap = [];

  const addLocalizedRoute = (
    routePath: string,
    priority: number,
    changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"]
  ) => {
    const clean = routePath === "" || routePath === "/" ? "" : routePath;
    for (const locale of routing.locales) {
      entries.push({
        url: `${SITE_URL}/${locale}${clean}`,
        lastModified: now,
        changeFrequency,
        priority,
        alternates: {
          languages: {
            en: `${SITE_URL}/en${clean}`,
            hi: `${SITE_URL}/hi${clean}`,
          },
        },
      });
    }
  };

  for (const staticPath of STATIC_PATHS) {
    addLocalizedRoute(staticPath, staticPath === "" ? 1.0 : 0.9, "weekly");
  }

  for (const [section, slugs] of Object.entries(SECTION_SLUGS)) {
    const priority =
      section === "services" || section === "doctors" || section === "centers" ? 0.9 : 0.8;
    for (const slug of slugs) {
      addLocalizedRoute(`/${section}/${slug}`, priority, "weekly");
    }
  }

  for (const entry of Object.values(
    leadershipProfilesJson as Record<string, { en?: { slug?: string } }>
  )) {
    const slug = entry?.en?.slug;
    if (slug) {
      addLocalizedRoute(`/leadership/${slug}`, 0.85, "monthly");
    }
  }

  for (const pr of pressReleasesDataEn) {
    if (pr?.id) {
      addLocalizedRoute(`/press-releases/${pr.id}`, 0.7, "monthly");
    }
  }

  return entries;
}
