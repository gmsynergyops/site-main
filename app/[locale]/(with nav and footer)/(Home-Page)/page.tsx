// app/page.tsx

import { Homepage } from "@features/home/components/homepage";
import dynamic from "next/dynamic";
import type { Metadata } from "next";
import seoData from "@features/home/data/seo/home.json";
import { getCmsPageData } from "@features/cms/lib/cms-db";
import { getMediaCenterFromDb } from "@features/media-center/lib/media-center-db";
import { CmsDataProvider } from "@features/cms/components/CmsDataProvider";
import { mergeSeoWithDb } from "@features/seo/lib/get-seo";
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

    // Fetch site URL from env (.env NEXT_PUBLIC_SITE_URL) with production fallback
    const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://synergy-website-alpha.vercel.app").replace(/\/$/, "");
    
    // Resolve dynamic canonical URL based on locale and siteUrl
    const canonicalPath = data.alternates?.canonical === "/" ? "" : data.alternates?.canonical || (locale === "hi" ? "/hi" : "");
    const canonicalUrl = `${siteUrl}${canonicalPath}`;

    const baseMeta = {
        ...data,
        alternates: {
            ...data.alternates,
            canonical: canonicalUrl,
            languages: {
                en: `${siteUrl}`,
                hi: `${siteUrl}/hi`,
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
