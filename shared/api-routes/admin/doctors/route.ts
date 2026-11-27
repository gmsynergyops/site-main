import { NextRequest, NextResponse } from "next/server";
import { withAuth } from "@features/users/lib/api-guard";
import { PERMISSIONS } from "@features/users/lib/rbac";
import { connectDB } from "@shared/lib/mongodb";
import { Doctor } from "@features/doctors/models/Doctor";
import { revalidatePath } from "next/cache";
import doctorsNormData from "@features/doctors/data/cms-json/doctors.json";
import fs from "fs";
import path from "path";

const DOCTORS_JSON_PATH = path.join(process.cwd(), "features", "doctors", "data", "cms-json", "doctors.json");

export async function syncDoctorsToNormJson(): Promise<void> {
  try {
    const allDocs = await Doctor.find({ status: { $ne: "draft" }, isActive: true })
      .sort({ order: 1, nameEn: 1 })
      .lean();

    let pageHeader: any = {};
    if (fs.existsSync(DOCTORS_JSON_PATH)) {
      try {
        const raw = JSON.parse(fs.readFileSync(DOCTORS_JSON_PATH, "utf-8"));
        pageHeader = raw.pageHeader || {};
      } catch {}
    }

    const doctorsFormatted = allDocs.map((doc: any, idx: number) => {
      const rawExp = doc.experienceYears || "10+";
      const cleanExp = String(rawExp).replace(/\s*(years?|वर्ष).*$/i, "").trim() || "10+";
      return {
        id: doc.order || idx + 1,
        image: doc.image || "/doctors/fallback-male-doctor.png",
        isSenior: Boolean(doc.isSenior),
        availability: (doc.availability || []).map((avail: any) => ({
          day: avail.day,
          time: avail.timeEn || avail.time || "10:00 AM - 5:00 PM",
        })),
        specialties: Array.isArray(doc.specialties) ? doc.specialties : [],
        en: {
          name: doc.nameEn,
          qualification: doc.qualificationEn || "",
          department: doc.departmentEn || "",
          experience: `${cleanExp} years`,
        },
        hi: {
          name: doc.nameHi || doc.nameEn,
          qualification: doc.qualificationHi || doc.qualificationEn || "",
          department: doc.departmentHi || doc.departmentEn || "",
          experience: `${cleanExp} वर्ष`,
        },
      };
    });

    const outputData = {
      pageHeader,
      doctors: doctorsFormatted,
    };

    fs.writeFileSync(DOCTORS_JSON_PATH, JSON.stringify(outputData, null, 2), "utf-8");
  } catch (err) {
    console.warn("Failed to sync doctors to norm JSON:", err);
  }
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

// Convert norm doctors.json items to Mongoose Doctor documents
function normalizeNormDoctor(doc: any, index: number) {
  const nameEn = doc.en?.name || `Doctor ${index + 1}`;
  const nameHi = doc.hi?.name || nameEn;
  const deptEn = doc.en?.department || "General Medicine";
  const deptHi = doc.hi?.department || deptEn;
  const rawExp = doc.en?.experience || "10+";
  const cleanExp = String(rawExp).replace(/\s*(years?|वर्ष).*$/i, "").trim() || "10+";

  return {
    slug: slugify(nameEn),
    nameEn,
    nameHi,
    departmentSlug: slugify(deptEn),
    departmentEn: deptEn,
    departmentHi: deptHi,
    qualificationEn: doc.en?.qualification || "",
    qualificationHi: doc.hi?.qualification || "",
    experienceYears: cleanExp,
    image: doc.image || "/doctors/fallback-male-doctor.png",
    isSenior: Boolean(doc.isSenior),
    order: doc.id || index + 1,
    isActive: true,
    status: "published" as const,
    languages: ["Hindi", "English"],
    specialties: Array.isArray(doc.specialties) ? doc.specialties : [],
    availability: (doc.availability || []).map((avail: any) => ({
      day: avail.day,
      timeEn: avail.time || "10:00 AM - 5:00 PM",
      timeHi: avail.time || "सुबह 10:00 - शाम 5:00",
    })),
  };
}

// GET /api/admin/doctors - Search, filter, and fetch doctors
export const GET = withAuth(
  async (req: NextRequest) => {
    try {
      await connectDB();
      const { searchParams } = new URL(req.url);
      const search = searchParams.get("search")?.trim().toLowerCase();
      const department = searchParams.get("department");
      const status = searchParams.get("status");
      const isSenior = searchParams.get("senior");

      let docs = await Doctor.find().sort({ order: 1, nameEn: 1 }).lean();

      // Auto-seed from features/doctors/data/cms-json/doctors.json if DB is empty
      if (docs.length === 0 && doctorsNormData.doctors && doctorsNormData.doctors.length > 0) {
        const seedPayload = doctorsNormData.doctors.map((item: any, idx: number) =>
          normalizeNormDoctor(item, idx)
        );
        await Doctor.insertMany(seedPayload, { ordered: false }).catch(() => {});
        docs = await Doctor.find().sort({ order: 1, nameEn: 1 }).lean();
      }

      // In-memory or query filtering
      let filtered = docs;

      if (status && status !== "all") {
        filtered = filtered.filter((d: any) => (d.status || "published") === status);
      }

      if (department && department !== "all") {
        filtered = filtered.filter(
          (d: any) =>
            d.departmentSlug === department ||
            d.departmentEn.toLowerCase() === department.toLowerCase()
        );
      }

      if (isSenior === "true") {
        filtered = filtered.filter((d: any) => d.isSenior);
      }

      if (search) {
        filtered = filtered.filter(
          (d: any) =>
            d.nameEn.toLowerCase().includes(search) ||
            d.nameHi.toLowerCase().includes(search) ||
            d.departmentEn.toLowerCase().includes(search) ||
            d.qualificationEn.toLowerCase().includes(search) ||
            (Array.isArray(d.specialties) &&
              d.specialties.some((s: string) => s.toLowerCase().includes(search)))
        );
      }

      // Stats
      const stats = {
        total: docs.length,
        published: docs.filter((d: any) => (d.status || "published") === "published").length,
        draft: docs.filter((d: any) => d.status === "draft").length,
        seniorCount: docs.filter((d: any) => d.isSenior).length,
      };

      return NextResponse.json({ success: true, doctors: filtered, stats });
    } catch (err: any) {
      return NextResponse.json(
        { error: "Failed to fetch doctors: " + err.message },
        { status: 500 }
      );
    }
  },
  { requiredPermission: PERMISSIONS.CONTENT_VIEW }
);

// POST /api/admin/doctors - Create doctor or sync from Norms
export const POST = withAuth(
  async (req: NextRequest, { user }) => {
    try {
      await connectDB();
      const body = await req.json();

      // Special action: Force Sync All from features/doctors/data/cms-json/doctors.json
      if (body.action === "sync-norm") {
        const normDocs = doctorsNormData.doctors || [];
        let updatedCount = 0;
        let createdCount = 0;

        for (let i = 0; i < normDocs.length; i++) {
          const normItem = normalizeNormDoctor(normDocs[i], i);
          const existing = await Doctor.findOne({ slug: normItem.slug });

          if (existing) {
            await Doctor.updateOne({ _id: existing._id }, { $set: normItem });
            updatedCount++;
          } else {
            await Doctor.create({
              ...normItem,
              updatedBy: user.name || user.email,
            });
            createdCount++;
          }
        }

        revalidatePath("/doctors");
        revalidatePath("/doctors/all");
        revalidatePath("/en/doctors/all");
        revalidatePath("/hi/doctors/all");
        revalidatePath("/book-appointment");

        return NextResponse.json({
          success: true,
          message: `Synced ${normDocs.length} doctors from norm JSON (${createdCount} created, ${updatedCount} updated).`,
        });
      }

      const {
        slug,
        nameEn,
        nameHi,
        departmentSlug = "",
        departmentEn = "",
        departmentHi = "",
        qualificationEn = "",
        qualificationHi = "",
        experienceYears = "10+",
        image = "/doctors/fallback-male-doctor.png",
        availability = [],
        isSenior = false,
        order = 0,
        isActive = true,
        status = "published",
        opdRoom = "",
        languages = ["Hindi", "English"],
        specialties = [],
        shortBioEn = "",
        shortBioHi = "",
      } = body;

      if (!nameEn || !nameHi) {
        return NextResponse.json(
          { error: "Doctor Name in English and Hindi are required." },
          { status: 400 }
        );
      }

      const targetSlug = slugify(slug || nameEn);
      const existing = await Doctor.findOne({ slug: targetSlug });
      if (existing) {
        return NextResponse.json(
          { error: `Doctor with slug "${targetSlug}" already exists.` },
          { status: 400 }
        );
      }

      const cleanExp = String(experienceYears).replace(/\s*(years?|वर्ष).*$/i, "").trim() || "10+";

      const doc = await Doctor.create({
        slug: targetSlug,
        nameEn,
        nameHi,
        departmentSlug: slugify(departmentSlug || departmentEn),
        departmentEn,
        departmentHi,
        qualificationEn,
        qualificationHi,
        experienceYears: cleanExp,
        image: image || "/doctors/fallback-male-doctor.png",
        availability,
        isSenior: Boolean(isSenior),
        order: Number(order) || 0,
        isActive: Boolean(isActive),
        status: status === "draft" ? "draft" : "published",
        opdRoom,
        languages: Array.isArray(languages) ? languages : ["Hindi", "English"],
        specialties: Array.isArray(specialties) ? specialties : [],
        shortBioEn,
        shortBioHi,
        updatedBy: user.name || user.email,
      });

      revalidatePath("/doctors");
      revalidatePath("/doctors/all");
      revalidatePath("/en/doctors/all");
      revalidatePath("/hi/doctors/all");
      revalidatePath("/book-appointment");
      await syncDoctorsToNormJson();

      return NextResponse.json({ success: true, doctor: doc });
    } catch (err: any) {
      return NextResponse.json(
        { error: "Failed to create doctor: " + err.message },
        { status: 500 }
      );
    }
  },
  { requiredPermission: PERMISSIONS.CONTENT_EDIT }
);

// PUT /api/admin/doctors - Update doctor or toggle status
export const PUT = withAuth(
  async (req: NextRequest, { user }) => {
    try {
      await connectDB();
      const body = await req.json();
      const { _id, ...updateData } = body;

      if (!_id) {
        return NextResponse.json(
          { error: "Doctor _id is required for update." },
          { status: 400 }
        );
      }

      if (updateData.nameEn && !updateData.slug) {
        updateData.slug = slugify(updateData.nameEn);
      }
      if (updateData.departmentEn && !updateData.departmentSlug) {
        updateData.departmentSlug = slugify(updateData.departmentEn);
      }
      if (updateData.experienceYears) {
        updateData.experienceYears = String(updateData.experienceYears)
          .replace(/\s*(years?|वर्ष).*$/i, "")
          .trim() || "10+";
      }

      const doc = await Doctor.findByIdAndUpdate(
        _id,
        {
          ...updateData,
          updatedBy: user.name || user.email,
        },
        { returnDocument: "after" }
      );

      if (!doc) {
        return NextResponse.json({ error: "Doctor profile not found" }, { status: 404 });
      }

      revalidatePath("/doctors");
      revalidatePath("/doctors/all");
      revalidatePath("/en/doctors/all");
      revalidatePath("/hi/doctors/all");
      revalidatePath("/book-appointment");
      await syncDoctorsToNormJson();

      return NextResponse.json({ success: true, doctor: doc });
    } catch (err: any) {
      return NextResponse.json(
        { error: "Failed to update doctor: " + err.message },
        { status: 500 }
      );
    }
  },
  { requiredPermission: PERMISSIONS.CONTENT_EDIT }
);

// DELETE /api/admin/doctors - Delete doctor
export const DELETE = withAuth(
  async (req: NextRequest) => {
    try {
      await connectDB();
      const { searchParams } = new URL(req.url);
      const id = searchParams.get("id");

      if (!id) {
        return NextResponse.json(
          { error: "Doctor ID is required" },
          { status: 400 }
        );
      }

      const deleted = await Doctor.findByIdAndDelete(id);
      if (!deleted) {
        return NextResponse.json({ error: "Doctor not found" }, { status: 404 });
      }

      revalidatePath("/doctors");
      revalidatePath("/doctors/all");
      revalidatePath("/en/doctors/all");
      revalidatePath("/hi/doctors/all");
      revalidatePath("/book-appointment");
      await syncDoctorsToNormJson();

      return NextResponse.json({ success: true, message: "Doctor profile deleted successfully" });
    } catch (err: any) {
      return NextResponse.json(
        { error: "Failed to delete doctor: " + err.message },
        { status: 500 }
      );
    }
  },
  { requiredPermission: PERMISSIONS.CONTENT_EDIT }
);
