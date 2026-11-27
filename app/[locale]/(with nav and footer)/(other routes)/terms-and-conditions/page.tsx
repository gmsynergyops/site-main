import React from "react";
import { Metadata } from "next";
import termsAndConditionsSeo from "@features/website/data/seo/terms-and-conditions.json";
import { getSiteConfig } from "@features/site-config/data/cms-json/useSiteConfigData";
import { getCmsPageData } from "@features/cms/lib/cms-db";

export async function generateMetadata(props: {
  params: Promise<{ locale?: string }>;
}): Promise<Metadata> {
  const { locale = "en" } = await props.params;
  const currentLocale = (locale === "hi" ? "hi" : "en") as keyof typeof termsAndConditionsSeo;
  const data = termsAndConditionsSeo[currentLocale] || termsAndConditionsSeo.en;

  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://synergy-website-alpha.vercel.app").replace(/\/$/, "");
  const canonicalPath = data.alternates?.canonical || (locale === "hi" ? "/hi/terms-and-conditions" : "/terms-and-conditions");
  const canonicalUrl = `${siteUrl}${canonicalPath.startsWith("/") ? canonicalPath : `/${canonicalPath}`}`;

  return {
    ...data,
    alternates: {
      ...data.alternates,
      canonical: canonicalUrl,
      languages: {
        en: `${siteUrl}/terms-and-conditions`,
        hi: `${siteUrl}/hi/terms-and-conditions`,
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
}

export default async function TermsAndConditionsPage(props: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await props.params;
  const fallbackConfig = getSiteConfig(locale);
  const dbConfig = await getCmsPageData("contact", locale);
  const terms: typeof fallbackConfig.termsAndConditions =
    dbConfig?.termsAndConditions || fallbackConfig.termsAndConditions;
  const contact: typeof fallbackConfig.contact =
    dbConfig?.contact || fallbackConfig.contact;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16 text-gray-800 font-sans">
      <h1 className="text-3xl sm:text-4xl md:text-5xl font-display font-bold text-synergy-blue mb-3">
        {terms.title}
      </h1>
      <p className="text-sm text-gray-500 mb-8 border-b border-gray-200 pb-4">
        <strong className="text-gray-700">{terms.publishedOn}</strong>{" "}
        {terms.publishedDate}
      </p>

      <section className="space-y-4 text-base leading-relaxed text-gray-700 mb-10">
        <p>{terms.introP1}</p>
        <p>{terms.introP2}</p>
      </section>

      <div className="space-y-10">
        {terms.sections.map((section) => (
          <section key={section.id} className="scroll-mt-20" id={section.id}>
            <h2 className="text-xl sm:text-2xl font-display font-semibold text-gray-900 mb-3 border-l-4 border-synergy-blue pl-3">
              {section.title}
            </h2>
            <div className="space-y-3">
              {section.paragraphs.map((p, idx) => (
                <p key={idx} className="text-gray-700 leading-relaxed">
                  {p}
                </p>
              ))}
            </div>
          </section>
        ))}
      </div>

      {/* Hospital Details Box */}
      <div className="mt-14 rounded-2xl bg-blue-50/60 border border-blue-100 p-6 md:p-8">
        <h3 className="text-lg font-semibold text-synergy-blue mb-2 font-display">
          {contact.hospitalName}
        </h3>
        <p className="text-sm text-gray-600 mb-4">
          {contact.locations[0]?.address}
        </p>
        <div className="flex flex-wrap gap-4 text-sm font-medium">
          <a
            href={`tel:${contact.phoneNumbers.primary}`}
            className="text-synergy-blue hover:underline"
          >
            📞 {contact.phoneNumbers.primaryFormatted}
          </a>
          <a
            href={`mailto:${contact.email}`}
            className="text-synergy-blue hover:underline"
          >
            ✉️ {contact.email}
          </a>
          <a
            href={`tel:${contact.phoneNumbers.emergency}`}
            className="text-red-600 hover:underline font-semibold"
          >
            🚨 Emergency: {contact.phoneNumbers.emergencyFormatted}
          </a>
        </div>
      </div>
    </div>
  );
}
