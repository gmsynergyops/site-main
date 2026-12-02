import { Metadata } from "next";
import mediaCenterSeo from "@features/media-center/data/seo/media-center.json";
import { MediaGallery } from "@features/media-center/components/MediaGallery";
import { PressReleasesSection } from "@features/media-center/components/PressReleasesSection";
import { SynergyInTheNewsSection } from "@features/media-center/components/SynergyInTheNewsSection";
import { getMediaCenterFromDb } from "@features/media-center/lib/media-center-db";
import { CmsDataProvider } from "@features/cms/components/CmsDataProvider";
import { mergeSeoWithDb } from "@features/seo/lib/get-seo";
import { SeoJsonLd } from "@features/seo/components/SeoJsonLd";

export async function generateMetadata(props: {
  params: Promise<{ locale?: string }>;
}): Promise<Metadata> {
  const { locale = "en" } = await props.params;
  const currentLocale = (locale === "hi" ? "hi" : "en") as keyof typeof mediaCenterSeo;
  const data = mediaCenterSeo[currentLocale] || mediaCenterSeo.en;

  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://synergy-website-alpha.vercel.app").replace(/\/$/, "");
  const canonicalPath = data.alternates?.canonical || (locale === "hi" ? "/hi/media-center" : "/media-center");
  const canonicalUrl = `${siteUrl}${canonicalPath.startsWith("/") ? canonicalPath : `/${canonicalPath}`}`;

  const baseMeta = {
    ...data,
    alternates: {
      ...data.alternates,
      canonical: canonicalUrl,
      languages: {
        en: `${siteUrl}/media-center`,
        hi: `${siteUrl}/hi/media-center`,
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

  return mergeSeoWithDb("/media-center", locale, baseMeta);
}

const MediaCenter = async (props: {
  params: Promise<{ locale?: string }>;
}) => {
  const { locale = "en" } = await props.params;
  const mediaData = await getMediaCenterFromDb(locale);

  return (
    <CmsDataProvider initialData={{ "media-center": mediaData }}>
      <SeoJsonLd path="/media-center" locale={locale} />
      <main className="bg-accent lg:pt-20 lg:-mt-10">
        <SynergyInTheNewsSection />
        <PressReleasesSection />
        <MediaGallery />
      </main>
    </CmsDataProvider>
  );
};

export default MediaCenter;
