import { connectDB } from "@shared/lib/mongodb";
import { SEOMetadata } from "@features/seo/models/SEOMetadata";
import { Metadata } from "next";

interface GetSeoParams {
  path: string;
  locale: "en" | "hi";
  fallback?: {
    title?: string;
    description?: string;
    keywords?: string[];
    ogImage?: string;
  };
}

export async function getDbSeoRecord(path: string, locale: string) {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const lang = locale === "hi" ? "hi" : "en";

  try {
    await connectDB();
    return await SEOMetadata.findOne({
      path: normalizedPath,
      locale: lang,
    }).lean();
  } catch {
    return null;
  }
}

export async function mergeSeoWithDb(
  path: string,
  locale: string,
  baseMetadata: Metadata
): Promise<Metadata> {
  const dbRecord = await getDbSeoRecord(path, locale);
  if (!dbRecord) return baseMetadata;

  const siteUrl = (
    process.env.NEXT_PUBLIC_SITE_URL ||
    process.env.NEXT_PUBLIC_APP_URL ||
    "https://www.synergycancer.com"
  ).replace(/\/$/, "");

  const resolvedTitle = dbRecord.title || (baseMetadata.title as string | undefined);
  const resolvedDesc = dbRecord.description || baseMetadata.description || undefined;
  const resolvedKeywords =
    Array.isArray(dbRecord.keywords) && dbRecord.keywords.length > 0
      ? dbRecord.keywords
      : baseMetadata.keywords;

  const canonical = dbRecord.canonicalUrl
    ? dbRecord.canonicalUrl.startsWith("http")
      ? dbRecord.canonicalUrl
      : `${siteUrl}${dbRecord.canonicalUrl.startsWith("/") ? dbRecord.canonicalUrl : `/${dbRecord.canonicalUrl}`}`
    : baseMetadata.alternates?.canonical;

  const ogImages = dbRecord.ogImage
    ? [
        {
          url: dbRecord.ogImage.startsWith("http")
            ? dbRecord.ogImage
            : `${siteUrl}${dbRecord.ogImage.startsWith("/") ? dbRecord.ogImage : `/${dbRecord.ogImage}`}`,
          width: 1200,
          height: 630,
          alt: resolvedTitle || "Synergy Hospital",
        },
      ]
    : baseMetadata.openGraph?.images;

  const index = dbRecord.robotsIndex !== false;
  const follow = dbRecord.robotsFollow !== false;

  return {
    ...baseMetadata,
    title: resolvedTitle,
    description: resolvedDesc,
    keywords: resolvedKeywords,
    alternates: {
      ...baseMetadata.alternates,
      ...(canonical ? { canonical } : {}),
    },
    openGraph: {
      ...baseMetadata.openGraph,
      title: dbRecord.ogTitle || resolvedTitle,
      description: dbRecord.ogDescription || resolvedDesc,
      ...(ogImages ? { images: ogImages } : {}),
    },
    robots: {
      index,
      follow,
      googleBot: { index, follow },
    },
  };
}

export async function getDynamicMetadata({
  path,
  locale,
  fallback,
}: GetSeoParams): Promise<Metadata> {
  const dbRecord = await getDbSeoRecord(path, locale);

  if (dbRecord) {
    return {
      title: dbRecord.title,
      description: dbRecord.description,
      keywords: dbRecord.keywords || [],
      openGraph: {
        title: dbRecord.ogTitle || dbRecord.title,
        description: dbRecord.ogDescription || dbRecord.description,
        images: dbRecord.ogImage ? [{ url: dbRecord.ogImage }] : [],
      },
      alternates: {
        canonical: dbRecord.canonicalUrl || undefined,
      },
    };
  }

  const title = fallback?.title || "Synergy Super Speciality Hospital & Cancer Institute";
  const description =
    fallback?.description ||
    "Gorakhpur's leading super speciality & cancer hospital offering advanced, affordable robotic care.";
  const keywords = fallback?.keywords || [];
  const ogImage = fallback?.ogImage;

  return {
    title,
    description,
    keywords,
    openGraph: {
      title,
      description,
      images: ogImage ? [{ url: ogImage }] : [],
    },
  };
}
