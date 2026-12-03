// app/page.tsx

import { Homepage } from "@features/home/components/homepage";
import dynamic from "next/dynamic";
import type { Metadata } from "next";
import seoData from "@features/home/data/seo/home.json";
import { getCmsPageData } from "@features/cms/lib/cms-db";
import { getMediaCenterFromDb } from "@features/media-center/lib/media-center-db";
import { CmsDataProvider } from "@features/cms/components/CmsDataProvider";
import { buildLocalizedSeoMetadata, mergeSeoWithDb } from "@features/seo/lib/get-seo";
import { SeoJsonLd } from "@features/seo/components/SeoJsonLd";

const InsurancePartners = dynamic(
    () => import('@features/patient-care/components/InsurancePartners'),
    { ssr: true }
);

export async function generateMetadata(props: {
    params: Promise<{ locale: string }>;
}): Promise<Metadata> {
    const { locale } = await props.params;
    const currentLocale = (locale === "hi" ? "hi" : "en") as keyof typeof seoData;
    const data = seoData[currentLocale] || seoData.en;
    const baseMeta = buildLocalizedSeoMetadata("/", locale, data);

    return mergeSeoWithDb("/", locale, baseMeta);
}

export default async function Home(props: {
    params: Promise<{ locale: string }>;
}) {
    const { locale } = await props.params;
    const [homeData, mediaData, tpaData] = await Promise.all([
        getCmsPageData("home", locale),
        getMediaCenterFromDb(locale),
        getCmsPageData("tpa-insurance", locale),
    ]);

    return (
        <CmsDataProvider initialData={{ home: homeData, "media-center": mediaData, "tpa-insurance": tpaData }}>
            <SeoJsonLd path="/" locale={locale} />
            <main>
                <Homepage />
                <InsurancePartners />
            </main>
        </CmsDataProvider>
    );
}
