import fs from "fs";
import path from "path";
import { revalidatePath } from "next/cache";

const CMS_JSON_DIR = path.join(process.cwd(), "data", "norm", "cms-json");

/**
 * Synchronizes PageBlock updates directly into the corresponding cms-json file on disk.
 * Supports:
 * - "home" -> home.json (hero, floatingBar, specialties, ayushmanBharat, hospitalHighlights, galleryMarquee, faqs)
 * - "the-synergy-story" -> the-synergy-story.json (ourMission, ourVision, ourExcellence, ourLeaders, restSections)
 * - "centers" / "peripheral-opd" -> centers.json (ui)
 * - "contact" -> site-config.json (contact)
 */
export async function syncPageBlockToNormJson(
  pageSlug: string,
  sectionKey: string,
  contentEn: any,
  contentHi: any
): Promise<{ success: boolean; syncedFile?: string }> {
  try {
    if (pageSlug === "home") {
      const filePath = path.join(CMS_JSON_DIR, "home.json");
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
            if (content.badge) json[lang].hero.badge = content.badge;
          } else if (sectionKey === "floatingBar") {
            if (!json[lang].floatingBar) json[lang].floatingBar = {};
            if (content.bookAppointment) json[lang].floatingBar.bookAppointment = content.bookAppointment;
            if (content.hospitals) json[lang].floatingBar.hospitals = content.hospitals;
            if (content.callUs) json[lang].floatingBar.callUs = content.callUs;
            if (content.whatsapp) json[lang].floatingBar.whatsapp = content.whatsapp;
            if (content.search) json[lang].floatingBar.search = content.search;
          } else if (sectionKey === "specialties") {
            if (!json[lang].specialties) json[lang].specialties = {};
            if (content.title) json[lang].specialties.title = content.title;
            if (content.description || content.subtitle) {
              json[lang].specialties.description = content.description || content.subtitle;
            }
            if (content.viewAllLabel) json[lang].specialties.viewAllLabel = content.viewAllLabel;
            if (content.topSpecialitiesLabel) json[lang].specialties.topSpecialitiesLabel = content.topSpecialitiesLabel;
            if (Array.isArray(content.items)) json[lang].specialties.items = content.items;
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
            if (content.benefits) json[lang].ayushmanBharat.benefits = content.benefits;
            if (content.getCovered) json[lang].ayushmanBharat.getCovered = content.getCovered;
          } else if (sectionKey === "hospitalHighlights" || sectionKey === "stats") {
            if (!json[lang].hospitalHighlights) json[lang].hospitalHighlights = {};
            if (content.title) json[lang].hospitalHighlights.title = content.title;
            if (content.description) json[lang].hospitalHighlights.description = content.description;
            if (Array.isArray(content.items)) json[lang].hospitalHighlights.items = content.items;
          } else if (sectionKey === "galleryMarquee" || sectionKey === "gallery") {
            if (!json[lang].galleryMarquee) json[lang].galleryMarquee = {};
            if (content.title) json[lang].galleryMarquee.title = content.title;
            if (content.subtitle) json[lang].galleryMarquee.subtitle = content.subtitle;
            if (content.viewMore) json[lang].galleryMarquee.viewMore = content.viewMore;
            if (Array.isArray(content.items)) json[lang].galleryMarquee.items = content.items;
          } else if (sectionKey === "faqs") {
            if (!json[lang].faqs) json[lang].faqs = {};
            if (content.title) json[lang].faqs.title = content.title;
            if (content.subtitle) json[lang].faqs.subtitle = content.subtitle;
            if (Array.isArray(content.items)) {
              json[lang].faqs.items = content.items.map((item: any, idx: number) => ({
                id: item.id || `faq-${idx + 1}`,
                question: item.question || item.q || "",
                answer: item.answer || item.a || "",
              }));
            }
          }
        };

        syncLang("en", contentEn);
        syncLang("hi", contentHi);

        fs.writeFileSync(filePath, JSON.stringify(json, null, 2), "utf8");
        revalidatePath("/");
        revalidatePath("/hi");
        return { success: true, syncedFile: "home.json" };
      }
    }

    if (pageSlug === "the-synergy-story") {
      const filePath = path.join(CMS_JSON_DIR, "the-synergy-story.json");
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
            if (!json[lang].restSections.accolades) json[lang].restSections.accolades = {};
            if (content.badge) json[lang].restSections.accolades.badge = content.badge;
            if (content.title) json[lang].restSections.accolades.title = content.title;
            if (content.description) json[lang].restSections.accolades.description = content.description;
            if (Array.isArray(content.items)) json[lang].restSections.accolades.items = content.items;
          } else if (sectionKey === "timeline" || sectionKey === "restSections_timeline") {
            if (!json[lang].restSections) json[lang].restSections = {};
            if (!json[lang].restSections.timeline) json[lang].restSections.timeline = {};
            if (content.badge) json[lang].restSections.timeline.badge = content.badge;
            if (content.title) json[lang].restSections.timeline.title = content.title;
            if (content.description) json[lang].restSections.timeline.description = content.description;
            if (Array.isArray(content.items)) json[lang].restSections.timeline.items = content.items;
          }
        };

        syncLang("en", contentEn);
        syncLang("hi", contentHi);

        fs.writeFileSync(filePath, JSON.stringify(json, null, 2), "utf8");
        revalidatePath("/the-synergy-story");
        revalidatePath("/hi/the-synergy-story");
        return { success: true, syncedFile: "the-synergy-story.json" };
      }
    }

    if (pageSlug === "centers" || pageSlug === "peripheral-opd") {
      const filePath = path.join(CMS_JSON_DIR, "centers.json");
      if (fs.existsSync(filePath)) {
        const json = JSON.parse(fs.readFileSync(filePath, "utf8"));

        if (json.en?.ui) {
          if (contentEn.title) json.en.ui.ourCentres = contentEn.title;
          if (contentEn.subtitle) json.en.ui.careWhereItMatters = contentEn.subtitle;
          if (contentEn.description) json.en.ui.centresIntro = contentEn.description;
        }
        if (json.hi?.ui) {
          if (contentHi.title) json.hi.ui.ourCentres = contentHi.title;
          if (contentHi.subtitle) json.hi.ui.careWhereItMatters = contentHi.subtitle;
          if (contentHi.description) json.hi.ui.centresIntro = contentHi.description;
        }

        fs.writeFileSync(filePath, JSON.stringify(json, null, 2), "utf8");
        revalidatePath("/peripheral-opd");
        revalidatePath("/hi/peripheral-opd");
        revalidatePath("/centers/network");
        revalidatePath("/hi/centers/network");
        return { success: true, syncedFile: "centers.json" };
      }
    }

    if (pageSlug === "contact") {
      const filePath = path.join(CMS_JSON_DIR, "site-config.json");
      if (fs.existsSync(filePath)) {
        const json = JSON.parse(fs.readFileSync(filePath, "utf8"));

        const syncContact = (lang: "en" | "hi", content: any) => {
          if (!json[lang] || !content) return;
          if (!json[lang].contact) json[lang].contact = {};
          if (content.hospitalName) json[lang].contact.hospitalName = content.hospitalName;
          if (content.email) json[lang].contact.email = content.email;
          if (content.emergencyPhone) json[lang].contact.emergencyPhone = content.emergencyPhone;
          if (content.phoneNumbers && Array.isArray(content.phoneNumbers)) {
            json[lang].contact.phoneNumbers = content.phoneNumbers;
          }
          if (content.whatsapp) json[lang].contact.whatsapp = content.whatsapp;
        };

        syncContact("en", contentEn);
        syncContact("hi", contentHi);

        fs.writeFileSync(filePath, JSON.stringify(json, null, 2), "utf8");
        revalidatePath("/contact");
        revalidatePath("/hi/contact");
        return { success: true, syncedFile: "site-config.json" };
      }
    }

    return { success: true };
  } catch (err) {
    console.error("Error in syncPageBlockToNormJson:", err);
    return { success: false };
  }
}
