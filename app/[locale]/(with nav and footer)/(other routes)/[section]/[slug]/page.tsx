/* eslint-disable react-hooks/static-components */
// app/[section]/[slug]/page.tsx
import {
    CancerSurvivorsMap,
    DoctorsMap,
    HealthLibraryMap,
    PatientCareMap,
    ServicesMap,
    CancerCareMap,
    InstituteMap,
    CentersMap 
} from "@features/website/data/DYNAMIC_MAPS";
import { Metadata } from "next";
import dynamic from "next/dynamic";
import { notFound } from "next/navigation";
import { JSX } from "react";
import { getCmsPageData } from "@features/cms/lib/cms-db";
import { CmsDataProvider } from "@features/cms/components/CmsDataProvider";
import { applyDepartmentOverrides } from "@features/departments/lib/department-page-data";
import { getLeadershipProfileData } from "@features/leadership/data/cms-json/useLeadershipProfileData";
import leadershipProfilesJson from "@features/leadership/data/cms-json/leadership-profiles.json";
import { connectDB } from "@shared/lib/mongodb";
import { Leader } from "@features/leadership/models/Leader";
import { mergeSeoWithDb } from "@features/seo/lib/get-seo";
import { SeoJsonLd } from "@features/seo/components/SeoJsonLd";

const SECTION_MAP: Record<string, Record<string, JSX.Element>> = {
  services: ServicesMap,
  "patient-care": PatientCareMap,
  "health-library": HealthLibraryMap,
  survivors: CancerSurvivorsMap,
  doctors: DoctorsMap,
  "cancer-care": CancerCareMap,
  institute: InstituteMap,
  centers: CentersMap,
};

async function isValidLeadershipSlug(slug: string): Promise<boolean> {
  if (getLeadershipProfileData(slug)) return true;
  try {
    await connectDB();
    const escaped = slug.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/-/g, "[\\s-]+");
    const match = await Leader.exists({
      isActive: { $ne: false },
      isDraft: { $ne: true },
      slug: { $regex: new RegExp(`^${escaped}$`, "i") },
    });
    return Boolean(match);
  } catch {
    return false;
  }
}

export function generateStaticParams(): Array<{ section: string; slug: string }> {
  const params: Array<{ section: string; slug: string }> = [];

  for (const [section, slugMap] of Object.entries(SECTION_MAP)) {
    for (const slug of Object.keys(slugMap)) {
      params.push({ section, slug });
    }
  }

  for (const entry of Object.values(leadershipProfilesJson as Record<string, { en?: { slug?: string } }>)) {
    const slug = entry?.en?.slug;
    if (slug) {
      params.push({ section: "leadership", slug });
    }
  }

  return params;
}

export async function generateMetadata(props: {
  params: Promise<{ locale?: string; section: string; slug: string }>;
}): Promise<Metadata> {
  const { locale = "en", section, slug } = await props.params;

  let seoFile: any = null;
  if (section === "leadership") {
    try {
      const seoModule = await import(`@features/leadership/data/seo/leadership/${slug}.json`);
      seoFile = seoModule.default || seoModule;
    } catch {
      // Continue to fallback
    }
  } else if (section === "doctors" && slug === "all") {
    try {
      const seoModule = await import(`@features/doctors/data/seo/doctors/all.json`);
      seoFile = seoModule.default || seoModule;
    } catch {
      // Continue to fallback
    }
  } else if (section === "centers") {
    try {
      const seoModule = await import(`@features/departments/data/seo/centers/${slug}.json`);
      seoFile = seoModule.default || seoModule;
    } catch {
      // Continue to fallback
    }
  } else if (section === "health-library") {
    try {
      const seoModule = await import(`@features/health-library/data/seo/health-library/${slug}.json`);
      seoFile = seoModule.default || seoModule;
    } catch {
      // Continue to fallback
    }
  } else if (section === "services") {
    try {
      const aliasMap: Record<string, string> = {
        "medical-oncology": "medical-oncology-and-hemato-oncology",
        "hemato-oncology": "medical-oncology-and-hemato-oncology",
        "palliative-care": "pain-and-palliative-care",
      };
      const resolvedSlug = aliasMap[slug] || slug;
      const seoModule = await import(`@features/services/data/seo/services/${resolvedSlug}.json`);
      seoFile = seoModule.default || seoModule;
    } catch {
      // Continue to fallback
    }
  } else if (section === "patient-care") {
    try {
      const seoModule = await import(`@features/patient-care/data/seo/patient-care/${slug}.json`);
      seoFile = seoModule.default || seoModule;
    } catch {
      // Continue to fallback
    }
  } else if (section === "cancer-care") {
    try {
      const aliasMap: Record<string, string> = {
        "medical-oncology": "medical-oncology-and-hemato-oncology",
      };
      const resolvedSlug = aliasMap[slug] || slug;
      const seoModule = await import(`@features/cancer-care/data/seo/cancer-care/${resolvedSlug}.json`);
      seoFile = seoModule.default || seoModule;
    } catch {
      // Continue to fallback
    }
  } else if (section === "institute") {
    try {
      const seoModule = await import(`@features/institute/data/seo/institute/${slug}.json`);
      seoFile = seoModule.default || seoModule;
    } catch {
      // Continue to fallback
    }
  } else if (section === "survivors") {
    try {
      const seoModule = await import(`@features/cancer-survivors/data/seo/survivors/${slug}.json`);
      seoFile = seoModule.default || seoModule;
    } catch {
      // Continue to fallback
    }
  }

  if (seoFile) {
    const currentLocale = (locale === "hi" ? "hi" : "en") as keyof typeof seoFile;
    const data = seoFile[currentLocale] || seoFile.en;
    if (data) {
      const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://synergy-website-alpha.vercel.app").replace(/\/$/, "");
      const canonicalPath = data.alternates?.canonical || (locale === "hi" ? `/hi/${section}/${slug}` : `/${section}/${slug}`);
      const canonicalUrl = `${siteUrl}${canonicalPath.startsWith("/") ? canonicalPath : `/${canonicalPath}`}`;

      const baseMeta = {
        ...data,
        alternates: {
          ...data.alternates,
          canonical: canonicalUrl,
          languages: {
            en: `${siteUrl}/${section}/${slug}`,
            hi: `${siteUrl}/hi/${section}/${slug}`,
          },
        },
        openGraph: {
          ...data.openGraph,
          url: canonicalUrl,
          images: data.openGraph?.images?.map((img: any) => ({
            ...img,
            url: img.url.startsWith("http") ? img.url : `${siteUrl}${img.url}`,
          })),
        },
      } as unknown as Metadata;

      return mergeSeoWithDb(`/${section}/${slug}`, locale, baseMeta);
    }
  }

  const exists =
    section === "leadership"
      ? await isValidLeadershipSlug(slug)
      : Boolean(SECTION_MAP[section]?.[slug]);

  if (!exists) {
    return {
      title: "Page Not Found",
      description: "This page does not exist.",
    };
  }

  const formattedTitle = slug
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");

  return mergeSeoWithDb(`/${section}/${slug}`, locale, {
    title: `${formattedTitle} | Synergy Super Speciality Hospital`,
    description: `Learn more about ${formattedTitle} from Synergy Super Speciality Hospital and Cancer Institute.`,
    keywords: [formattedTitle, section, "Synergy Hospital"],
    robots: {
      index: true,
      follow: true,
    },
    icons: {
      icon: "/favicon.ico",
    },
  });
}


function getPageSlugForDynamicRoute(section: string, slug: string): string | null {
  if (section === "cancer-care") return "cancer-care";
  if (section === "institute") return "institute";
  if (section === "centers") return "centers";
  if (section === "survivors") return "cancer-survivors";
  if (section === "health-library") {
    if (slug === "faqs") return "health-faqs";
    // Patient-education sub-pages
    if (
      slug === "types-of-cancer" ||
      slug === "prevention" ||
      slug === "diagnosis" ||
      slug === "treatments" ||
      slug === "nutrition"
    ) {
      return slug === "types-of-cancer" ? "cancer-types" : "patient-education";
    }
    // Any other HealthLibraryMap key (adrenal-cancer, bladder-cancer, …)
    // is a cancer-type detail page rendered by DynamicCancerTypesPage,
    // which reads its data through the "cancer-types" CMS context key.
    return "cancer-types";
  }
  if (section === "patient-care") {
    if (slug === "insurance") return "tpa-insurance";
    return "patient-care";
  }
  if (section === "services") {
    if (slug === "administrative-services") return "administrative-services";
    if (slug === "support-services") return "support-services";
    return "specialized-services";
  }
  return null;
}

export default async function DynamicPage(props: {
  params: Promise<{ locale?: string; section: string; slug: string }>;
}) {
  const { locale = "en", section, slug } = await props.params;
  
  if (section === "leadership") {
    const validLeader = await isValidLeadershipSlug(slug);
    if (!validLeader) return notFound();
    const UniversalLeadership = dynamic(() => import("@features/leadership/components/UniversalLeadershipPage"));
    return (
      <>
        <SeoJsonLd path={`/${section}/${slug}`} locale={locale} />
        <UniversalLeadership slug={slug} />
      </>
    );
  }

  const Component = SECTION_MAP[section]?.[slug];

  if (!Component) return notFound();

  const cmsSlug = getPageSlugForDynamicRoute(section, slug);
  let pageData: any = null;
  if (cmsSlug) {
    pageData = await getCmsPageData(cmsSlug, locale);
    // Direct DB render: Department-module content overrides the base JSON.
    pageData = await applyDepartmentOverrides(pageData, section, slug, locale);
  }

  return (
    <CmsDataProvider initialData={cmsSlug && pageData ? { [cmsSlug]: pageData } : {}}>
      <SeoJsonLd path={`/${section}/${slug}`} locale={locale} />
      {Component}
    </CmsDataProvider>
  );
}