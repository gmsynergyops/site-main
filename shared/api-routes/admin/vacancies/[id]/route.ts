import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { withAuth } from "@features/users/lib/api-guard";
import { JobVacancy } from "@features/careers/models/JobVacancy";
import { PERMISSIONS } from "@features/users/lib/rbac";

// PATCH /api/admin/vacancies/[id] - Update a job vacancy
export const PATCH = withAuth(
  async (req, { params }) => {
    try {
      const id = params?.id;
      if (!id) {
        return NextResponse.json({ error: "Vacancy ID required." }, { status: 400 });
      }

      const body = await req.json();

      if (body.responsibilities && typeof body.responsibilities === "string") {
        body.responsibilities = body.responsibilities.split("\n").filter(Boolean);
      }
      if (body.qualifications && typeof body.qualifications === "string") {
        body.qualifications = body.qualifications.split("\n").filter(Boolean);
      }
      if (body.benefits && typeof body.benefits === "string") {
        body.benefits = body.benefits.split("\n").filter(Boolean);
      }
      if (body.openings) {
        body.openings = Number(body.openings);
      }

      const updated = await JobVacancy.findByIdAndUpdate(id, body, {
        returnDocument: "after",
        runValidators: true,
      });

      if (!updated) {
        return NextResponse.json({ error: "Vacancy not found." }, { status: 404 });
      }

      revalidatePath("/careers");
      revalidatePath("/en/careers");
      revalidatePath("/hi/careers");

      return NextResponse.json({ success: true, vacancy: updated });
    } catch (error: any) {
      console.error("Error updating vacancy:", error);
      return NextResponse.json(
        { error: error.message || "Failed to update vacancy." },
        { status: 500 }
      );
    }
  },
  { requiredPermission: PERMISSIONS.CAREERS_VIEW }
);

// DELETE /api/admin/vacancies/[id] - Delete a job vacancy
export const DELETE = withAuth(
  async (req, { params }) => {
    try {
      const id = params?.id;
      if (!id) {
        return NextResponse.json({ error: "Vacancy ID required." }, { status: 400 });
      }

      const deleted = await JobVacancy.findByIdAndDelete(id);
      if (!deleted) {
        return NextResponse.json({ error: "Vacancy not found." }, { status: 404 });
      }

      revalidatePath("/careers");
      revalidatePath("/en/careers");
      revalidatePath("/hi/careers");

      return NextResponse.json({ success: true, message: "Vacancy deleted successfully." });
    } catch (error: any) {
      console.error("Error deleting vacancy:", error);
      return NextResponse.json(
        { error: error.message || "Failed to delete vacancy." },
        { status: 500 }
      );
    }
  },
  { requiredPermission: PERMISSIONS.CAREERS_VIEW }
);
