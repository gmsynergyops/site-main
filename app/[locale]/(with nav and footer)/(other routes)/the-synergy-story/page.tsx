import { OurExcellence } from "@features/the-synergy-story/components/OurExcellence";
import { OurLeaders } from "@features/the-synergy-story/components/OurLeaders";
import { OurMission } from "@features/the-synergy-story/components/OurMission";
import { OurVision } from "@features/the-synergy-story/components/OurVision";
import { RestSections } from "@features/the-synergy-story/components/RestSections";
import type { Metadata } from "next";
import seoData from "@features/the-synergy-story/data/seo/the-synergy-story.json";
import { getCmsPageData } from "@features/cms/lib/cms-db";
import { CmsDataProvider } from "@features/cms/components/CmsDataProvider";
import { mergeSeoWithDb } from "@features/seo/lib/get-seo";
import { SeoJsonLd } from "@features/seo/components/SeoJsonLd";

export async function generateMetadata(props: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await props.params;
  const currentLocale = (locale === "hi" ? "hi" : "en") as keyof typeof seoData;
  const data = seoData[currentLocale] || seoData.en;

  // Fetch site URL from env (.env NEXT_PUBLIC_SITE_URL) with production fallback
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://synergy-website-alpha.vercel.app").replace(/\/$/, "");

  // Resolve dynamic canonical URL based on locale and siteUrl
  const canonicalPath = data.alternates?.canonical || (locale === "hi" ? "/hi/the-synergy-story" : "/the-synergy-story");
  const canonicalUrl = `${siteUrl}${canonicalPath.startsWith("/") ? canonicalPath : `/${canonicalPath}`}`;

  const baseMeta = {
    ...data,
    alternates: {
      ...data.alternates,
      canonical: canonicalUrl,
      languages: {
        en: `${siteUrl}/the-synergy-story`,
        hi: `${siteUrl}/hi/the-synergy-story`,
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

  return mergeSeoWithDb("/the-synergy-story", locale, baseMeta);
}

const TheSynergyStory = async (props: {
  params: Promise<{ locale: string }>;
}) => {
  const { locale } = await props.params;
  const storyData = await getCmsPageData("the-synergy-story", locale);

  return (
    <CmsDataProvider initialData={{ "the-synergy-story": storyData }}>
      <SeoJsonLd path="/the-synergy-story" locale={locale} />
      <main id="Overview" className="-mt-5 bg-mauve-100">
        <div className="max-w-7xl relative left-1/2 -translate-x-1/2 flex flex-col items-center justify-center">
          <OurMission />
          <OurVision />
          <OurExcellence />
          <OurLeaders />
          <RestSections />
        </div>
      </main>
    </CmsDataProvider>
  );
};

export default TheSynergyStory;
