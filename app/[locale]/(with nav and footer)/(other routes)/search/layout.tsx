import { Metadata } from 'next'
import React from 'react'
import searchSeo from '@features/website/data/seo/search.json'

export async function generateMetadata(props: {
  params: Promise<{ locale?: string }>;
}): Promise<Metadata> {
  const { locale = "en" } = await props.params;
  const currentLocale = (locale === "hi" ? "hi" : "en") as keyof typeof searchSeo;
  const data = searchSeo[currentLocale] || searchSeo.en;

  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://synergy-website-alpha.vercel.app").replace(/\/$/, "");
  const canonicalPath = data.alternates?.canonical || (locale === "hi" ? "/hi/search" : "/search");
  const canonicalUrl = `${siteUrl}${canonicalPath.startsWith("/") ? canonicalPath : `/${canonicalPath}`}`;

  return {
    ...data,
    alternates: {
      ...data.alternates,
      canonical: canonicalUrl,
      languages: {
        en: `${siteUrl}/search`,
        hi: `${siteUrl}/hi/search`,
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

export default function SearchLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
