import { connectDB } from "@shared/lib/mongodb";
import { SEOMetadata } from "@features/seo/models/SEOMetadata";
import { Metadata } from "next";
import { routing } from "@/i18n/routing";

const DEFAULT_SITE_URL = "https://www.synergycancer.com";

/**
 * Returns the canonical public site origin without a trailing slash.
 */
export function getSiteUrl(): string {
  return (
    process.env.NEXT_PUBLIC_SITE_URL ||
    process.env.NEXT_PUBLIC_APP_URL ||
    DEFAULT_SITE_URL
  ).replace(/\/$/, "");
}

function normalizeRoutePath(routePath: string): string {
  const trimmed = (routePath || "").trim();
  if (!trimmed || trimmed === "/") return "";
  const withSlash = trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
  const withoutTrailing = withSlash.replace(/\/+$/, "");
  for (const loc of routing.locales) {
    if (withoutTrailing === `/${loc}`) return "";
    if (withoutTrailing.startsWith(`/${loc}/`)) {
      return withoutTrailing.slice(loc.length + 1);
    }
  }
  return withoutTrailing;
}

function hasLocalePrefix(pathname: string): boolean {
  return routing.locales.some(
    (loc) => pathname === `/${loc}` || pathname.startsWith(`/${loc}/`)
  );
}

/**
 * Resolves a relative or same-site canonical URL so it uses the configured
 * public origin and includes the active locale prefix (`localePrefix: 'always'`).
 */
export function resolveCanonicalUrl(
  rawCanonical: string | undefined,
  routePath: string,
  locale: string,
  siteUrl = getSiteUrl()
): string {
  const loc = locale === "hi" ? "hi" : "en";
  const cleanRoute = normalizeRoutePath(routePath);
  const defaultPath = cleanRoute ? `/${loc}${cleanRoute}` : `/${loc}`;

  if (!rawCanonical?.trim()) {
    return `${siteUrl}${defaultPath}`;
  }

  const trimmed = rawCanonical.trim();
  let pathname = trimmed;

  if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
    try {
      const parsed = new URL(trimmed);
      const siteHost = new URL(siteUrl).hostname.replace(/^www\./, "");
      const parsedHost = parsed.hostname.replace(/^www\./, "");
      if (parsedHost !== siteHost) {
        return trimmed;
      }
      pathname = parsed.pathname;
    } catch {
      return `${siteUrl}${defaultPath}`;
    }
  }

  const normalized = pathname.startsWith("/") ? pathname : `/${pathname}`;
  const stripped = normalized === "/" ? "/" : normalized.replace(/\/+$/, "");

  if (stripped === "/") {
    return `${siteUrl}/${loc}`;
  }

  if (hasLocalePrefix(stripped)) {
    return `${siteUrl}${stripped}`;
  }

  return `${siteUrl}/${loc}${stripped}`;
}

type SeoImageInput =
  | string
  | {
      url: string;
      width?: number;
      height?: number;
      alt?: string;
    };

export interface SeoJsonInput extends Record<string, unknown> {
  alternates?: {
    canonical?: string;
    languages?: Record<string, string>;
    [key: string]: unknown;
  };
  openGraph?: {
    url?: string;
    images?: SeoImageInput[];
    [key: string]: unknown;
  };
}

/**
 * Builds localized Next.js `Metadata` with consistent canonical, hreflang `languages`,
 * and absolute OpenGraph URLs matching the site's `/[locale]` routing.
 */
export function buildLocalizedSeoMetadata(
  routePath: string,
  locale: string,
  data: SeoJsonInput = {}
): Metadata {
  const siteUrl = getSiteUrl();
  const loc = locale === "hi" ? "hi" : "en";
  const cleanRoute = normalizeRoutePath(routePath);
  const canonicalUrl = resolveCanonicalUrl(
    data?.alternates?.canonical,
    routePath,
    loc,
    siteUrl
  );

  const languages = Object.fromEntries(
    routing.locales.map((l) => [l, `${siteUrl}/${l}${cleanRoute}`])
  );

  const openGraphImages = Array.isArray(data?.openGraph?.images)
    ? data.openGraph.images.map((img) =>
        typeof img === "string"
          ? {
              url: img.startsWith("http")
                ? img
                : `${siteUrl}${img.startsWith("/") ? img : `/${img}`}`,
            }
          : {
              ...img,
              url:
                typeof img?.url === "string" && !img.url.startsWith("http")
                  ? `${siteUrl}${img.url.startsWith("/") ? img.url : `/${img.url}`}`
                  : img?.url,
            }
      )
    : undefined;

  return {
    ...data,
    alternates: {
      ...data?.alternates,
      canonical: canonicalUrl,
      languages,
    },
    ...(data?.openGraph
      ? {
          openGraph: {
            ...data.openGraph,
            url: canonicalUrl,
            ...(openGraphImages ? { images: openGraphImages } : {}),
          },
        }
      : {}),
  } as unknown as Metadata;
}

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

  const siteUrl = getSiteUrl();

  const resolvedTitle = dbRecord.title || (baseMetadata.title as string | undefined);
  const resolvedDesc = dbRecord.description || baseMetadata.description || undefined;
  const resolvedKeywords =
    Array.isArray(dbRecord.keywords) && dbRecord.keywords.length > 0
      ? dbRecord.keywords
      : baseMetadata.keywords;

  const canonical = dbRecord.canonicalUrl
    ? resolveCanonicalUrl(dbRecord.canonicalUrl, path, locale, siteUrl)
    : baseMetadata.alternates?.canonical;

  const ogUrl =
    typeof canonical === "string" || canonical instanceof URL
      ? canonical
      : canonical?.url;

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
      ...(ogUrl ? { url: ogUrl } : {}),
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
