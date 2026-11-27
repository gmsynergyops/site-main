import { NextRequest, NextResponse } from "next/server";
import { withAuth } from "@features/users/lib/api-guard";
import { PERMISSIONS } from "@features/users/lib/rbac";
import { connectDB } from "@shared/lib/mongodb";
import { Department } from "@features/departments/models/Department";
import { revalidatePath } from "next/cache";
import fs from "fs";
import path from "path";
import { syncDepartmentsToNormJson } from "@features/departments/lib/departments-sync";

/** Public route paths whose pages render directly from the Department collection. */
const DEDICATED_PAGE_REVALIDATE_PATHS = [
  "/services/admission-and-discharge",
  "/services/medical-records",
  "/services/specialized-services",
  "/patient-care/second-opinion",
  "/patient-care/emergency",
  "/patient-care/in-patient",
  "/patient-care/out-patient",
  "/patient-care/health-checks",
  "/patient-care/insurance",
  "/hi/services/admission-and-discharge",
  "/hi/services/medical-records",
  "/hi/services/specialized-services",
  "/hi/patient-care/second-opinion",
  "/hi/patient-care/emergency",
  "/hi/patient-care/in-patient",
  "/hi/patient-care/out-patient",
  "/hi/patient-care/health-checks",
  "/hi/patient-care/insurance",
];

export const DEPT_DEFINITIONS = [
  { id: "medical-oncology-and-hemato-oncology", slug: "medical-oncology-and-hemato-oncology", heroImage: "/department/medical-oncology-hero.png", bannerImage: "/department/medical-oncology-banner.jpeg", category: "clinical", icon: "Activity" },
  { id: "surgical-oncology", slug: "surgical-oncology", heroImage: "/department/surgical-oncology.webp", bannerImage: "/department/surgical-oncology-banner.jpeg", category: "clinical", icon: "Stethoscope" },
  { id: "radiation-oncology", slug: "radiation-oncology", heroImage: "/department/radiation-oncology-hero.png", bannerImage: "/department/radiation-oncology-banner.png", category: "clinical", icon: "Zap" },
  { id: "gynecology", slug: "gynecology", heroImage: "/department/gynaecology.webp", bannerImage: "/department/gynae-banner.jpeg", category: "clinical", icon: "Heart" },
  { id: "neurology", slug: "neurology", heroImage: "/department/neurology.jpeg", bannerImage: "/department/neurology-banner.png", category: "clinical", icon: "Activity" },
  { id: "neurosurgery", slug: "neurosurgery", heroImage: "/department/neurosurgery.jpg", bannerImage: "/department/neurosurgery-banner.png", category: "clinical", icon: "Stethoscope" },
  { id: "gastroenterology", slug: "gastroenterology", heroImage: "/department/gastroenterology-hero.png", bannerImage: "/department/gastroenterology-banner.jpg", category: "clinical", icon: "Activity" },
  { id: "cardiology", slug: "cardiology", heroImage: "/department/cardiology-hero.png", bannerImage: "/department/cardiology-banner.png", category: "clinical", icon: "Heart" },
  { id: "nephrology", slug: "nephrology", heroImage: "/department/nephrology-hero.png", bannerImage: "/department/nephrology-banner.png", category: "clinical", icon: "Shield" },
  { id: "urology", slug: "urology", heroImage: "/department/urology-hero.png", bannerImage: "/department/urology-banner.jpeg", category: "clinical", icon: "Shield" },
  { id: "orthopedics", slug: "orthopedics", heroImage: "/department/orthopedics-hero.png", bannerImage: "/department/orthology-banner.png", category: "clinical", icon: "Activity" },
  { id: "anesthesia", slug: "anesthesia", heroImage: "/department/anesthesia-hero.png", bannerImage: "/department/anesthesia-banner.webp", category: "clinical", icon: "Activity" },
  { id: "general-surgery", slug: "general-surgery", heroImage: "/department/general-surgery.webp", bannerImage: "/department/general-surgery.webp", category: "clinical", icon: "Stethoscope" },
  { id: "pediatrics", slug: "pediatrics", heroImage: "/department/pediatrics-hero.png", bannerImage: "/department/pediatric-banner.png", category: "clinical", icon: "Heart" },
  { id: "head-neck", slug: "head-and-neck", heroImage: "/department/head-neck-hero.png", bannerImage: "/department/head-and-neck-banner.png", category: "clinical", icon: "Stethoscope" },
  { id: "emergency-critical-care", slug: "emergency-and-critical-care", heroImage: "/department/emergency-hero.png", bannerImage: "/department/emergency-and-critical-care-banner.png", category: "clinical", icon: "Zap" },
  { id: "diagnostic-imaging", slug: "diagnostic-imaging", heroImage: "/department/diagnostic-imaging.webp", bannerImage: "/department/diagnostic-imaging-banner.png", category: "diagnostic", icon: "Activity" },
  { id: "dialysis", slug: "dialysis", heroImage: "/department/dialysis-hero.png", bannerImage: "/department/dialysis-unit-banner.png", category: "support", icon: "Activity" },
  { id: "radiology", slug: "radiology", heroImage: "/department/radiology-hero.png", bannerImage: "/department/radiology-banner.png", category: "diagnostic", icon: "Zap" },
  { id: "pathology", slug: "pathology", heroImage: "/department/pathology-hero.png", bannerImage: "/department/pathology-banner.png", category: "diagnostic", icon: "Activity" },
  { id: "microbiology", slug: "microbiology", heroImage: "/department/microbiology-hero.png", bannerImage: "/department/microbiology-banner.png", category: "diagnostic", icon: "Activity" },
  { id: "biochemistry", slug: "biochemistry", heroImage: "/department/biochemistry-hero.png", bannerImage: "/department/biochemistry-banner.png", category: "diagnostic", icon: "Activity" },
  { id: "pain-and-palliative-care", slug: "pain-and-palliative-care", heroImage: "/department/pain-palliative-hero.png", bannerImage: "/department/pain-and-palliative-care-banner.png", category: "support", icon: "Heart" },
];

export function buildDepartmentsFromLocalData() {
  const jsonPath = path.join(process.cwd(), "features", "departments", "data", "cms-json", "departments.json");
  const raw = JSON.parse(fs.readFileSync(jsonPath, "utf-8"));
  const enDepts: any[] = raw.en?.departments || [];
  const hiDepts: any[] = raw.hi?.departments || [];

  return enDepts.map((dEn, idx) => {
    const slug = dEn.slug || dEn.id;
    const dHi = hiDepts.find((x: any) => x.slug === slug || x.id === dEn.id) || hiDepts[idx] || {};
    const def = DEPT_DEFINITIONS.find((x) => x.slug === slug || x.id === dEn.id) || {
      category: "clinical",
      icon: "Stethoscope",
      heroImage: dEn.heroImage || "",
      bannerImage: dEn.bannerImage || "",
    };

    // Overview Additional Sections
    const addEn = dEn.overview?.additionalSections || [];
    const addHi = dHi.overview?.additionalSections || [];
    const maxAdd = Math.max(addEn.length, addHi.length);
    const additionalSections = [];
    for (let i = 0; i < maxAdd; i++) {
      additionalSections.push({
        titleEn: addEn[i]?.title || "",
        titleHi: addHi[i]?.title || addEn[i]?.title || "",
        itemsEn: addEn[i]?.items || [],
        itemsHi: addHi[i]?.items || addEn[i]?.items || [],
      });
    }

    // Treatments
    const trEn = dEn.treatments?.items || [];
    const trHi = dHi.treatments?.items || [];
    const maxTr = Math.max(trEn.length, trHi.length);
    const treatments = [];
    for (let i = 0; i < maxTr; i++) {
      treatments.push({
        titleEn: trEn[i]?.title || "",
        titleHi: trHi[i]?.title || trEn[i]?.title || "",
        descriptionEn: trEn[i]?.description || "",
        descriptionHi: trHi[i]?.description || trEn[i]?.description || "",
      });
    }

    // Stats
    const stEn = dEn.stats?.items || [];
    const stHi = dHi.stats?.items || [];
    const maxSt = Math.max(stEn.length, stHi.length);
    const stats = [];
    for (let i = 0; i < maxSt; i++) {
      stats.push({
        value: stEn[i]?.value || stHi[i]?.value || "",
        labelEn: stEn[i]?.label || "",
        labelHi: stHi[i]?.label || stEn[i]?.label || "",
      });
    }

    // Team Members
    const memEn = dEn.team?.members || [];
    const memHi = dHi.team?.members || [];
    const maxMem = Math.max(memEn.length, memHi.length);
    const teamMembers = [];
    for (let i = 0; i < maxMem; i++) {
      teamMembers.push({
        nameEn: memEn[i]?.name || "",
        nameHi: memHi[i]?.name || memEn[i]?.name || "",
        roleEn: memEn[i]?.role || "",
        roleHi: memHi[i]?.role || memEn[i]?.role || "",
        credentialsEn: memEn[i]?.credentials || "",
        credentialsHi: memHi[i]?.credentials || memEn[i]?.credentials || "",
        specialtyEn: memEn[i]?.specialty || "",
        specialtyHi: memHi[i]?.specialty || memEn[i]?.specialty || "",
        image: memEn[i]?.image || "/fallback-image.webp",
      });
    }

    // Research items
    const resEn = dEn.research?.items || [];
    const resHi = dHi.research?.items || [];
    const maxRes = Math.max(resEn.length, resHi.length);
    const researchItems = [];
    for (let i = 0; i < maxRes; i++) {
      researchItems.push({
        titleEn: resEn[i]?.title || "",
        titleHi: resHi[i]?.title || resEn[i]?.title || "",
        contentEn: resEn[i]?.content || "",
        contentHi: resHi[i]?.content || resEn[i]?.content || "",
        icon: resEn[i]?.icon || "flask",
      });
    }

    // Testimonials
    const testEn = dEn.testimonials?.items || [];
    const testHi = dHi.testimonials?.items || [];
    const maxTest = Math.max(testEn.length, testHi.length);
    const testimonials = [];
    for (let i = 0; i < maxTest; i++) {
      testimonials.push({
        quoteEn: testEn[i]?.quote || "",
        quoteHi: testHi[i]?.quote || testEn[i]?.quote || "",
        authorEn: testEn[i]?.author || "",
        authorHi: testHi[i]?.author || testEn[i]?.author || "",
        image: testEn[i]?.image || "/fallback-image.webp",
      });
    }

    return {
      slug,
      nameEn: dEn.name || slug,
      nameHi: dHi.name || dEn.name || slug,
      category: dEn.category || def.category || "clinical",
      icon: dEn.icon || def.icon || "Stethoscope",
      heroImage: dEn.heroImage || def.heroImage || "",
      bannerImage: dEn.bannerImage || def.bannerImage || "",
      bannerImageMobile: dEn.bannerImageMobile || "",
      heroTitleEn: dEn.heroTitle || "",
      heroTitleHi: dHi.heroTitle || dEn.heroTitle || "",
      heroSubtitleEn: dEn.heroSubtitle || "",
      heroSubtitleHi: dHi.heroSubtitle || dEn.heroSubtitle || "",
      shortDescriptionEn: (dEn.overview?.description?.[0] || "").slice(0, 200),
      shortDescriptionHi: (dHi.overview?.description?.[0] || "").slice(0, 200),
      themeBgClass: dEn.themeBgClass || "",
      supportService: dEn.supportService || null,
      overview: {
        titleEn: dEn.overview?.title || "Comprehensive Care Overview",
        titleHi: dHi.overview?.title || "व्यापक देखभाल अवलोकन",
        descriptionEn: dEn.overview?.description || [],
        descriptionHi: dHi.overview?.description || dEn.overview?.description || [],
        additionalSections,
      },
      treatments: {
        titleEn: dEn.treatments?.title || "Treatments & Procedures",
        titleHi: dHi.treatments?.title || "उपचार एवं प्रक्रियाएं",
        items: treatments,
      },
      stats: {
        titleEn: dEn.stats?.title || "Department Highlights",
        titleHi: dHi.stats?.title || "प्रमुख उपलब्धियां",
        items: stats,
      },
      team: {
        titleEn: dEn.team?.title || "Meet Our Specialists",
        titleHi: dHi.team?.title || "हमारे विशेषज्ञों से मिलें",
        members: teamMembers,
      },
      facilities: {
        titleEn: dEn.facilities?.title || "Advanced Facilities",
        titleHi: dHi.facilities?.title || "उन्नत सुविधाएं",
        descriptionEn: dEn.facilities?.description || "",
        descriptionHi: dHi.facilities?.description || dEn.facilities?.description || "",
        featuresEn: dEn.facilities?.features || [],
        featuresHi: dHi.facilities?.features || dEn.facilities?.features || [],
        image: dEn.facilities?.image || "",
      },
      research: {
        titleEn: dEn.research?.title || "Research & Innovations",
        titleHi: dHi.research?.title || "अनुसंधान एवं नवाचार",
        items: researchItems,
      },
      testimonials: {
        titleEn: dEn.testimonials?.title || "Patient Experiences",
        titleHi: dHi.testimonials?.title || "मरीज के अनुभव",
        items: testimonials,
      },
      cta: {
        titleEn: dEn.cta?.title || "Schedule a Consultation",
        titleHi: dHi.cta?.title || "परामर्श का समय निर्धारित करें",
        subtitleEn: dEn.cta?.subtitle || "Our team of super-specialists is ready to assist you.",
        subtitleHi: dHi.cta?.subtitle || "हमारे सुपर-विशेषज्ञों की टीम आपकी सहायता के लिए तैयार है।",
        buttonTextEn: dEn.cta?.buttons?.[0]?.text || "Book Appointment",
        buttonTextHi: dHi.cta?.buttons?.[0]?.text || "अपॉइंटमेंट बुक करें",
      },
      seo: {
        metaTitleEn: `${dEn.name} in Gorakhpur | Synergy Hospital`,
        metaTitleHi: `गोरखपुर में ${dHi.name || dEn.name} | सिनर्जी अस्पताल`,
        metaDescriptionEn: dEn.heroSubtitle || dEn.name,
        metaDescriptionHi: dHi.heroSubtitle || dHi.name || dEn.name,
        keywordsEn: [dEn.name, "Gorakhpur Hospital", "Super Speciality", slug],
        keywordsHi: [dHi.name || dEn.name, "गोरखपुर अस्पताल", "सिनर्जी"],
      },
      order: idx + 1,
      isActive: true,
      isFeatured: Boolean(dEn.isFeatured),
      isDraft: false,
    };
  });
}

// GET /api/admin/departments - Fetch all departments
export const GET = withAuth(
  async (req) => {
    try {
      await connectDB();
      const { searchParams } = new URL(req.url);
      const forceSync = searchParams.get("sync") === "true";

      let depts = await Department.find().sort({ order: 1, nameEn: 1 }).lean();

      // If DB has fewer than 23 departments or team is missing or forceSync requested, seed from norm json
      // Only sync if DB is empty or forceSync explicitly requested
      const needsSync = forceSync || depts.length === 0;

      if (needsSync) {
        const fullDepts = buildDepartmentsFromLocalData();
        for (const d of fullDepts) {
          await Department.findOneAndUpdate(
            { slug: d.slug },
            { $set: d },
            { upsert: true, returnDocument: "after" }
          );
        }
        depts = await Department.find().sort({ order: 1, nameEn: 1 }).lean();
      }

      return NextResponse.json({ success: true, departments: depts });
    } catch (err: any) {
      return NextResponse.json(
        { error: "Failed to fetch departments: " + err.message },
        { status: 500 }
      );
    }
  },
  { requiredPermission: PERMISSIONS.CONTENT_VIEW }
);

// POST /api/admin/departments - Create department
export const POST = withAuth(
  async (req: NextRequest, { user }) => {
    try {
      await connectDB();
      const body = await req.json();
      const { slug, nameEn, nameHi } = body;

      if (!slug || !nameEn || !nameHi) {
        return NextResponse.json(
          { error: "Slug, Name (English) and Name (Hindi) are required." },
          { status: 400 }
        );
      }

      const existing = await Department.findOne({ slug: slug.toLowerCase() });
      if (existing) {
        return NextResponse.json(
          { error: `Department with slug "${slug}" already exists.` },
          { status: 400 }
        );
      }

      const dept = await Department.create({
        ...body,
        slug: slug.toLowerCase(),
        updatedBy: user.name || user.email,
      });

      await syncDepartmentsToNormJson();
      revalidatePath("/");
      revalidatePath("/en");
      revalidatePath("/hi");
      revalidatePath("/services");
      revalidatePath("/services/all");
      revalidatePath("/hi/services");
      revalidatePath("/hi/services/all");

      if (dept && ["administrative", "patient-care", "tpa-insurance", "specialized"].includes(String(dept.pageType))) {
        for (const p of DEDICATED_PAGE_REVALIDATE_PATHS) revalidatePath(p);
      }

      return NextResponse.json({ success: true, department: dept });
    } catch (err: any) {
      return NextResponse.json(
        { error: "Failed to create department: " + err.message },
        { status: 500 }
      );
    }
  },
  { requiredPermission: PERMISSIONS.CONTENT_EDIT }
);

// PUT /api/admin/departments - Update department
export const PUT = withAuth(
  async (req: NextRequest, { user }) => {
    try {
      await connectDB();
      const body = await req.json();
      const { _id, slug, ...updateData } = body;

      if (!_id) {
        return NextResponse.json(
          { error: "Department _id is required for update." },
          { status: 400 }
        );
      }

      const dept = await Department.findByIdAndUpdate(
        _id,
        {
          ...updateData,
          updatedBy: user.name || user.email,
        },
        { returnDocument: "after" }
      );

      await syncDepartmentsToNormJson();
      revalidatePath("/");
      revalidatePath("/en");
      revalidatePath("/hi");
      revalidatePath("/services");
      revalidatePath("/services/all");
      revalidatePath("/hi/services");
      revalidatePath("/hi/services/all");

      if (dept && ["administrative", "patient-care", "tpa-insurance", "specialized"].includes(String(dept.pageType))) {
        for (const p of DEDICATED_PAGE_REVALIDATE_PATHS) revalidatePath(p);
      }

      return NextResponse.json({ success: true, department: dept });
    } catch (err: any) {
      return NextResponse.json(
        { error: "Failed to update department: " + err.message },
        { status: 500 }
      );
    }
  },
  { requiredPermission: PERMISSIONS.CONTENT_EDIT }
);

// DELETE /api/admin/departments - Delete department
export const DELETE = withAuth(
  async (req: NextRequest) => {
    try {
      await connectDB();
      const { searchParams } = new URL(req.url);
      const id = searchParams.get("id");

      if (!id) {
        return NextResponse.json(
          { error: "Department ID is required" },
          { status: 400 }
        );
      }

      await Department.findByIdAndDelete(id);
      await syncDepartmentsToNormJson();
      revalidatePath("/");
      revalidatePath("/en");
      revalidatePath("/hi");
      revalidatePath("/services");
      revalidatePath("/services/all");
      revalidatePath("/hi/services");
      revalidatePath("/hi/services/all");

      return NextResponse.json({ success: true, message: "Department deleted" });
    } catch (err: any) {
      return NextResponse.json(
        { error: "Failed to delete department: " + err.message },
        { status: 500 }
      );
    }
  },
  { requiredPermission: PERMISSIONS.CONTENT_EDIT }
);
