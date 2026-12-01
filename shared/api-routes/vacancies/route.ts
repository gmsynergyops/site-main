import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@shared/lib/mongodb";
import { JobVacancy } from "@features/careers/models/JobVacancy";
import defaultVacancies from "@features/careers/data/cms-json/vacancies.json";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const department = searchParams.get("department");
    const querySearch = searchParams.get("q");
    const locale = searchParams.get("locale") === "hi" ? "hi" : "en";

    let vacancies = [];

    try {
      await connectDB();
      const mongoQuery: any = { status: "active" };

      if (department && department !== "all") {
        mongoQuery.department = new RegExp(department, "i");
      }

      if (querySearch) {
        mongoQuery.$or = [
          { title: new RegExp(querySearch, "i") },
          { overview: new RegExp(querySearch, "i") },
        ];
      }

      vacancies = await JobVacancy.find(mongoQuery)
        .sort({ isFeatured: -1, createdAt: -1 })
        .lean();

      // If database has 0 vacancies yet, seed initial ones into DB and return
      if (vacancies.length === 0 && (!department || department === "all") && !querySearch) {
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
        vacancies = await JobVacancy.find({ status: "active" })
          .sort({ isFeatured: -1, createdAt: -1 })
          .lean();
      }
    } catch {
      // Offline fallback: Use normalized JSON directly
      const fallbackList = defaultVacancies[locale] || defaultVacancies.en;
      vacancies = fallbackList.filter((item) => item.status === "active");

      if (department && department !== "all") {
        vacancies = vacancies.filter((v) =>
          v.department.toLowerCase().includes(department.toLowerCase())
        );
      }
      if (querySearch) {
        const q = querySearch.toLowerCase();
        vacancies = vacancies.filter(
          (v) =>
            v.title.toLowerCase().includes(q) ||
            v.overview.toLowerCase().includes(q)
        );
      }
    }

    return NextResponse.json(
      {
        success: true,
        count: vacancies.length,
        vacancies,
      },
      {
        headers: {
          "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
        },
      }
    );
  } catch (error: any) {
    console.error("Public Vacancies API Error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch vacancies" },
      { status: 500 }
    );
  }
}
