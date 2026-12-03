import { Metadata } from 'next'
import React from 'react'
import searchSeo from '@features/website/data/seo/search.json'
import { buildLocalizedSeoMetadata } from '@features/seo/lib/get-seo'

export async function generateMetadata(props: {
  params: Promise<{ locale?: string }>;
}): Promise<Metadata> {
  const { locale = "en" } = await props.params;
  const currentLocale = (locale === "hi" ? "hi" : "en") as keyof typeof searchSeo;
  const data = searchSeo[currentLocale] || searchSeo.en;

  return buildLocalizedSeoMetadata("/search", locale, data);
}

export default function SearchLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
