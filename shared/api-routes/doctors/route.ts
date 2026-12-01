import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@shared/lib/mongodb";
import { Doctor } from "@features/doctors/models/Doctor";
import doctorsNormData from "@features/doctors/data/cms-json/doctors.json";

export const revalidate = 300; // 5-minute ISR caching for high performance

interface DoctorDoc {
  _id?: string;
  slug?: string;
  nameEn?: string;
  nameHi?: string;
  departmentSlug?: string;
  departmentEn?: string;
  departmentHi?: string;
  qualificationEn?: string;
  qualificationHi?: string;
  experienceYears?: string;
  image?: string;
  availability?: Array<{ day: string; timeEn?: string; timeHi?: string; time?: string }>;
  isSenior?: boolean;
  order?: number;
  isActive?: boolean;
  status?: string;
  specialties?: string[];
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const department = searchParams.get("department");
    const senior = searchParams.get("senior");
    const search = searchParams.get("search")?.trim().toLowerCase();

    let docs: DoctorDoc[] = [];

    try {
      await connectDB();
      // Fetch active, published doctors
      docs = (await Doctor.find({ status: { $ne: "draft" }, isActive: true })
        .sort({ order: 1, nameEn: 1 })
        .lean()) as unknown as DoctorDoc[];
    } catch (dbErr) {
      console.warn("MongoDB fetch fallback to static doctors JSON:", dbErr);
    }

    // Fallback if DB query returns empty or connection is unavailable
    if (!docs || docs.length === 0) {
      const fallbackList: DoctorDoc[] = (doctorsNormData.doctors || []).map((rawD, idx: number) => {
        const d = rawD as typeof rawD & { specialties?: string[] };
        return {
          _id: `static-${d.id || idx + 1}`,
          slug: d.en?.name?.toLowerCase().replace(/[^a-z0-9]+/g, "-") || `doctor-${idx + 1}`,
          nameEn: d.en?.name || "",
          nameHi: d.hi?.name || d.en?.name || "",
          departmentSlug: d.en?.department?.toLowerCase().replace(/[^a-z0-9]+/g, "-") || "",
          departmentEn: d.en?.department || "",
          departmentHi: d.hi?.department || d.en?.department || "",
          qualificationEn: d.en?.qualification || "",
          qualificationHi: d.hi?.qualification || "",
          experienceYears: d.en?.experience || "10+",
          image: d.image || "/doctors/fallback-male-doctor.png",
          availability: d.availability || [],
          isSenior: Boolean(d.isSenior),
          order: d.id || idx + 1,
          isActive: true,
          status: "published",
          specialties: d.specialties || [],
        };
      });
      docs = fallbackList;
    }

    // Apply optional server-side filtering
    let filtered = docs;
    if (department && department !== "all") {
      const normDept = department.toLowerCase();
      filtered = filtered.filter(
        (d) =>
          d.departmentSlug === normDept ||
          d.departmentEn?.toLowerCase() === normDept ||
          d.departmentHi?.toLowerCase() === normDept
      );
    }
    if (senior === "true") {
      filtered = filtered.filter((d) => Boolean(d.isSenior));
    }
    if (search) {
      filtered = filtered.filter(
        (d) =>
          d.nameEn?.toLowerCase().includes(search) ||
          d.nameHi?.toLowerCase().includes(search) ||
          d.departmentEn?.toLowerCase().includes(search) ||
          d.qualificationEn?.toLowerCase().includes(search) ||
          (Array.isArray(d.specialties) &&
            d.specialties.some((s: string) => s.toLowerCase().includes(search)))
      );
    }

    return NextResponse.json(
      {
        success: true,
        count: filtered.length,
        doctors: filtered,
      },
      {
        headers: {
          "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
        },
      }
    );
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to fetch doctors";
    return NextResponse.json(
      { success: false, error: message },
      { status: 500 }
    );
  }
}
