import { connectDB } from "@shared/lib/mongodb";
import { MediaCenterItem } from "@features/media-center/models/MediaCenterItem";
import { resolveVideoThumbnail } from "@features/media-center/lib/video-thumbnail";
import {
  getMediaCenterData,
  type MediaCenterContent,
  type NewsVideoItem,
  type PressReleaseItem,
  type GalleryMediaItem,
} from "@features/media-center/data/cms-json/useMediaCenterData";

/**
 * Server-side fetcher for Media Center content from MongoDB (`MediaCenterItem`),
 * preserving localized UI metadata from `media-center.json` and falling back
 * to the JSON items if MongoDB is empty or unreachable.
 */
export async function getMediaCenterFromDb(locale: string = "en"): Promise<MediaCenterContent> {
  const base = getMediaCenterData(locale);
  const isHi = locale === "hi";

  try {
    await connectDB();
    const docs = await MediaCenterItem.find({ isActive: true })
      .sort({ order: 1, createdAt: -1 })
      .lean();

    if (!docs || docs.length === 0) {
      return base;
    }

    const newsDocs = docs.filter((d: any) => d.section === "news");
    const pressDocs = docs.filter((d: any) => d.section === "press");
    const galleryDocs = docs.filter((d: any) => d.section === "gallery");

    const newsItems: NewsVideoItem[] =
      newsDocs.length > 0
        ? newsDocs.map((n: any) => ({
            id: n.itemId,
            title: isHi ? n.titleHi || n.titleEn : n.titleEn || n.titleHi,
            channel: isHi
              ? n.channelHi || n.channelEn || "राष्ट्रीय मीडिया"
              : n.channelEn || n.channelHi || "National Media",
            date: n.date || "",
            thumbnail: resolveVideoThumbnail(n.thumbnail, n.videoUrl),
            videoUrl: n.videoUrl || "",
            duration: n.duration || "",
            summary: isHi ? n.summaryHi || n.summaryEn || "" : n.summaryEn || n.summaryHi || "",
            tag: isHi
              ? n.tagHi || n.tagEn || "स्वास्थ्य समाचार"
              : n.tagEn || n.tagHi || "Healthcare Update",
            featured: Boolean(n.featured),
          }))
        : base.synergyInTheNews.items;

    const pressItems: PressReleaseItem[] =
      pressDocs.length > 0
        ? pressDocs.map((p: any) => ({
            id: p.itemId,
            title: isHi ? p.titleHi || p.titleEn : p.titleEn || p.titleHi,
            type: p.pressType || "innovation",
            date: p.date || "",
            summary: isHi ? p.summaryHi || p.summaryEn || "" : p.summaryEn || p.summaryHi || "",
            content: isHi ? p.contentHi || p.contentEn || "" : p.contentEn || p.contentHi || "",
            image: p.image || "",
            author: isHi ? p.authorHi || p.authorEn || "" : p.authorEn || p.authorHi || "",
            location: isHi ? p.locationHi || p.locationEn || "" : p.locationEn || p.locationHi || "",
            keyHighlights: isHi
              ? p.keyHighlightsHi?.length
                ? p.keyHighlightsHi
                : p.keyHighlightsEn || []
              : p.keyHighlightsEn?.length
              ? p.keyHighlightsEn
              : p.keyHighlightsHi || [],
          }))
        : base.pressReleases.items;

    const featuredPressIdx = pressDocs.findIndex((p: any) => Boolean(p.featured));
    const featuredPress: PressReleaseItem =
      pressItems[featuredPressIdx >= 0 ? featuredPressIdx : 0] || base.pressReleases.featured;

    const galleryItems: GalleryMediaItem[] =
      galleryDocs.length > 0
        ? galleryDocs.map((g: any) => ({
            id: g.itemId,
            title: isHi ? g.titleHi || g.titleEn : g.titleEn || g.titleHi,
            category: g.category || "Facilities & Infrastructure",
            type: g.mediaType || "image",
            src: g.src || "",
            thumbnail:
              g.mediaType === "video"
                ? resolveVideoThumbnail(g.thumbnail, g.src)
                : g.thumbnail || "",
            date: g.date || "2024",
            description: isHi
              ? g.descriptionHi || g.descriptionEn || ""
              : g.descriptionEn || g.descriptionHi || "",
          }))
        : base.mediaGallery.items;

    return {
      synergyInTheNews: {
        ui: base.synergyInTheNews.ui,
        items: newsItems,
      },
      pressReleases: {
        ui: base.pressReleases.ui,
        featured: featuredPress,
        items: pressItems,
      },
      mediaGallery: {
        ui: base.mediaGallery.ui,
        items: galleryItems,
      },
    };
  } catch (err) {
    console.warn("[MediaCenter-DB] Falling back to static media-center.json:", err);
    return base;
  }
}
