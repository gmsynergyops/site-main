import fs from "fs";
import { connectDB } from "@shared/lib/mongodb";
import { SiteConfig } from "@features/site-config/models/SiteConfig";
import { PageBlock } from "@features/cms/models/PageBlock";
import { syncPageToMongoCms } from "@features/cms/lib/cms-page-sync";
import { revalidatePath } from "next/cache";

/**
 * Seed JSON lives with its module: features/site-config/data/cms-json/site-config.json
 */
const SITE_CONFIG_JSON_PATH = "features/site-config/data/cms-json/site-config.json";

/**
 * Synchronizes MongoDB SiteConfig directly into features/site-config/data/cms-json/site-config.json
 * Preserves all navbar links, pageContent sections, and terms/privacy texts.
 */
export async function syncSiteConfigToNormJson(): Promise<{ success: boolean; config?: any }> {
  try {
    await connectDB();

    const config = await SiteConfig.findOne({ configKey: "default" }).lean();
    if (!config) {
      return { success: false };
    }

    if (!fs.existsSync(SITE_CONFIG_JSON_PATH)) {
      console.error("site-config.json not found at:", SITE_CONFIG_JSON_PATH);
      return { success: false };
    }

    const currentData = JSON.parse(fs.readFileSync(SITE_CONFIG_JSON_PATH, "utf8"));

    // 1. Update English Contact
    if (currentData.en?.contact) {
      currentData.en.contact.hospitalName = config.hospitalNameEn || currentData.en.contact.hospitalName;
      currentData.en.contact.email = config.email || currentData.en.contact.email;
      currentData.en.contact.phoneNumbers = {
        ...currentData.en.contact.phoneNumbers,
        ...config.phoneNumbers,
      };
      currentData.en.contact.whatsapp = {
        ...currentData.en.contact.whatsapp,
        ...config.whatsapp,
      };
      currentData.en.contact.socialUrls = {
        ...currentData.en.contact.socialUrls,
        ...config.socialUrls,
      };

      // Sync socialLinks URLs
      if (Array.isArray(currentData.en.contact.socialLinks)) {
        currentData.en.contact.socialLinks = currentData.en.contact.socialLinks.map((item: any) => {
          if (item.name === "Instagram" && config.socialUrls?.instagram) {
            return { ...item, url: config.socialUrls.instagram };
          }
          if (item.name === "YouTube" && config.socialUrls?.youtube) {
            return { ...item, url: config.socialUrls.youtube };
          }
          if (item.name === "Facebook" && config.socialUrls?.facebook) {
            return { ...item, url: config.socialUrls.facebook };
          }
          if (item.name === "WhatsApp" && config.whatsapp?.url) {
            return { ...item, url: config.whatsapp.url };
          }
          if (item.name === "Email" && config.email) {
            return { ...item, url: `mailto:${config.email}` };
          }
          return item;
        });
      }

      // Sync locations (main-hospital & cancer-care)
      if (Array.isArray(config.locations) && config.locations.length > 0) {
        currentData.en.contact.locations = currentData.en.contact.locations.map((loc: any) => {
          const match = config.locations.find((l: any) => l.id === loc.id);
          if (match) {
            return {
              ...loc,
              label: match.labelEn || loc.label,
              tag: match.tagEn || loc.tag,
              address: match.addressEn || loc.address,
              mapURL: match.mapURL || loc.mapURL,
              directMapURL: match.directMapURL || loc.directMapURL,
            };
          }
          return loc;
        });
      }

      // Announcement Bar
      currentData.en.announcementBar = config.announcementBar
        ? {
            enabled: config.announcementBar.enabled,
            badge: config.announcementBar.badgeEn,
            text: config.announcementBar.textEn,
            link: config.announcementBar.link,
          }
        : currentData.en.announcementBar;
    }

    if (currentData.en?.footer && config.footerCopyrightEn) {
      currentData.en.footer.copyright = config.footerCopyrightEn;
    }

    // 2. Update Hindi Contact
    if (currentData.hi?.contact) {
      currentData.hi.contact.hospitalName = config.hospitalNameHi || currentData.hi.contact.hospitalName;
      currentData.hi.contact.email = config.email || currentData.hi.contact.email;
      currentData.hi.contact.phoneNumbers = {
        ...currentData.hi.contact.phoneNumbers,
        ...config.phoneNumbers,
      };
      currentData.hi.contact.whatsapp = {
        ...currentData.hi.contact.whatsapp,
        ...config.whatsapp,
      };
      currentData.hi.contact.socialUrls = {
        ...currentData.hi.contact.socialUrls,
        ...config.socialUrls,
      };

      // Sync socialLinks URLs in Hindi
      if (Array.isArray(currentData.hi.contact.socialLinks)) {
        currentData.hi.contact.socialLinks = currentData.hi.contact.socialLinks.map((item: any) => {
          if (item.name === "Instagram" && config.socialUrls?.instagram) {
            return { ...item, url: config.socialUrls.instagram };
          }
          if (item.name === "YouTube" && config.socialUrls?.youtube) {
            return { ...item, url: config.socialUrls.youtube };
          }
          if (item.name === "Facebook" && config.socialUrls?.facebook) {
            return { ...item, url: config.socialUrls.facebook };
          }
          if (item.name === "WhatsApp" && config.whatsapp?.url) {
            return { ...item, url: config.whatsapp.url };
          }
          if (item.name === "Email" && config.email) {
            return { ...item, url: `mailto:${config.email}` };
          }
          return item;
        });
      }

      // Sync locations (main-hospital & cancer-care)
      if (Array.isArray(config.locations) && config.locations.length > 0) {
        currentData.hi.contact.locations = currentData.hi.contact.locations.map((loc: any) => {
          const match = config.locations.find((l: any) => l.id === loc.id);
          if (match) {
            return {
              ...loc,
              label: match.labelHi || loc.label,
              tag: match.tagHi || loc.tag,
              address: match.addressHi || loc.address,
              mapURL: match.mapURL || loc.mapURL,
              directMapURL: match.directMapURL || loc.directMapURL,
            };
          }
          return loc;
        });
      }

      // Announcement Bar
      currentData.hi.announcementBar = config.announcementBar
        ? {
            enabled: config.announcementBar.enabled,
            badge: config.announcementBar.badgeHi,
            text: config.announcementBar.textHi,
            link: config.announcementBar.link,
          }
        : currentData.hi.announcementBar;
    }

    if (currentData.hi?.footer && config.footerCopyrightHi) {
      currentData.hi.footer.copyright = config.footerCopyrightHi;
    }

    fs.writeFileSync(SITE_CONFIG_JSON_PATH, JSON.stringify(currentData, null, 2), "utf8");

    // Keep CMS (`contact-cms` & `PageBlock` for contactInfo) in sync with SiteConfig
    await syncPageToMongoCms("contact", currentData, "site-config");
    await PageBlock.findOneAndUpdate(
      { pageSlug: "contact", sectionKey: "contactInfo" },
      {
        $set: {
          contentEn: currentData.en?.contact || {},
          contentHi: currentData.hi?.contact || {},
          updatedBy: "site-config",
        },
      },
      { upsert: true }
    );

    try {
      revalidatePath("/", "layout");
      revalidatePath("/contact");
      revalidatePath("/en/contact");
      revalidatePath("/hi/contact");
    } catch {
      // Revalidation errors are non-critical during static script calls
    }

    return { success: true, config };
  } catch (err) {
    console.error("Failed to sync site config data:", err);
    return { success: false };
  }
}
