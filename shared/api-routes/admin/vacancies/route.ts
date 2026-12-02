import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { withAuth } from "@features/users/lib/api-guard";
import { JobVacancy } from "@features/careers/models/JobVacancy";
import { PERMISSIONS } from "@features/users/lib/rbac";
import defaultVacancies from "@features/careers/data/cms-json/vacancies.json";

// GET /api/admin/vacancies - Fetch all vacancies for HR
export const GET = withAuth(
  async (req) => {
    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status");
    const department = searchParams.get("department");

    const query: any = {};
    if (status && status !== "all") query.status = status;
    if (department && department !== "all") query.department = department;

    let vacancies = await JobVacancy.find(query)
      .sort({ createdAt: -1 })
      .lean();

    // Auto-seed initial vacancies into MongoDB if table is empty
    if (vacancies.length === 0 && (!status || status === "all") && (!department || department === "all")) {
      const seedData = defaultVacancies.en.map((item) => ({
        title: item.title,
        department: item.department,
        location: item.location,
        type: item.type,
        experience: item.experience,
        openings: item.openings,
        salary: item.salary,
        overview: item.overview,
        responsibilities: item.responsibilities,
        qualifications: item.qualifications,
        benefits: item.benefits,
        status: item.status,
        isFeatured: item.isFeatured,
        slug: item.slug,
      }));

      await JobVacancy.insertMany(seedData).catch(() => {});
      vacancies = await JobVacancy.find(query).sort({ createdAt: -1 }).lean();
    }

    const stats = {
      total: await JobVacancy.countDocuments(),
      active: await JobVacancy.countDocuments({ status: "active" }),
      draft: await JobVacancy.countDocuments({ status: "draft" }),
      closed: await JobVacancy.countDocuments({ status: "closed" }),
    };

    return NextResponse.json({ success: true, vacancies, stats });
  },
  { requiredPermission: PERMISSIONS.CAREERS_VIEW }
);

// POST /api/admin/vacancies - Create a new vacancy
export const POST = withAuth(
  async (req) => {
    try {
      const body = await req.json();

      const {
        title,
        department,
        location,
        type,
        experience,
        openings,
        salary,
        overview,
        responsibilities,
        qualifications,
        benefits,
        status,
        isFeatured,
      } = body;

      if (!title || !department || !experience || !overview) {
        return NextResponse.json(
          { error: "Title, department, experience, and overview are required." },
          { status: 400 }
        );
      }

      const newVacancy = await JobVacancy.create({
        title,
        department,
        location: location || "Gorakhpur (Main Hospital)",
        type: type || "Full-time",
        experience,
        openings: Number(openings) || 1,
        salary: salary || "Best in industry / Negotiable",
        overview,
        responsibilities: Array.isArray(responsibilities)
          ? responsibilities
          : responsibilities
          ? responsibilities.split("\n").filter(Boolean)
          : [],
        qualifications: Array.isArray(qualifications)
          ? qualifications
          : qualifications
          ? qualifications.split("\n").filter(Boolean)
          : [],
        benefits: Array.isArray(benefits)
          ? benefits
          : benefits
          ? benefits.split("\n").filter(Boolean)
          : [
              "Competitive compensation package",
              "Comprehensive health & accident insurance",
              "Supportive medical research environment",
            ],
        status: status || "active",
        isFeatured: Boolean(isFeatured),
        flyerImage: body.flyerImage || "",
      });

      revalidatePath("/careers");
      revalidatePath("/en/careers");
      revalidatePath("/hi/careers");

      return NextResponse.json(
        { success: true, vacancy: newVacancy },
        { status: 201 }
      );
    } catch (error: any) {
      console.error("Error creating vacancy:", error);
      return NextResponse.json(
        { error: error.message || "Failed to create vacancy." },
        { status: 500 }
      );
    }
  },
  { requiredPermission: PERMISSIONS.CAREERS_VIEW }
);
