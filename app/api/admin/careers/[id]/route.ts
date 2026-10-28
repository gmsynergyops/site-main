import { NextRequest, NextResponse } from "next/server";
import { withAuth } from "@/lib/api-guard";
import { CareerSubmission } from "@/models/CareerSubmission";
import { PERMISSIONS } from "@/lib/rbac";

// PATCH /api/admin/careers/[id]
export const PATCH = withAuth(
  async (req, { params }) => {
    const { id } = params;
    const body = await req.json();

    const updated = await CareerSubmission.findByIdAndUpdate(
      id,
      { $set: body },
      { new: true }
    );

    if (!updated) {
      return NextResponse.json({ error: "Application not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true, application: updated });
  },
  { requiredPermission: PERMISSIONS.CAREERS_STATUS }
);

// DELETE /api/admin/careers/[id]
export const DELETE = withAuth(
  async (req, { params }) => {
    const { id } = params;
    const deleted = await CareerSubmission.findByIdAndDelete(id);

    if (!deleted) {
      return NextResponse.json({ error: "Application not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true, message: "Application deleted" });
  },
  { requiredPermission: PERMISSIONS.CAREERS_STATUS }
);
