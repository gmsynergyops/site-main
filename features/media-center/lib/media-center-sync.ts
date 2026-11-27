import fs from "fs";
import { connectDB } from "@shared/lib/mongodb";
import { MediaCenterItem } from "@features/media-center/models/MediaCenterItem";
import { resolveVideoThumbnail } from "@features/media-center/lib/video-thumbnail";
import { revalidatePath } from "next/cache";

/**
 * Seed JSON lives with its module: features/media-center/data/cms-json/media-center.json
 */
const MEDIA_CENTER_JSON_PATH = "features/media-center/data/cms-json/media-center.json";

/**
 * Synchronizes MongoDB MediaCenterItem records directly into features/media-center/data/cms-json/media-center.json
 * Preserves the existing UI text and localization keys for both English and Hindi.
 */
export async function syncMediaCenterToNormJson(): Promise<{ success: boolean; count: number }> {
  try {
    await connectDB();

    const items = await MediaCenterItem.find({ isActive: true })
      .sort({ order: 1, createdAt: -1 })
      .lean();

    // Note: even when there are zero active items we still rewrite the JSON with
    // empty item arrays so unpublished/deleted content disappears from the public site.

    // Read existing file to preserve UI metadata
    let currentData: any = {};
    if (fs.existsSync(MEDIA_CENTER_JSON_PATH)) {
      try {
        currentData = JSON.parse(fs.readFileSync(MEDIA_CENTER_JSON_PATH, "utf8"));
      } catch (e) {
        console.error("Error reading existing media-center.json:", e);
      }
    }

    const enUiNews = currentData.en?.synergyInTheNews?.ui || {};
    const hiUiNews = currentData.hi?.synergyInTheNews?.ui || {};
    const enUiPress = currentData.en?.pressReleases?.ui || {};
    const hiUiPress = currentData.hi?.pressReleases?.ui || {};
    const enUiGallery = currentData.en?.mediaGallery?.ui || {};
    const hiUiGallery = currentData.hi?.mediaGallery?.ui || {};

    // Group items
    const newsItems = items.filter((it: any) => it.section === "news");
    const pressItems = items.filter((it: any) => it.section === "press");
    const galleryItems = items.filter((it: any) => it.section === "gallery");

    // English News
    const enNews = newsItems.map((n: any) => ({
      id: n.itemId,
      title: n.titleEn || n.titleHi,
      channel: n.channelEn || n.channelHi || "National Media",
      date: n.date,
      thumbnail: resolveVideoThumbnail(n.thumbnail, n.videoUrl),
      videoUrl: n.videoUrl || "",
      duration: n.duration || "",
      summary: n.summaryEn || n.summaryHi || "",
      tag: n.tagEn || n.tagHi || "Healthcare Update",
      featured: Boolean(n.featured),
    }));

    // Hindi News
    const hiNews = newsItems.map((n: any) => ({
      id: n.itemId,
      title: n.titleHi || n.titleEn,
      channel: n.channelHi || n.channelEn || "राष्ट्रीय मीडिया",
      date: n.date,
      thumbnail: resolveVideoThumbnail(n.thumbnail, n.videoUrl),
      videoUrl: n.videoUrl || "",
      duration: n.duration || "",
      summary: n.summaryHi || n.summaryEn || "",
      tag: n.tagHi || n.tagEn || "स्वास्थ्य समाचार",
      featured: Boolean(n.featured),
    }));

    // Press Releases
    const formatPress = (p: any, lang: "en" | "hi") => ({
      id: p.itemId,
      title: lang === "hi" ? (p.titleHi || p.titleEn) : (p.titleEn || p.titleHi),
      type: p.pressType || "innovation",
      date: p.date,
      summary: lang === "hi" ? (p.summaryHi || p.summaryEn || "") : (p.summaryEn || p.summaryHi || ""),
      content: lang === "hi" ? (p.contentHi || p.contentEn || "") : (p.contentEn || p.contentHi || ""),
      image: p.image || "",
      author: lang === "hi" ? (p.authorHi || p.authorEn || "") : (p.authorEn || p.authorHi || ""),
      location: lang === "hi" ? (p.locationHi || p.locationEn || "") : (p.locationEn || p.locationHi || ""),
      pdfUrl: p.pdfUrl || "#",
      keyHighlights: lang === "hi" ? (p.keyHighlightsHi?.length ? p.keyHighlightsHi : p.keyHighlightsEn || []) : (p.keyHighlightsEn?.length ? p.keyHighlightsEn : p.keyHighlightsHi || []),
    });

    const enPress = pressItems.map((p: any) => formatPress(p, "en"));
    const hiPress = pressItems.map((p: any) => formatPress(p, "hi"));

    const enFeaturedPress = enPress.find((p: any, idx: number) => {
      const orig = pressItems[idx];
      return orig && orig.featured;
    }) || enPress[0] || null;

    const hiFeaturedPress = hiPress.find((p: any, idx: number) => {
      const orig = pressItems[idx];
      return orig && orig.featured;
    }) || hiPress[0] || null;

    // Gallery
    const formatGallery = (g: any, lang: "en" | "hi") => ({
      id: g.itemId,
      title: lang === "hi" ? (g.titleHi || g.titleEn) : (g.titleEn || g.titleHi),
      category: g.category || "Facilities & Infrastructure",
      type: g.mediaType || "image",
      src: g.src || "",
      date: g.date || "2024",
      description: lang === "hi" ? (g.descriptionHi || g.descriptionEn || "") : (g.descriptionEn || g.descriptionHi || ""),
    });

    const enGallery = galleryItems.map((g: any) => formatGallery(g, "en"));
    const hiGallery = galleryItems.map((g: any) => formatGallery(g, "hi"));

    const newMediaCenterJson = {
      en: {
        synergyInTheNews: {
          ui: enUiNews,
          items: enNews,
        },
        pressReleases: {
          ui: enUiPress,
          featured: enFeaturedPress,
          items: enPress,
        },
        mediaGallery: {
          ui: enUiGallery,
          items: enGallery,
        },
      },
      hi: {
        synergyInTheNews: {
          ui: hiUiNews,
          items: hiNews,
        },
        pressReleases: {
          ui: hiUiPress,
          featured: hiFeaturedPress,
          items: hiPress,
        },
        mediaGallery: {
          ui: hiUiGallery,
          items: hiGallery,
        },
      },
    };

    fs.writeFileSync(MEDIA_CENTER_JSON_PATH, JSON.stringify(newMediaCenterJson, null, 2), "utf8");

    try {
      revalidatePath("/media-center");
      revalidatePath("/hi/media-center");
      revalidatePath("/");
      revalidatePath("/hi");
    } catch {
      // Revalidation errors are non-critical during static script calls
    }

    return { success: true, count: items.length };
  } catch (err) {
    console.error("Failed to sync media center data:", err);
    return { success: false, count: 0 };
  }
}
