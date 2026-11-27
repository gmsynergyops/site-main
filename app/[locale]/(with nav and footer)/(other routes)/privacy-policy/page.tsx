import React from 'react';
import { Metadata } from 'next';
import privacyPolicySeo from '@features/website/data/seo/privacy-policy.json';
import { getSiteConfig } from '@features/site-config/data/cms-json/useSiteConfigData';
import { getCmsPageData } from '@features/cms/lib/cms-db';

export async function generateMetadata(props: {
  params: Promise<{ locale?: string }>;
}): Promise<Metadata> {
  const { locale = "en" } = await props.params;
  const currentLocale = (locale === "hi" ? "hi" : "en") as keyof typeof privacyPolicySeo;
  const data = privacyPolicySeo[currentLocale] || privacyPolicySeo.en;

  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://synergy-website-alpha.vercel.app").replace(/\/$/, "");
  const canonicalPath = data.alternates?.canonical || (locale === "hi" ? "/hi/privacy-policy" : "/privacy-policy");
  const canonicalUrl = `${siteUrl}${canonicalPath.startsWith("/") ? canonicalPath : `/${canonicalPath}`}`;

  return {
    ...data,
    alternates: {
      ...data.alternates,
      canonical: canonicalUrl,
      languages: {
        en: `${siteUrl}/privacy-policy`,
        hi: `${siteUrl}/hi/privacy-policy`,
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

export default async function PrivacyPolicy(props: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await props.params;
  const fallbackConfig = getSiteConfig(locale);
  const dbConfig = await getCmsPageData("contact", locale);
  const policy: typeof fallbackConfig.privacyPolicy =
    dbConfig?.privacyPolicy || fallbackConfig.privacyPolicy;
  const contact: typeof fallbackConfig.contact =
    dbConfig?.contact || fallbackConfig.contact;

  const renderTextWithEmail = (text: string) => {
    if (!text.includes('{email}') && !text.includes('<emailLink>')) {
      return text;
    }
    const clean = text.replace(/<emailLink>\{email\}<\/emailLink>/g, contact.email);
    const parts = clean.split(contact.email);
    return (
      <>
        {parts.map((part, idx) => (
          <React.Fragment key={idx}>
            {part}
            {idx < parts.length - 1 && (
              <a
                href={`mailto:${contact.email}`}
                className="text-synergy-blue hover:underline font-medium"
              >
                {contact.email}
              </a>
            )}
          </React.Fragment>
        ))}
      </>
    );
  };

  const introP1Resolved = policy.introP1.replace('{hospitalName}', contact.hospitalName);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16 text-gray-800 font-sans">
      <h1 className="text-3xl sm:text-4xl md:text-5xl font-display font-bold text-synergy-blue mb-3">
        {policy.title}
      </h1>
      <p className="text-sm text-gray-500 mb-8 border-b border-gray-200 pb-4">
        <strong className="text-gray-700">{policy.publishedOn}</strong> {policy.publishedDate}
      </p>

      <section className="space-y-4 text-base leading-relaxed text-gray-700 mb-10">
        <p>{introP1Resolved}</p>
        <p>{policy.introP2}</p>
      </section>

      <div className="space-y-8">
        <section>
          <h2 className="text-xl sm:text-2xl font-display font-semibold text-gray-900 mb-3">
            {policy.sections.access.title}
          </h2>
          <p className="text-gray-700 leading-relaxed">
            {renderTextWithEmail(policy.sections.access.p1)}
          </p>
        </section>

        <section>
          <h2 className="text-xl sm:text-2xl font-display font-semibold text-gray-900 mb-3">
            {policy.sections.consent.title}
          </h2>
          <p className="text-gray-700 leading-relaxed">
            {policy.sections.consent.p1}
          </p>
        </section>

        <section>
          <h2 className="text-xl sm:text-2xl font-display font-semibold text-gray-900 mb-3">
            {policy.sections.control.title}
          </h2>
          <p className="text-gray-700 leading-relaxed">
            {renderTextWithEmail(policy.sections.control.p1)}
          </p>
        </section>

        <section>
          <h2 className="text-xl sm:text-2xl font-display font-semibold text-gray-900 mb-3">
            {policy.sections.changes.title}
          </h2>
          <p className="text-gray-700 leading-relaxed">
            {policy.sections.changes.p1}
          </p>
        </section>

        <section>
          <h2 className="text-xl sm:text-2xl font-display font-semibold text-gray-900 mb-3">
            {policy.sections.collected.title}
          </h2>
          <ul className="list-disc list-inside space-y-2 text-gray-700 pl-2">
            {policy.sections.collected.items.map((item, idx) => (
              <li key={idx} className="leading-relaxed">{item}</li>
            ))}
          </ul>
        </section>

        <section>
          <h2 className="text-xl sm:text-2xl font-display font-semibold text-gray-900 mb-3">
            {policy.sections.howWeCollect.title}
          </h2>
          <ul className="list-disc list-inside space-y-2 text-gray-700 pl-2">
            {policy.sections.howWeCollect.items.map((item, idx) => (
              <li key={idx} className="leading-relaxed">{item}</li>
            ))}
          </ul>
        </section>

        <section>
          <h2 className="text-xl sm:text-2xl font-display font-semibold text-gray-900 mb-3">
            {policy.sections.use.title}
          </h2>
          <p className="text-gray-700 leading-relaxed">
            {policy.sections.use.p1}
          </p>
        </section>

        <section>
          <h2 className="text-xl sm:text-2xl font-display font-semibold text-gray-900 mb-3">
            {policy.sections.sharing.title}
          </h2>
          <p className="text-gray-700 leading-relaxed">
            {policy.sections.sharing.p1}
          </p>
        </section>

        <section>
          <h2 className="text-xl sm:text-2xl font-display font-semibold text-gray-900 mb-3">
            {policy.sections.cookies.title}
          </h2>
          <p className="text-gray-700 leading-relaxed">
            {policy.sections.cookies.p1}
          </p>
        </section>

        <section>
          <h2 className="text-xl sm:text-2xl font-display font-semibold text-gray-900 mb-3">
            {policy.sections.security.title}
          </h2>
          <p className="text-gray-700 leading-relaxed">
            {policy.sections.security.p1}
          </p>
        </section>

        <section>
          <h2 className="text-xl sm:text-2xl font-display font-semibold text-gray-900 mb-3">
            {policy.sections.thirdParty.title}
          </h2>
          <p className="text-gray-700 leading-relaxed">
            {policy.sections.thirdParty.p1}
          </p>
        </section>

        <section>
          <h2 className="text-xl sm:text-2xl font-display font-semibold text-gray-900 mb-3">
            {policy.sections.rectification.title}
          </h2>
          <p className="text-gray-700 leading-relaxed">
            {renderTextWithEmail(policy.sections.rectification.p1)}
          </p>
        </section>

        <section>
          <h2 className="text-xl sm:text-2xl font-display font-semibold text-gray-900 mb-3">
            {policy.sections.compliance.title}
          </h2>
          <p className="text-gray-700 leading-relaxed">
            {policy.sections.compliance.p1}
          </p>
        </section>

        <section>
          <h2 className="text-xl sm:text-2xl font-display font-semibold text-gray-900 mb-3">
            {policy.sections.storage.title}
          </h2>
          <p className="text-gray-700 leading-relaxed">
            {policy.sections.storage.p1}
          </p>
        </section>

        <section>
          <h2 className="text-xl sm:text-2xl font-display font-semibold text-gray-900 mb-3">
            {policy.sections.grievance.title}
          </h2>
          <p className="text-gray-700 leading-relaxed">
            {renderTextWithEmail(policy.sections.grievance.p1)}
          </p>
        </section>
      </div>
    </div>
  );
}
