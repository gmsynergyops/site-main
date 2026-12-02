import { PeripheralOPD } from '@features/departments/components/PeripheralOPDs'
import React from 'react'
import { Metadata } from 'next'
import peripheralSeo from '@features/departments/data/seo/peripheral-opd.json'
import { getCmsPageData } from '@features/cms/lib/cms-db'
import { CmsDataProvider } from '@features/cms/components/CmsDataProvider'
import { mergeSeoWithDb } from '@features/seo/lib/get-seo'
import { SeoJsonLd } from '@features/seo/components/SeoJsonLd'

export async function generateMetadata(props: {
  params: Promise<{ locale?: string }>;
}): Promise<Metadata> {
  const { locale = "en" } = await props.params;
  const currentLocale = (locale === "hi" ? "hi" : "en") as keyof typeof peripheralSeo;
  const data = peripheralSeo[currentLocale] || peripheralSeo.en;

  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://synergy-website-alpha.vercel.app").replace(/\/$/, "");
  const canonicalPath = data.alternates?.canonical || (locale === "hi" ? "/hi/peripheral-opd" : "/peripheral-opd");
  const canonicalUrl = `${siteUrl}${canonicalPath.startsWith("/") ? canonicalPath : `/${canonicalPath}`}`;

  const baseMeta = {
    ...data,
    alternates: {
      ...data.alternates,
      canonical: canonicalUrl,
      languages: {
        en: `${siteUrl}/peripheral-opd`,
        hi: `${siteUrl}/hi/peripheral-opd`,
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

  return mergeSeoWithDb("/peripheral-opd", locale, baseMeta);
}

const PeripheralOPD_Page = async (props: {
  params: Promise<{ locale?: string }>;
}) => {
  const { locale = "en" } = (await props.params) || {};
  const centersData = await getCmsPageData("centers", locale);

  return (
    <CmsDataProvider initialData={{ centers: centersData }}>
      <SeoJsonLd path="/peripheral-opd" locale={locale} />
      <div>
        <PeripheralOPD />
      </div>
    </CmsDataProvider>
  );
};

export default PeripheralOPD_Page
