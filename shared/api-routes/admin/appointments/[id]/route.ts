import { NextRequest, NextResponse } from "next/server";
import { withAuth } from "@features/users/lib/api-guard";
import { Appointment } from "@features/appointments/models/Appointment";
import { PERMISSIONS } from "@features/users/lib/rbac";

// PATCH /api/admin/appointments/[id]
export const PATCH = withAuth(
  async (req, { user, params }) => {
    const { id } = params;
    const body = await req.json();
    const { status } = body;

    const validStatuses = ["pending", "confirmed", "cancelled"];
    if (status && !validStatuses.includes(status)) {
      return NextResponse.json({ error: "Invalid status" }, { status: 400 });
    }

    const existing = await Appointment.findById(id);
    if (!existing) {
      return NextResponse.json({ error: "Appointment not found" }, { status: 404 });
    }

    if (existing.status === "cancelled") {
      return NextResponse.json(
        { error: "Cancelled appointments are permanently locked and cannot be modified. Please book a new appointment." },
        { status: 409 }
      );
    }

    const updatePayload: any = { ...body };
    if (status === "cancelled") {
      updatePayload.cancelledAt = new Date();
      updatePayload.cancelledBy = user?.name || user?.email || "Admin";
      if (body.cancellationReason) {
        updatePayload.cancellationReason = String(body.cancellationReason).trim();
      }
    }

    // Auto mark emergency reviewed if status changed on emergency record
    if (existing.emergency && status && status !== "pending") {
      updatePayload.emergencyReviewed = true;
    }

    const updated = await Appointment.findByIdAndUpdate(
      id,
      { $set: updatePayload },
      { returnDocument: "after" }
    );

    if (!updated) {
      return NextResponse.json({ error: "Appointment not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true, appointment: updated });
  },
  { requiredPermission: PERMISSIONS.APPOINTMENTS_STATUS }
);

// DELETE /api/admin/appointments/[id]
export const DELETE = withAuth(
  async (req, { params }) => {
    const { id } = params;
    const deleted = await Appointment.findByIdAndDelete(id);

    if (!deleted) {
      return NextResponse.json({ error: "Appointment not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true, message: "Appointment deleted" });
  },
  { requiredPermission: PERMISSIONS.APPOINTMENTS_STATUS }
);
