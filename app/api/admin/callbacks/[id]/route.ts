import { NextRequest, NextResponse } from "next/server";
import { withAuth } from "@features/users/lib/api-guard";
import { CallbackRequest } from "@features/callbacks/models/CallbackRequest";
import { PERMISSIONS } from "@features/users/lib/rbac";

// PATCH /api/admin/callbacks/[id]
export const PATCH = withAuth(
  async (req, { params, user }) => {
    const { id } = params;
    const body = await req.json();

    const updateData: any = { ...body };
    if (body.status === "called") {
      updateData.calledBy = user.name;
    }

    const updated = await CallbackRequest.findByIdAndUpdate(
      id,
      { $set: updateData },
      { returnDocument: "after" }
    );

    if (!updated) {
      return NextResponse.json({ error: "Callback not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true, callback: updated });
  },
  { requiredPermission: PERMISSIONS.CALLBACKS_STATUS }
);

// DELETE /api/admin/callbacks/[id]
export const DELETE = withAuth(
  async (req, { params }) => {
    const { id } = params;
    const deleted = await CallbackRequest.findByIdAndDelete(id);

    if (!deleted) {
      return NextResponse.json({ error: "Callback not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true, message: "Callback deleted" });
  },
  { requiredPermission: PERMISSIONS.CALLBACKS_STATUS }
);
