import { connectDB } from "@shared/lib/mongodb";
import { PageBlock } from "@features/cms/models/PageBlock";
import { SiteNavigation } from "@features/navigation/models/SiteNavigation";
import { Department } from "@features/departments/models/Department";
import { Doctor } from "@features/doctors/models/Doctor";
import fs from "fs";
import path from "path";

/**
 * Resilient helper to fetch published page content for a given pageSlug and locale ("en" | "hi").
 * Falls back to static JSON if MongoDB is unavailable or data is not yet seeded.
 */
export async function getPageContent(
  pageSlug: string,
  locale: "en" | "hi" = "en"
): Promise<Record<string, any>> {
  try {
    await connectDB();
    const blocks = await PageBlock.find({
      pageSlug,
      status: "published",
    })
      .sort({ order: 1 })
      .lean();

    if (blocks && blocks.length > 0) {
      const merged: Record<string, any> = {};
      for (const block of blocks) {
        const content = locale === "hi" ? block.contentHi : block.contentEn;
        merged[block.sectionKey] = content || {};
      }
      return merged;
    }
  } catch (err) {
    console.warn(`[CMS] Failed to read PageBlocks from DB for "${pageSlug}":`, err);
  }

  // Graceful fallback to messages JSON
  try {
    const jsonPath = path.join(process.cwd(), "shared", "data", "messages", `${locale}.json`);
    if (fs.existsSync(jsonPath)) {
      const raw = fs.readFileSync(jsonPath, "utf-8");
      const parsed = JSON.parse(raw);
      return parsed[pageSlug] || {};
    }
  } catch (e) {
    // Ignore fallback errors
  }

  return {};
}

/**
 * Fetch live SiteNavigation data (Navbar & Footer).
 */
export async function getSiteNavigation(locale: "en" | "hi" = "en") {
  try {
    await connectDB();
    const nav = await SiteNavigation.findOne({ key: "main" }).lean();
    if (nav) {
      return nav;
    }
  } catch (err) {
    console.warn("[CMS] Failed to fetch SiteNavigation:", err);
  }
  return null;
}

/**
 * Fetch active Departments.
 */
export async function getPublishedDepartments() {
  try {
    await connectDB();
    const depts = await Department.find({ isActive: true })
      .sort({ order: 1, nameEn: 1 })
      .lean();
    return depts;
  } catch (err) {
    console.warn("[CMS] Failed to fetch Departments:", err);
    return [];
  }
}

/**
 * Fetch active Doctors.
 */
export async function getPublishedDoctors() {
  try {
    await connectDB();
    const docs = await Doctor.find({ isActive: true })
      .sort({ isSenior: -1, order: 1, nameEn: 1 })
      .lean();
    return docs;
  } catch (err) {
    console.warn("[CMS] Failed to fetch Doctors:", err);
    return [];
  }
}
