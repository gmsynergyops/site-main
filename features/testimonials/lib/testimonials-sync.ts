import fs from "fs";
import { Testimonial } from "@features/testimonials/models/Testimonial";
import { revalidatePath } from "next/cache";

/**
 * Seed JSON lives with its module: features/testimonials/data/cms-json/testimonials.json
 */
const TESTIMONIALS_JSON_PATH = "features/testimonials/data/cms-json/testimonials.json";

/**
 * Synchronizes MongoDB Testimonial records directly into features/testimonials/data/cms-json/testimonials.json
 * so all public frontend components using useTestimonialsData() update immediately.
 */
export async function syncTestimonialsToNormJson(): Promise<boolean> {
  try {
    if (!fs.existsSync(TESTIMONIALS_JSON_PATH)) return false;

    const list = await Testimonial.find({ isActive: true })
      .sort({ order: 1, createdAt: -1 })
      .lean();

    const raw = JSON.parse(fs.readFileSync(TESTIMONIALS_JSON_PATH, "utf8"));

    const enItems = list.map((t: any, idx: number) => ({
      id: t._id?.toString() || `t-${idx + 1}`,
      type: t.type || "written",
      name: t.patientNameEn || t.nameEn || "",
      title: t.treatmentEn || t.titleEn || t.videoTitleEn || "",
      category: t.locationEn || "Patient Story",
      description: t.storyEn || t.descriptionEn || t.videoTitleEn || "",
      image: t.image || "/fallback-image.webp",
      videoUrl: t.videoUrl || "",
    }));

    const hiItems = list.map((t: any, idx: number) => ({
      id: t._id?.toString() || `t-${idx + 1}`,
      type: t.type || "written",
      name: t.patientNameHi || t.patientNameEn || "",
      title: t.treatmentHi || t.treatmentEn || t.videoTitleHi || "",
      category: t.locationHi || t.locationEn || "मरीज का अनुभव",
      description: t.storyHi || t.storyEn || t.videoTitleHi || "",
      image: t.image || "/fallback-image.webp",
      videoUrl: t.videoUrl || "",
    }));

    raw.en = {
      ...(raw.en || {}),
      items: enItems,
    };

    raw.hi = {
      ...(raw.hi || {}),
      items: hiItems,
    };

    fs.writeFileSync(TESTIMONIALS_JSON_PATH, JSON.stringify(raw, null, 2), "utf8");

    try {
      revalidatePath("/");
      revalidatePath("/hi");
      revalidatePath("/cancer-survivors/stories-of-hope");
      revalidatePath("/hi/cancer-survivors/stories-of-hope");
    } catch {
      // Ignored
    }

    return true;
  } catch (err) {
    console.error("Failed to sync testimonials to norm json:", err);
    return false;
  }
}
