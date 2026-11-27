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

export async function getDynamicMetadata({
  path,
  locale,
  fallback,
}: GetSeoParams): Promise<Metadata> {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;

  try {
    await connectDB();
    const dbRecord = await SEOMetadata.findOne({
      path: normalizedPath,
      locale,
    }).lean();

    if (dbRecord) {
      return {
        title: dbRecord.title,
        description: dbRecord.description,
        keywords: dbRecord.keywords || [],
        openGraph: {
          title: dbRecord.title,
          description: dbRecord.description,
          images: dbRecord.ogImage ? [{ url: dbRecord.ogImage }] : [],
        },
        alternates: {
          canonical: dbRecord.canonicalUrl || undefined,
        },
      };
    }
  } catch (error) {
    console.warn("Failed to fetch dynamic SEO metadata from DB:", error);
  }

  // Fallback to static props if provided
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
