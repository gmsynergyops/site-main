import { PeripheralOPD } from '@features/departments/components/PeripheralOPDs'
import React from 'react'
import { Metadata } from 'next'
import peripheralSeo from '@features/departments/data/seo/peripheral-opd.json'
import { getCmsPageData } from '@features/cms/lib/cms-db'
import { CmsDataProvider } from '@features/cms/components/CmsDataProvider'
import { buildLocalizedSeoMetadata, mergeSeoWithDb } from '@features/seo/lib/get-seo'
import { SeoJsonLd } from '@features/seo/components/SeoJsonLd'

export async function generateMetadata(props: {
  params: Promise<{ locale?: string }>;
}): Promise<Metadata> {
  const { locale = "en" } = await props.params;
  const currentLocale = (locale === "hi" ? "hi" : "en") as keyof typeof peripheralSeo;
  const data = peripheralSeo[currentLocale] || peripheralSeo.en;
  const baseMeta = buildLocalizedSeoMetadata("/peripheral-opd", locale, data);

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
