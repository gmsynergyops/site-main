import { NextRequest, NextResponse } from "next/server";
import { withAuth } from "@features/users/lib/api-guard";
import { SEOMetadata } from "@features/seo/models/SEOMetadata";
import { PERMISSIONS } from "@features/users/lib/rbac";

// DELETE /api/admin/seo/[id]
export const DELETE = withAuth(
  async (req, { params }) => {
    const { id } = params;
    const deleted = await SEOMetadata.findByIdAndDelete(id);

    if (!deleted) {
      return NextResponse.json({ error: "SEO record not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true, message: "SEO record deleted" });
  },
  { requiredPermission: PERMISSIONS.SEO_EDIT }
);
