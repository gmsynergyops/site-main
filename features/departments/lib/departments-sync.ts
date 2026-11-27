import fs from "fs";
import { Department } from "@features/departments/models/Department";
import { revalidatePath } from "next/cache";

/**
 * Seed JSON lives with its module: features/departments/data/cms-json/departments.json
 */
const DEPTS_JSON_PATH = "features/departments/data/cms-json/departments.json";
const SUPPORT_JSON_PATH = "features/services/data/cms-json/support-services.json";

/**
 * Synchronizes MongoDB Department updates directly into features/departments/data/cms-json/departments.json
 * and features/services/data/cms-json/support-services.json
 * so all public frontend services components using useDepartmentsData() and useSupportServicesData() update instantly.
 */
export async function syncDepartmentsToNormJson(): Promise<boolean> {
  try {
    if (!fs.existsSync(DEPTS_JSON_PATH)) return false;

    const list = await Department.find({
      isActive: { $ne: false },
      // Dedicated Medical Service pages (administrative / patient-care /
      // tpa-insurance / specialized) render directly from the Department
      // collection and must not pollute the services listing JSON.
      pageType: { $nin: ["administrative", "patient-care", "tpa-insurance", "specialized"] },
    })
      .sort({ order: 1, nameEn: 1 })
      .lean();

    const raw = JSON.parse(fs.readFileSync(DEPTS_JSON_PATH, "utf8"));
    if (!raw.en) raw.en = {};
    if (!raw.hi) raw.hi = {};

    // Map each department to the norm schema
    raw.en.departments = list.map((d: any, idx: number) => ({
      id: d.slug,
      slug: d.slug,
      index: d.order || idx + 1,
      order: d.order || idx + 1,
      name: d.nameEn,
      heroImage: d.heroImage || "",
      bannerImage: d.bannerImage || "",
      bannerImageMobile: d.bannerImageMobile || "",
      heroTitle: d.heroTitleEn || "",
      heroSubtitle: d.heroSubtitleEn || "",
      category: d.category || "clinical",
      icon: d.icon || "Stethoscope",
      isFeatured: Boolean(d.isFeatured),
      isActive: d.isActive !== false,
      themeBgClass: d.themeBgClass || "",
      supportService: d.supportService || null,
      overview: {
        title: d.overview?.titleEn || "Overview",
        description: d.overview?.descriptionEn || [],
        additionalSections: (d.overview?.additionalSections || []).map((s: any) => ({
          title: s.titleEn,
          items: s.itemsEn || [],
        })),
      },
      treatments: {
        title: d.treatments?.titleEn || "Treatments & Procedures",
        items: (d.treatments?.items || []).map((t: any) => ({
          title: t.titleEn,
          description: t.descriptionEn,
        })),
      },
      stats: {
        title: d.stats?.titleEn || "Highlights",
        items: (d.stats?.items || []).map((st: any) => ({
          value: st.value,
          label: st.labelEn,
        })),
      },
      team: {
        title: d.team?.titleEn || "Meet Our Specialists",
        members: (d.team?.members || []).map((m: any) => ({
          name: m.nameEn,
          role: m.roleEn,
          credentials: m.credentialsEn,
          specialty: m.specialtyEn,
          image: m.image,
        })),
      },
      facilities: {
        title: d.facilities?.titleEn || "Advanced Facilities",
        description: d.facilities?.descriptionEn || "",
        features: d.facilities?.featuresEn || [],
        image: d.facilities?.image || "",
      },
      research: {
        title: d.research?.titleEn || "Research & Innovations",
        items: (d.research?.items || []).map((r: any) => ({
          title: r.titleEn,
          content: r.contentEn,
          icon: r.icon || "flask",
        })),
      },
      testimonials: {
        title: d.testimonials?.titleEn || "Patient Experiences",
        items: (d.testimonials?.items || []).map((t: any) => ({
          quote: t.quoteEn,
          author: t.authorEn,
          image: t.image || "/fallback-image.webp",
        })),
      },
      cta: {
        title: d.cta?.titleEn || "Book an Appointment",
        subtitle: d.cta?.subtitleEn || "",
        buttons: [{ text: d.cta?.buttonTextEn || "Book Appointment", href: "/book-appointment" }],
      },
    }));

    raw.hi.departments = list.map((d: any, idx: number) => ({
      id: d.slug,
      slug: d.slug,
      index: d.order || idx + 1,
      order: d.order || idx + 1,
      name: d.nameHi || d.nameEn,
      heroImage: d.heroImage || "",
      bannerImage: d.bannerImage || "",
      bannerImageMobile: d.bannerImageMobile || "",
      heroTitle: d.heroTitleHi || d.heroTitleEn || "",
      heroSubtitle: d.heroSubtitleHi || d.heroSubtitleEn || "",
      category: d.category || "clinical",
      icon: d.icon || "Stethoscope",
      isFeatured: Boolean(d.isFeatured),
      isActive: d.isActive !== false,
      themeBgClass: d.themeBgClass || "",
      supportService: d.supportService || null,
      overview: {
        title: d.overview?.titleHi || "अवलोकन",
        description: d.overview?.descriptionHi || d.overview?.descriptionEn || [],
        additionalSections: (d.overview?.additionalSections || []).map((s: any) => ({
          title: s.titleHi || s.titleEn,
          items: s.itemsHi || s.itemsEn || [],
        })),
      },
      treatments: {
        title: d.treatments?.titleHi || "उपचार एवं प्रक्रियाएं",
        items: (d.treatments?.items || []).map((t: any) => ({
          title: t.titleHi || t.titleEn,
          description: t.descriptionHi || t.descriptionEn,
        })),
      },
      stats: {
        title: d.stats?.titleHi || "प्रमुख उपलब्धियां",
        items: (d.stats?.items || []).map((st: any) => ({
          value: st.value,
          label: st.labelHi || st.labelEn,
        })),
      },
      team: {
        title: d.team?.titleHi || "हमारे विशेषज्ञ",
        members: (d.team?.members || []).map((m: any) => ({
          name: m.nameHi || m.nameEn,
          role: m.roleHi || m.roleEn,
          credentials: m.credentialsHi || m.credentialsEn,
          specialty: m.specialtyHi || m.specialtyEn,
          image: m.image,
        })),
      },
      facilities: {
        title: d.facilities?.titleHi || "उन्नत सुविधाएं",
        description: d.facilities?.descriptionHi || d.facilities?.descriptionEn || "",
        features: d.facilities?.featuresHi || d.facilities?.featuresEn || [],
        image: d.facilities?.image || "",
      },
      research: {
        title: d.research?.titleHi || d.research?.titleEn || "अनुसंधान एवं नवाचार",
        items: (d.research?.items || []).map((r: any) => ({
          title: r.titleHi || r.titleEn,
          content: r.contentHi || r.contentEn,
          icon: r.icon || "flask",
        })),
      },
      testimonials: {
        title: d.testimonials?.titleHi || d.testimonials?.titleEn || "मरीज के अनुभव",
        items: (d.testimonials?.items || []).map((t: any) => ({
          quote: t.quoteHi || t.quoteEn,
          author: t.authorHi || t.authorEn,
          image: t.image || "/fallback-image.webp",
        })),
      },
      cta: {
        title: d.cta?.titleHi || "अपॉइंटमेंट बुक करें",
        subtitle: d.cta?.subtitleHi || "",
        buttons: [{ text: d.cta?.buttonTextHi || "अपॉइंटमेंट बुक करें", href: "/book-appointment" }],
      },
    }));

    fs.writeFileSync(DEPTS_JSON_PATH, JSON.stringify(raw, null, 2), "utf8");

    // 2. Synchronize any Support Services into support-services.json
    if (fs.existsSync(SUPPORT_JSON_PATH)) {
      try {
        const supportRaw = JSON.parse(fs.readFileSync(SUPPORT_JSON_PATH, "utf8"));
        if (!supportRaw.en) supportRaw.en = { services: [] };
        if (!supportRaw.hi) supportRaw.hi = { services: [] };

        const supportDepts = list.filter((d: any) => d.category === "support" && d.supportService);

        for (const sd of supportDepts) {
          const sData = sd.supportService;
          if (!sData) continue;

          const enService = {
            id: sd.slug,
            slug: sd.slug,
            heroImage: sd.heroImage || sd.bannerImage || "",
            title: sData.cta?.titleEn || sd.heroTitleEn || sd.nameEn,
            description: sd.heroSubtitleEn || sd.shortDescriptionEn || "",
            services: (sData.services || []).map((s: any, idx: number) => ({
              id: s.id || `s-${idx + 1}`,
              title: s.titleEn || "",
              description: s.descriptionEn || "",
              iconKey: s.iconKey || "FaPills",
              details: s.detailsEn || "",
              commonUses: [],
            })),
            preparationTips: sData.preparationGuidelines?.tipsEn || [],
            whyChoose: {
              title: sData.whyChoose?.titleEn || "Why Choose Us?",
              items: (sData.whyChoose?.items || []).map((w: any) => ({
                badge: w.badge || "1",
                title: w.titleEn || "",
                description: w.descriptionEn || "",
              })),
            },
            faqs: (sData.faqs?.items || []).map((f: any) => ({
              question: f.questionEn || "",
              answer: f.answerEn || "",
            })),
            cta: {
              title: sData.cta?.titleEn || sd.nameEn,
              description: sData.cta?.descriptionEn || "",
              buttons: (sData.cta?.buttons || []).map((b: any) => ({
                text: b.textEn || "Contact Us",
                variant: b.variant || "default",
                href: b.href || "/contact",
              })),
            },
          };

          const hiService = {
            id: sd.slug,
            slug: sd.slug,
            heroImage: sd.heroImage || sd.bannerImage || "",
            title: sData.cta?.titleHi || sd.heroTitleHi || sd.nameHi || sd.nameEn,
            description: sd.heroSubtitleHi || sd.shortDescriptionHi || "",
            services: (sData.services || []).map((s: any, idx: number) => ({
              id: s.id || `s-${idx + 1}`,
              title: s.titleHi || s.titleEn || "",
              description: s.descriptionHi || s.descriptionEn || "",
              iconKey: s.iconKey || "FaPills",
              details: s.detailsHi || "",
              commonUses: [],
            })),
            preparationTips: sData.preparationGuidelines?.tipsHi || sData.preparationGuidelines?.tipsEn || [],
            whyChoose: {
              title: sData.whyChoose?.titleHi || sData.whyChoose?.titleEn || "हम क्यों?",
              items: (sData.whyChoose?.items || []).map((w: any) => ({
                badge: w.badge || "1",
                title: w.titleHi || w.titleEn || "",
                description: w.descriptionHi || w.descriptionEn || "",
              })),
            },
            faqs: (sData.faqs?.items || []).map((f: any) => ({
              question: f.questionHi || f.questionEn || "",
              answer: f.answerHi || f.answerEn || "",
            })),
            cta: {
              title: sData.cta?.titleHi || sd.nameHi || sd.nameEn,
              description: sData.cta?.descriptionHi || sData.cta?.descriptionEn || "",
              buttons: (sData.cta?.buttons || []).map((b: any) => ({
                text: b.textHi || b.textEn || "संपर्क करें",
                variant: b.variant || "default",
                href: b.href || "/contact",
              })),
            },
          };

          const enIdx = supportRaw.en.services.findIndex((s: any) => s.slug === sd.slug || s.id === sd.slug);
          if (enIdx >= 0) supportRaw.en.services[enIdx] = enService;
          else supportRaw.en.services.push(enService);

          const hiIdx = supportRaw.hi.services.findIndex((s: any) => s.slug === sd.slug || s.id === sd.slug);
          if (hiIdx >= 0) supportRaw.hi.services[hiIdx] = hiService;
          else supportRaw.hi.services.push(hiService);
        }

        fs.writeFileSync(SUPPORT_JSON_PATH, JSON.stringify(supportRaw, null, 2), "utf8");
      } catch (supportErr) {
        console.error("Failed to sync support services json:", supportErr);
      }
    }

    try {
      revalidatePath("/");
      revalidatePath("/en");
      revalidatePath("/hi");
      revalidatePath("/services");
      revalidatePath("/services/all");
      revalidatePath("/hi/services");
      revalidatePath("/hi/services/all");
      revalidatePath("/services/support-services");
      revalidatePath("/hi/services/support-services");
      revalidatePath("/services/pharmacy");
      revalidatePath("/hi/services/pharmacy");
      revalidatePath("/services/blood-bank");
      revalidatePath("/hi/services/blood-bank");
      revalidatePath("/services/dietary");
      revalidatePath("/hi/services/dietary");
      revalidatePath("/services/security");
      revalidatePath("/hi/services/security");
      revalidatePath("/services/ambulance");
      revalidatePath("/hi/services/ambulance");
    } catch {
      // Ignored
    }

    return true;
  } catch (err) {
    console.error("Failed to sync departments to norm json:", err);
    return false;
  }
}
