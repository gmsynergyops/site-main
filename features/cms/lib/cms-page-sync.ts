import fs from "fs";
import path from "path";
import { revalidatePath } from "next/cache";
import { connectDB } from "@shared/lib/mongodb";
import { SiteConfig } from "@features/site-config/models/SiteConfig";

import { resolveCmsJsonPath } from "./cms-json-paths";


/**
 * Safely and atomically writes JSON data to disk by writing to a temporary
 * file first and replacing the target file. Avoids file corruption on process interruption.
 */
export function atomicWriteJsonSync(filePath: string, data: any): void {
  const dir = path.dirname(filePath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  const tempFile = path.join(
    dir,
    `.tmp_${path.basename(filePath)}_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`
  );
  fs.writeFileSync(tempFile, JSON.stringify(data, null, 2) + "\n", "utf8");
  try {
    fs.renameSync(tempFile, filePath);
  } catch {
    // Fallback on Windows if destination file handle is momentarily locked
    fs.copyFileSync(tempFile, filePath);
    try {
      fs.unlinkSync(tempFile);
    } catch {
      // Ignored
    }
  }
}

/**
 * Automatically syncs the updated localized page data into its dedicated MongoDB collection
 * (e.g. `home-cms`, `the-synergy-story-cms`, etc.).
 */
export async function syncPageToMongoCms(
  pageSlug: string,
  fullJsonData: any,
  updatedBy = "admin"
): Promise<void> {
  try {
    const conn = await connectDB();
    if (!conn || !conn.connection || !conn.connection.db) return;
    const collectionName = `${pageSlug}-cms`;
    const col = conn.connection.db.collection(collectionName);
    await col.updateOne(
      { _id: `${pageSlug}-doc` as any },
      {
        $set: {
          _id: `${pageSlug}-doc`,
          pageSlug,
          en: fullJsonData.en,
          hi: fullJsonData.hi,
          updatedAt: new Date(),
          updatedBy,
        },
      },
      { upsert: true }
    );
  } catch (err: any) {
    console.warn(`[Mongo-CMS] Failed to sync ${pageSlug}-cms collection:`, err?.message || err);
  }
}

/**
 * Combined helper to atomically write JSON to disk AND sync to the dedicated MongoDB *-cms collection.
 */
export async function saveCmsPageData(
  filePath: string,
  pageSlug: string,
  jsonData: any,
  updatedBy = "admin"
): Promise<void> {
  atomicWriteJsonSync(filePath, jsonData);
  await syncPageToMongoCms(pageSlug, jsonData, updatedBy);
}

/**
 * Helper to update array-based CMS json files (e.g. cancer-care.json, institute.json, vacancies.json, etc.)
 */
export async function syncArrayBasedJson(
  relPath: string,
  sectionKey: string,
  contentEn: any,
  contentHi: any,
  pathsToRevalidate: string[] = [],
  pageSlug?: string,
  updatedBy = "admin"
): Promise<boolean> {
  const filePath = resolveCmsJsonPath(relPath);
  if (!fs.existsSync(filePath)) return false;

  const json = JSON.parse(fs.readFileSync(filePath, "utf8"));

  const updateList = (lang: "en" | "hi", content: any) => {
    if (!json[lang] || !content) return;
    if (Array.isArray(json[lang])) {
      const idx = json[lang].findIndex(
        (it: any) =>
          it.slug === sectionKey ||
          it.id === sectionKey ||
          it.key === sectionKey ||
          it.typeName === sectionKey
      );
      if (idx !== -1) {
        json[lang][idx] = { ...json[lang][idx], ...content };
      } else {
        json[lang].push({ slug: sectionKey, ...content });
      }
    } else if (typeof json[lang] === "object") {
      if (Array.isArray(json[lang].services)) {
        const idx = json[lang].services.findIndex(
          (it: any) => it.slug === sectionKey || it.id === sectionKey
        );
        if (idx !== -1) {
          json[lang].services[idx] = { ...json[lang].services[idx], ...content };
        } else {
          json[lang].services.push({ slug: sectionKey, ...content });
        }
      } else if (json[lang][sectionKey]) {
        json[lang][sectionKey] = { ...json[lang][sectionKey], ...content };
      }
    }
  };

  updateList("en", contentEn);
  updateList("hi", contentHi);

  if (pageSlug) {
    await saveCmsPageData(filePath, pageSlug, json, updatedBy);
  } else {
    atomicWriteJsonSync(filePath, json);
  }

  for (const p of pathsToRevalidate) {
    try {
      revalidatePath(p);
      revalidatePath(`/hi${p}`);
      revalidatePath(`/en${p}`);
    } catch {
      // Ignored
    }
  }
  return true;
}

/**
 * Synchronizes PageBlock updates directly into the corresponding cms-json file on disk.
 * Supports all 17 mapped CMS pages and handles both Array-based and Object-dictionary schemas.
 */
export async function syncPageBlockToNormJson(
  pageSlug: string,
  sectionKey: string,
  contentEn: any,
  contentHi: any,
  updatedBy = "admin"
): Promise<{ success: boolean; syncedFile?: string; error?: string }> {
  try {
    // 1. HOMEPAGE
    if (pageSlug === "home") {
      const filePath = resolveCmsJsonPath("home.json");
      if (fs.existsSync(filePath)) {
        const json = JSON.parse(fs.readFileSync(filePath, "utf8"));

        const syncLang = (lang: "en" | "hi", content: any) => {
          if (!json[lang] || !content) return;

          if (sectionKey === "hero") {
            if (!json[lang].hero) json[lang].hero = {};
            json[lang].hero.videos = {
              desktop: content.videoUrl || content.videos?.desktop || json[lang].hero.videos?.desktop || "",
              mobile: content.mobileVideoUrl || content.videos?.mobile || json[lang].hero.videos?.mobile || "",
              poster: content.poster || json[lang].hero.videos?.poster || "",
            };
            json[lang].hero.cta = {
              label: content.ctaText || content.cta?.label || json[lang].hero.cta?.label || "Explore More",
              href: content.ctaHref || content.cta?.href || json[lang].hero.cta?.href || "#specialties",
            };
            if (content.title) json[lang].hero.title = content.title;
            if (content.subtitle) json[lang].hero.subtitle = content.subtitle;
          } else if (sectionKey === "floatingBar") {
            if (!json[lang].floatingBar) json[lang].floatingBar = {};
            if (content.bookAppointment) {
              json[lang].floatingBar.bookAppointment = {
                label: content.bookAppointment.label || "",
                tooltip: content.bookAppointment.tooltip || "",
                href: content.bookAppointment.href || "",
              };
            }
            if (content.hospitals) {
              json[lang].floatingBar.hospitals = {
                label: content.hospitals.label || "",
                tooltip: content.hospitals.tooltip || "",
                href: content.hospitals.href || "",
              };
            }
            if (content.callUs) {
              json[lang].floatingBar.callUs = {
                label: content.callUs.label || "",
                tooltip: content.callUs.tooltip || "",
                phone: content.callUs.phone || "",
              };
            }
            if (content.whatsapp) {
              json[lang].floatingBar.whatsapp = {
                label: content.whatsapp.label || "",
                tooltip: content.whatsapp.tooltip || "",
                number: content.whatsapp.number || "",
              };
            }
          } else if (sectionKey === "specialties") {
            if (!json[lang].specialties) json[lang].specialties = {};
            if (content.title) json[lang].specialties.title = content.title;
            if (content.description || content.subtitle) {
              json[lang].specialties.description = content.description || content.subtitle;
            }
            if (content.viewAllLabel) json[lang].specialties.viewAllLabel = content.viewAllLabel;
            if (content.viewAllHref) json[lang].specialties.viewAllHref = content.viewAllHref;
          } else if (sectionKey === "ayushman" || sectionKey === "ayushmanBharat") {
            if (!json[lang].ayushmanBharat) json[lang].ayushmanBharat = {};
            if (content.title) json[lang].ayushmanBharat.title = content.title;
            if (content.description) json[lang].ayushmanBharat.description = content.description;
            if (content.images) {
              json[lang].ayushmanBharat.images = {
                pmjay: content.images.pmjay || json[lang].ayushmanBharat.images?.pmjay || "",
                modi: content.images.modi || json[lang].ayushmanBharat.images?.modi || "",
                yogi: content.images.yogi || json[lang].ayushmanBharat.images?.yogi || "",
                cardImage: content.images.cardImage || json[lang].ayushmanBharat.images?.cardImage || "",
              };
            }
            if (content.benefits) {
              json[lang].ayushmanBharat.benefits = {
                title: content.benefits.title || "",
                whatIs: {
                  title: content.benefits.whatIs?.title || "",
                  description: content.benefits.whatIs?.description || "",
                },
                availing: {
                  title: content.benefits.availing?.title || "",
                  description: content.benefits.availing?.description || "",
                },
              };
            }
            if (content.getCovered) {
              json[lang].ayushmanBharat.getCovered = {
                title: content.getCovered.title || "",
                description: content.getCovered.description || "",
              };
            }
          } else if (sectionKey === "hospitalHighlights" || sectionKey === "stats") {
            if (!json[lang].hospitalHighlights) json[lang].hospitalHighlights = {};
            if (content.title) json[lang].hospitalHighlights.title = content.title;
            if (content.description) json[lang].hospitalHighlights.description = content.description;
            if (Array.isArray(content.items)) {
              json[lang].hospitalHighlights.items = content.items.map((item: any, idx: number) => ({
                id: item.id || `stat-${idx + 1}`,
                icon: item.icon || "🏥",
                number: item.number || "",
                title: item.title || "",
                description: item.description || "",
              }));
            }
          } else if (sectionKey === "galleryMarquee" || sectionKey === "gallery") {
            if (!json[lang].galleryMarquee) json[lang].galleryMarquee = {};
            if (content.title) json[lang].galleryMarquee.title = content.title;
            if (content.subtitle) json[lang].galleryMarquee.subtitle = content.subtitle;
          } else if (sectionKey === "faqs") {
            if (!json[lang].faqs) json[lang].faqs = {};
            if (content.title) json[lang].faqs.title = content.title;
            if (content.subtitle || content.description) {
              json[lang].faqs.subtitle = content.subtitle || content.description;
            }
            if (Array.isArray(content.items)) {
              json[lang].faqs.items = content.items.map((item: any, idx: number) => ({
                id: item.id || `faq-${idx + 1}`,
                question: item.question || item.q || "",
                answer: item.answer || item.a || "",
              }));
            }
          } else if (sectionKey === "leaders") {
            if (!json[lang].leaders) json[lang].leaders = {};
            if (content.title) json[lang].leaders.title = content.title;
          } else if (sectionKey === "news") {
            if (!json[lang].news) json[lang].news = {};
            if (content.heading || content.title) {
              json[lang].news.heading = content.heading || content.title;
            }
          } else if (sectionKey === "patientTestimonials") {
            if (!json[lang].patientTestimonials) json[lang].patientTestimonials = {};
            if (content.title) json[lang].patientTestimonials.title = content.title;
          }
        };

        syncLang("en", contentEn);
        syncLang("hi", contentHi);

        await saveCmsPageData(filePath, pageSlug, json, updatedBy);
        try {
          revalidatePath("/");
          revalidatePath("/hi");
          revalidatePath("/en");
        } catch {}
        return { success: true, syncedFile: "home.json" };
      }
    }

    // 2. THE SYNERGY STORY
    if (pageSlug === "the-synergy-story") {
      const filePath = resolveCmsJsonPath("the-synergy-story.json");
      if (fs.existsSync(filePath)) {
        const json = JSON.parse(fs.readFileSync(filePath, "utf8"));

        const syncLang = (lang: "en" | "hi", content: any) => {
          if (!json[lang] || !content) return;

          if (sectionKey === "mission" || sectionKey === "ourMission") {
            if (!json[lang].ourMission) json[lang].ourMission = {};
            if (content.title) json[lang].ourMission.title = content.title;
            if (content.image) json[lang].ourMission.image = content.image;
            if (content.imageAlt) json[lang].ourMission.imageAlt = content.imageAlt;
            if (Array.isArray(content.paragraphs)) {
              json[lang].ourMission.paragraphs = content.paragraphs;
            } else if (typeof content.description === "string" && content.description.trim()) {
              json[lang].ourMission.paragraphs = content.description
                .split("\n\n")
                .map((p: string) => p.trim())
                .filter(Boolean);
            }
          } else if (sectionKey === "vision" || sectionKey === "ourVision") {
            if (!json[lang].ourVision) json[lang].ourVision = {};
            if (content.title) json[lang].ourVision.title = content.title;
            if (content.image) json[lang].ourVision.image = content.image;
            if (content.imageAlt) json[lang].ourVision.imageAlt = content.imageAlt;
            if (Array.isArray(content.paragraphs)) {
              json[lang].ourVision.paragraphs = content.paragraphs;
            } else if (typeof content.description === "string" && content.description.trim()) {
              json[lang].ourVision.paragraphs = content.description
                .split("\n\n")
                .map((p: string) => p.trim())
                .filter(Boolean);
            }
            if (Array.isArray(content.visionPoints)) json[lang].ourVision.visionPoints = content.visionPoints;
            if (content.coreValues) json[lang].ourVision.coreValues = content.coreValues;
            if (content.conclusion1) json[lang].ourVision.conclusion1 = content.conclusion1;
            if (content.conclusion2) json[lang].ourVision.conclusion2 = content.conclusion2;
          } else if (sectionKey === "excellence" || sectionKey === "ourExcellence") {
            if (!json[lang].ourExcellence) json[lang].ourExcellence = {};
            if (content.title) json[lang].ourExcellence.title = content.title;
            if (content.subtitle) json[lang].ourExcellence.subtitle = content.subtitle;
            if (content.description) json[lang].ourExcellence.description = content.description;
            if (Array.isArray(content.items)) json[lang].ourExcellence.items = content.items;
          } else if (sectionKey === "ourLeaders" || sectionKey === "leaders") {
            if (!json[lang].ourLeaders) json[lang].ourLeaders = {};
            if (content.title) json[lang].ourLeaders.title = content.title;
            if (content.subtitle) json[lang].ourLeaders.subtitle = content.subtitle;
            if (content.description) json[lang].ourLeaders.description = content.description;
          } else if (sectionKey === "accolades" || sectionKey === "restSections_accolades") {
            if (!json[lang].restSections) json[lang].restSections = {};
            json[lang].restSections.accolades = {
              ...(json[lang].restSections.accolades || {}),
              ...content,
            };
          } else if (sectionKey === "timeline" || sectionKey === "restSections_timeline") {
            if (!json[lang].restSections) json[lang].restSections = {};
            json[lang].restSections.timeline = {
              ...(json[lang].restSections.timeline || {}),
              ...content,
            };
          } else if (sectionKey === "centreOfExcellence" || sectionKey === "restSections_centreOfExcellence") {
            if (!json[lang].restSections) json[lang].restSections = {};
            const { futureVision, ...centreContent } = (content || {}) as any;
            json[lang].restSections.centreOfExcellence = {
              ...(json[lang].restSections.centreOfExcellence || {}),
              ...centreContent,
            };
            if (futureVision) {
              json[lang].restSections.futureVision = {
                ...(json[lang].restSections.futureVision || {}),
                ...futureVision,
              };
            }
          } else if (sectionKey === "futureVision") {
            if (!json[lang].restSections) json[lang].restSections = {};
            json[lang].restSections.futureVision = {
              ...(json[lang].restSections.futureVision || {}),
              ...content,
            };
          } else if (sectionKey === "dayAtSynergy" || sectionKey === "restSections_dayAtSynergy") {
            if (!json[lang].restSections) json[lang].restSections = {};
            json[lang].restSections.dayAtSynergy = {
              ...(json[lang].restSections.dayAtSynergy || {}),
              ...content,
            };
          }
        };

        syncLang("en", contentEn);
        syncLang("hi", contentHi);

        await saveCmsPageData(filePath, pageSlug, json, updatedBy);
        try {
          revalidatePath("/the-synergy-story");
          revalidatePath("/hi/the-synergy-story");
          revalidatePath("/en/the-synergy-story");
        } catch {}
        return { success: true, syncedFile: "the-synergy-story.json" };
      }
    }

    // 3. CENTERS & NETWORK
    if (pageSlug === "centers" || pageSlug === "peripheral-opd") {
      const filePath = resolveCmsJsonPath("centers.json");
      if (fs.existsSync(filePath)) {
        const json = JSON.parse(fs.readFileSync(filePath, "utf8"));

        if (sectionKey === "ui") {
          if (json.en?.ui) json.en.ui = { ...json.en.ui, ...contentEn };
          if (json.hi?.ui) json.hi.ui = { ...json.hi.ui, ...contentHi };
        } else {
          // Find page item by slug (e.g. network, outstation-support, find-center)
          const targetSlug = sectionKey === "campuses" ? "network" : sectionKey;
          const syncPage = (lang: "en" | "hi", content: any) => {
            if (!json[lang]?.pages || !Array.isArray(json[lang].pages)) return;
            const idx = json[lang].pages.findIndex((p: any) => p.slug === targetSlug);
            if (idx !== -1) {
              json[lang].pages[idx] = { ...json[lang].pages[idx], ...content };
            } else if (targetSlug === "network" && json[lang].pages[0]) {
              json[lang].pages[0] = { ...json[lang].pages[0], ...content };
            }
          };
          syncPage("en", contentEn);
          syncPage("hi", contentHi);
        }

        const mongoSlug = pageSlug === "peripheral-opd" ? "centers" : pageSlug;
        await saveCmsPageData(filePath, mongoSlug, json, updatedBy);
        try {
          revalidatePath("/peripheral-opd");
          revalidatePath("/centers/network");
          revalidatePath("/centers/outstation-support");
          revalidatePath("/centers/find-center");
        } catch {}
        return { success: true, syncedFile: "centers.json" };
      }
    }

    // 4. CONTACT & SITE CONFIG
    if (pageSlug === "contact") {
      const filePath = resolveCmsJsonPath("site-config.json");
      if (fs.existsSync(filePath)) {
        const json = JSON.parse(fs.readFileSync(filePath, "utf8"));

        const syncContact = (lang: "en" | "hi", content: any) => {
          if (!json[lang] || !content) return;
          if (!json[lang].contact) json[lang].contact = {};
          if (content.hospitalName) json[lang].contact.hospitalName = content.hospitalName;
          if (content.email) json[lang].contact.email = content.email;
          if (content.emergencyPhone) json[lang].contact.emergencyPhone = content.emergencyPhone;
          if (content.phoneNumbers) {
            json[lang].contact.phoneNumbers = content.phoneNumbers;
          }
          if (content.whatsapp) json[lang].contact.whatsapp = content.whatsapp;
          if (content.locations && Array.isArray(content.locations)) {
            json[lang].contact.locations = content.locations;
          }
          if (content.socialLinks) json[lang].contact.socialLinks = content.socialLinks;
          if (content.pageContent) json[lang].contact.pageContent = content.pageContent;
        };

        syncContact("en", contentEn);
        syncContact("hi", contentHi);

        await saveCmsPageData(filePath, pageSlug, json, updatedBy);

        // Keep SiteConfig (`configKey: "default"`) in sync with CMS contactInfo edits
        try {
          const enContact = json.en?.contact || {};
          const hiContact = json.hi?.contact || {};
          const existingConfig = await SiteConfig.findOne({ configKey: "default" }).lean();
          const enLocs: any[] = Array.isArray(enContact.locations) ? enContact.locations : [];
          const hiLocs: any[] = Array.isArray(hiContact.locations) ? hiContact.locations : [];
          const mergedLocations = enLocs.map((loc: any, idx: number) => {
            const hiMatch = hiLocs.find((h: any) => h.id === loc.id) || hiLocs[idx] || {};
            const prevMatch = (existingConfig?.locations || []).find((p: any) => p.id === loc.id) || {};
            return {
              id: loc.id || prevMatch.id || `loc-${idx + 1}`,
              labelEn: loc.label || prevMatch.labelEn || "",
              labelHi: hiMatch.label || prevMatch.labelHi || "",
              tagEn: loc.tag || prevMatch.tagEn || "",
              tagHi: hiMatch.tag || prevMatch.tagHi || "",
              addressEn: loc.address || prevMatch.addressEn || "",
              addressHi: hiMatch.address || prevMatch.addressHi || "",
              mapURL: loc.mapURL || prevMatch.mapURL || "",
              directMapURL: loc.directMapURL || prevMatch.directMapURL || "",
            };
          });

          await SiteConfig.findOneAndUpdate(
            { configKey: "default" },
            {
              $set: {
                ...(enContact.hospitalName ? { hospitalNameEn: enContact.hospitalName } : {}),
                ...(hiContact.hospitalName ? { hospitalNameHi: hiContact.hospitalName } : {}),
                ...(enContact.email ? { email: enContact.email } : {}),
                ...(enContact.phoneNumbers ? { phoneNumbers: enContact.phoneNumbers } : {}),
                ...(enContact.whatsapp ? { whatsapp: enContact.whatsapp } : {}),
                ...(enContact.socialUrls ? { socialUrls: enContact.socialUrls } : {}),
                ...(mergedLocations.length > 0 ? { locations: mergedLocations } : {}),
                updatedBy,
              },
            },
            { upsert: true }
          );
        } catch (scErr: any) {
          console.warn("[CMS-Sync] Failed to sync contactInfo back to SiteConfig:", scErr?.message || scErr);
        }

        try {
          revalidatePath("/contact");
          revalidatePath("/hi/contact");
          revalidatePath("/en/contact");
        } catch {}
        return { success: true, syncedFile: "site-config.json" };
      }
    }

    // 5. CANCER SURVIVORS
    if (pageSlug === "cancer-survivors") {
      const filePath = resolveCmsJsonPath("cancer-survivors/survivors.json");
      if (fs.existsSync(filePath)) {
        const json = JSON.parse(fs.readFileSync(filePath, "utf8"));

        const updateSurvivors = (lang: "en" | "hi", content: any) => {
          if (!json[lang] || !content) return;
          if (sectionKey.startsWith("story_")) {
            const storySlug = sectionKey.replace("story_", "");
            if (Array.isArray(json[lang].megaArray)) {
              const idx = json[lang].megaArray.findIndex((s: any) => s.slug === storySlug);
              if (idx !== -1) {
                json[lang].megaArray[idx] = { ...json[lang].megaArray[idx], ...content };
              } else {
                json[lang].megaArray.push({ slug: storySlug, ...content });
              }
            }
          } else {
            json[lang][sectionKey] = { ...(json[lang][sectionKey] || {}), ...content };
          }
        };

        updateSurvivors("en", contentEn);
        updateSurvivors("hi", contentHi);

        await saveCmsPageData(filePath, pageSlug, json, updatedBy);
        try {
          revalidatePath("/cancer-survivors/stories-of-hope");
        } catch {}
        return { success: true, syncedFile: "survivors.json" };
      }
    }

    // 6. CAREERS PAGE (Culture, Values, Departments)
    if (pageSlug === "careers-page") {
      const filePath = resolveCmsJsonPath("careers/careers-page.json");
      if (fs.existsSync(filePath)) {
        const json = JSON.parse(fs.readFileSync(filePath, "utf8"));

        const updateCareersPage = (lang: "en" | "hi", content: any) => {
          if (!json[lang] || !content) return;
          if (sectionKey === "intro") {
            json[lang] = { ...json[lang], ...content };
          } else {
            json[lang][sectionKey] = { ...(json[lang][sectionKey] || {}), ...content };
          }
        };

        updateCareersPage("en", contentEn);
        updateCareersPage("hi", contentHi);

        await saveCmsPageData(filePath, pageSlug, json, updatedBy);
        try {
          revalidatePath("/careers");
        } catch {}
        return { success: true, syncedFile: "careers-page.json" };
      }
    }

    // 7. CAREERS VACANCIES (Job Openings Array)
    if (pageSlug === "careers-vacancies") {
      await syncArrayBasedJson("careers/vacancies.json", sectionKey, contentEn, contentHi, ["/careers"], pageSlug, updatedBy);
      return { success: true, syncedFile: "vacancies.json" };
    }

    // 8. CANCER CARE (Programs Array)
    if (pageSlug === "cancer-care") {
      await syncArrayBasedJson("cancer-care/cancer-care.json", sectionKey, contentEn, contentHi, ["/cancer-care"], pageSlug, updatedBy);
      return { success: true, syncedFile: "cancer-care.json" };
    }

    // 9. INSTITUTE (Academics & Research Array)
    if (pageSlug === "institute") {
      await syncArrayBasedJson("institute/institute.json", sectionKey, contentEn, contentHi, [
        "/institute/overview",
        "/institute/vision",
      ], pageSlug, updatedBy);
      return { success: true, syncedFile: "institute.json" };
    }

    // 10. CANCER TYPES ENCYCLOPEDIA (34 Cancer Types Array)
    if (pageSlug === "cancer-types") {
      await syncArrayBasedJson("health-library/cancer-types.json", sectionKey, contentEn, contentHi, [
        "/health-library/types-of-cancer",
      ], pageSlug, updatedBy);
      return { success: true, syncedFile: "cancer-types.json" };
    }

    // 11. HEALTH FAQS (Category-based Object: general, beforeVisit, duringTreatment, afterTreatment)
    if (pageSlug === "health-faqs") {
      const filePath = resolveCmsJsonPath("health-library/faqs.json");
      if (fs.existsSync(filePath)) {
        const json = JSON.parse(fs.readFileSync(filePath, "utf8"));
        if (json.en) json.en[sectionKey] = { ...(json.en[sectionKey] || {}), ...contentEn };
        if (json.hi) json.hi[sectionKey] = { ...(json.hi[sectionKey] || {}), ...contentHi };
        await saveCmsPageData(filePath, pageSlug, json, updatedBy);
        try {
          revalidatePath("/health-library/faqs");
        } catch {}
        return { success: true, syncedFile: "faqs.json" };
      }
    }

    // 12. PATIENT EDUCATION (Guide-based Object: cancerPrevention, diagnosisAndStaging, etc.)
    if (pageSlug === "patient-education") {
      const filePath = resolveCmsJsonPath("health-library/patient-education.json");
      if (fs.existsSync(filePath)) {
        const json = JSON.parse(fs.readFileSync(filePath, "utf8"));
        if (json.en) json.en[sectionKey] = { ...(json.en[sectionKey] || {}), ...contentEn };
        if (json.hi) json.hi[sectionKey] = { ...(json.hi[sectionKey] || {}), ...contentHi };
        await saveCmsPageData(filePath, pageSlug, json, updatedBy);
        try {
          revalidatePath("/health-library/patient-education");
        } catch {}
        return { success: true, syncedFile: "patient-education.json" };
      }
    }

    // 13. ADMINISTRATIVE SERVICES (admissionDischarge, medicalRecords)
    if (pageSlug === "administrative-services") {
      const filePath = resolveCmsJsonPath("services/administrative-services.json");
      if (fs.existsSync(filePath)) {
        const json = JSON.parse(fs.readFileSync(filePath, "utf8"));
        if (json.en) json.en[sectionKey] = { ...(json.en[sectionKey] || {}), ...contentEn };
        if (json.hi) json.hi[sectionKey] = { ...(json.hi[sectionKey] || {}), ...contentHi };
        await saveCmsPageData(filePath, pageSlug, json, updatedBy);
        try {
          revalidatePath("/services/administrative-services");
        } catch {}
        return { success: true, syncedFile: "administrative-services.json" };
      }
    }

    // 14. PATIENT CARE (secondOpinion, emergencyCare, inPatient, outPatient, healthChecks)
    if (pageSlug === "patient-care") {
      const filePath = resolveCmsJsonPath("services/patient-care.json");
      if (fs.existsSync(filePath)) {
        const json = JSON.parse(fs.readFileSync(filePath, "utf8"));
        if (json.en) json.en[sectionKey] = { ...(json.en[sectionKey] || {}), ...contentEn };
        if (json.hi) json.hi[sectionKey] = { ...(json.hi[sectionKey] || {}), ...contentHi };
        await saveCmsPageData(filePath, pageSlug, json, updatedBy);
        try {
          revalidatePath("/patient-care");
        } catch {}
        return { success: true, syncedFile: "patient-care.json" };
      }
    }

    // 15. SPECIALIZED SERVICES (header, emergencyBanner, services[unitKey])
    if (pageSlug === "specialized-services") {
      const filePath = resolveCmsJsonPath("services/specialized-services.json");
      if (fs.existsSync(filePath)) {
        const json = JSON.parse(fs.readFileSync(filePath, "utf8"));

        const updateSpecialized = (lang: "en" | "hi", content: any) => {
          if (!json[lang] || !content) return;
          if (sectionKey === "header") {
            if (content.header) json[lang].header = { ...(json[lang].header || {}), ...content.header };
            if (content.emergencyBanner) {
              json[lang].emergencyBanner = { ...(json[lang].emergencyBanner || {}), ...content.emergencyBanner };
            }
            if (content.sections) {
              json[lang].sections = { ...(json[lang].sections || {}), ...content.sections };
            }
          } else if (sectionKey.startsWith("service_")) {
            const unitKey = sectionKey.replace("service_", "");
            if (!json[lang].services) json[lang].services = {};
            json[lang].services[unitKey] = { ...(json[lang].services[unitKey] || {}), ...content };
          } else {
            if (!json[lang].services) json[lang].services = {};
            json[lang].services[sectionKey] = { ...(json[lang].services[sectionKey] || {}), ...content };
          }
        };

        updateSpecialized("en", contentEn);
        updateSpecialized("hi", contentHi);

        await saveCmsPageData(filePath, pageSlug, json, updatedBy);
        try {
          revalidatePath("/services/specialized-services");
        } catch {}
        return { success: true, syncedFile: "specialized-services.json" };
      }
    }

    // 16. SUPPORT SERVICES (services array + overview object)
    if (pageSlug === "support-services") {
      const filePath = resolveCmsJsonPath("services/support-services.json");
      if (fs.existsSync(filePath)) {
        const json = JSON.parse(fs.readFileSync(filePath, "utf8"));
        if (sectionKey === "overview") {
          if (json.en) json.en.overview = { ...(json.en.overview || {}), ...contentEn };
          if (json.hi) json.hi.overview = { ...(json.hi.overview || {}), ...contentHi };
          await saveCmsPageData(filePath, pageSlug, json, updatedBy);
        } else {
          await syncArrayBasedJson(
            "services/support-services.json",
            sectionKey,
            contentEn,
            contentHi,
            ["/services/support-services"],
            pageSlug,
            updatedBy
          );
        }
        return { success: true, syncedFile: "support-services.json" };
      }
    }

    // 17. TPA INSURANCE (hero, overview, steps, ayushmanBharat, support, partnersSection)
    if (pageSlug === "tpa-insurance") {
      const filePath = resolveCmsJsonPath("services/tpa-insurance.json");
      if (fs.existsSync(filePath)) {
        const json = JSON.parse(fs.readFileSync(filePath, "utf8"));
        if (json.en) json.en[sectionKey] = { ...(json.en[sectionKey] || {}), ...contentEn };
        if (json.hi) json.hi[sectionKey] = { ...(json.hi[sectionKey] || {}), ...contentHi };
        await saveCmsPageData(filePath, pageSlug, json, updatedBy);
        try {
          revalidatePath("/patient-care/insurance");
        } catch {}
        return { success: true, syncedFile: "tpa-insurance.json" };
      }
    }

    return { success: true };
  } catch (err: any) {
    console.error("Error in syncPageBlockToNormJson:", err);
    return { success: false, error: err.message };
  }
}

/**
 * Removes a block or array item from the corresponding disk JSON file and syncs with MongoDB.
 */
export async function removePageBlockFromNormJson(
  pageSlug: string,
  sectionKey: string,
  updatedBy = "admin"
): Promise<{ success: boolean; syncedFile?: string }> {
  try {
    if (pageSlug === "careers-vacancies") {
      const filePath = resolveCmsJsonPath("careers/vacancies.json");
      if (fs.existsSync(filePath)) {
        const json = JSON.parse(fs.readFileSync(filePath, "utf8"));
        if (Array.isArray(json.en)) {
          json.en = json.en.filter((it: any) => it.id !== sectionKey && it.slug !== sectionKey);
        }
        if (Array.isArray(json.hi)) {
          json.hi = json.hi.filter((it: any) => it.id !== sectionKey && it.slug !== sectionKey);
        }
        await saveCmsPageData(filePath, pageSlug, json, updatedBy);
        try {
          revalidatePath("/careers");
        } catch {}
        return { success: true, syncedFile: "vacancies.json" };
      }
    }

    if (pageSlug === "cancer-care") {
      const filePath = resolveCmsJsonPath("cancer-care/cancer-care.json");
      if (fs.existsSync(filePath)) {
        const json = JSON.parse(fs.readFileSync(filePath, "utf8"));
        if (Array.isArray(json.en)) {
          json.en = json.en.filter((it: any) => it.slug !== sectionKey);
        }
        if (Array.isArray(json.hi)) {
          json.hi = json.hi.filter((it: any) => it.slug !== sectionKey);
        }
        await saveCmsPageData(filePath, pageSlug, json, updatedBy);
        try {
          revalidatePath("/cancer-care");
        } catch {}
        return { success: true, syncedFile: "cancer-care.json" };
      }
    }

    if (pageSlug === "cancer-types") {
      const filePath = resolveCmsJsonPath("health-library/cancer-types.json");
      if (fs.existsSync(filePath)) {
        const json = JSON.parse(fs.readFileSync(filePath, "utf8"));
        if (Array.isArray(json.en)) {
          json.en = json.en.filter((it: any) => it.slug !== sectionKey && it.typeName !== sectionKey);
        }
        if (Array.isArray(json.hi)) {
          json.hi = json.hi.filter((it: any) => it.slug !== sectionKey && it.typeName !== sectionKey);
        }
        await saveCmsPageData(filePath, pageSlug, json, updatedBy);
        try {
          revalidatePath("/health-library/types-of-cancer");
        } catch {}
        return { success: true, syncedFile: "cancer-types.json" };
      }
    }

    if (pageSlug === "cancer-survivors" && sectionKey.startsWith("story_")) {
      const storySlug = sectionKey.replace("story_", "");
      const filePath = resolveCmsJsonPath("cancer-survivors/survivors.json");
      if (fs.existsSync(filePath)) {
        const json = JSON.parse(fs.readFileSync(filePath, "utf8"));
        if (Array.isArray(json.en?.megaArray)) {
          json.en.megaArray = json.en.megaArray.filter((it: any) => it.slug !== storySlug);
        }
        if (Array.isArray(json.hi?.megaArray)) {
          json.hi.megaArray = json.hi.megaArray.filter((it: any) => it.slug !== storySlug);
        }
        await saveCmsPageData(filePath, pageSlug, json, updatedBy);
        try {
          revalidatePath("/cancer-survivors/stories-of-hope");
        } catch {}
        return { success: true, syncedFile: "survivors.json" };
      }
    }

    return { success: true };
  } catch (err) {
    console.error("Error in removePageBlockFromNormJson:", err);
    return { success: false };
  }
}
