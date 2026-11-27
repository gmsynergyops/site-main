import mediaCenterJson from "./media-center.json";
import { useLocale } from "next-intl";
import { useCmsData } from "@features/cms/components/CmsDataProvider";

export interface NewsVideoItem {
  id: string;
  title: string;
  channel: string;
  date: string;
  thumbnail: string;
  videoUrl: string;
  duration?: string;
  summary?: string;
  tag?: string;
  featured?: boolean;
}

export interface PressReleaseItem {
  id: string;
  title: string;
  type: "innovation" | "partnership" | "award" | "research" | "community";
  date: string;
  summary: string;
  content: string;
  image: string;
  author: string;
  location: string;
  pdfUrl?: string;
  videoPreview?: string;
  keyHighlights: string[];
  tags?: string[];
}

export interface GalleryMediaItem {
  id: string;
  title: string;
  category:
    | "Facilities & Infrastructure"
    | "Advanced Medical Tech"
    | "Events & Camps"
    | "Doctors & Surgeries"
    | "Community Outreach"
    | "Patient Care";
  type: "image" | "video";
  src: string;
  thumbnail?: string;
  videoUrl?: string;
  date?: string;
  description?: string;
}

export interface MediaCenterContent {
  synergyInTheNews: {
    ui: typeof mediaCenterJson.en.synergyInTheNews.ui;
    items: NewsVideoItem[];
  };
  pressReleases: {
    ui: typeof mediaCenterJson.en.pressReleases.ui;
    featured: PressReleaseItem;
    items: PressReleaseItem[];
  };
  mediaGallery: {
    ui: typeof mediaCenterJson.en.mediaGallery.ui;
    items: GalleryMediaItem[];
  };
}

/**
 * Returns localized Media Center CMS data synchronously from media-center.json.
 */
export function getMediaCenterData(locale?: string): MediaCenterContent {
  const currentLocale = (locale === "hi" ? "hi" : "en") as keyof typeof mediaCenterJson;
  const raw = mediaCenterJson[currentLocale] || mediaCenterJson.en;

  return {
    synergyInTheNews: {
      ui: raw.synergyInTheNews.ui,
      items: raw.synergyInTheNews.items as NewsVideoItem[],
    },
    pressReleases: {
      ui: raw.pressReleases.ui,
      featured: raw.pressReleases.featured as PressReleaseItem,
      items: raw.pressReleases.items as PressReleaseItem[],
    },
    mediaGallery: {
      ui: raw.mediaGallery.ui,
      items: raw.mediaGallery.items as GalleryMediaItem[],
    },
  };
}

/**
 * Client-side React hook to get localized Media Center CMS data based on active next-intl locale.
 */
export function useMediaCenterData(): MediaCenterContent {
  const fromDb = useCmsData<MediaCenterContent>("media-center");
  if (fromDb) return fromDb;

  let locale = "en";
  try {
    // eslint-disable-next-line react-hooks/rules-of-hooks
    locale = useLocale();
  } catch {
    locale = "en";
  }
  return getMediaCenterData(locale);
}

// -------------------------------------------------------------
// Section-level helper functions for backward compatibility & direct queries
// -------------------------------------------------------------

export function getLocalizedNewsVideos(locale: string = "en"): NewsVideoItem[] {
  const data = getMediaCenterData(locale);
  return data.synergyInTheNews.items;
}

export function getLocalizedPressReleases(
  locale: string = "en",
  filter?: string
): PressReleaseItem[] {
  const data = getMediaCenterData(locale);
  const list = data.pressReleases.items;
  if (!filter || filter === "all") return list;
  return list.filter((pr) => pr.type.toLowerCase() === filter.toLowerCase());
}

export function getLocalizedFeaturedPressRelease(locale: string = "en"): PressReleaseItem {
  const data = getMediaCenterData(locale);
  return data.pressReleases.featured;
}

export function getLocalizedPressReleaseById(
  id: string,
  locale: string = "en"
): PressReleaseItem | undefined {
  const featured = getLocalizedFeaturedPressRelease(locale);
  if (featured.id === id) return featured;
  const list = getLocalizedPressReleases(locale);
  return list.find((item) => item.id === id);
}

export function getLocalizedGalleryMedia(
  locale: string = "en",
  category?: string
): GalleryMediaItem[] {
  const data = getMediaCenterData(locale);
  const list = data.mediaGallery.items;
  if (!category || category === "All") return list;
  return list.filter((item) => item.category === category);
}

export const pressReleasesDataEn: PressReleaseItem[] = mediaCenterJson.en.pressReleases.items as PressReleaseItem[];
export const pressReleasesDataHi: PressReleaseItem[] = mediaCenterJson.hi.pressReleases.items as PressReleaseItem[];

