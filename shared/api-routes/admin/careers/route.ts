import { NextRequest, NextResponse } from "next/server";
import { withAuth } from "@features/users/lib/api-guard";
import { CareerSubmission } from "@features/careers/models/CareerSubmission";
import { PERMISSIONS } from "@features/users/lib/rbac";
import { getDateRangeQuery } from "@shared/lib/date-filters";

// GET /api/admin/careers
export const GET = withAuth(
  async (req) => {
    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status");
    const department = searchParams.get("department");
    const dateFilter = searchParams.get("dateFilter");

    const query: any = {};
    if (status && status !== "all") query.status = status;
    if (department && department !== "all") query.department = department;
    if (dateFilter && dateFilter !== "all") {
      Object.assign(query, getDateRangeQuery(dateFilter, "createdAt"));
    }

    const applications = await CareerSubmission.find(query)
      .sort({ createdAt: -1 })
      .lean();

    const stats = {
      total: await CareerSubmission.countDocuments(),
      new: await CareerSubmission.countDocuments({ status: "new" }),
      shortlisted: await CareerSubmission.countDocuments({ status: "shortlisted" }),
    };

    return NextResponse.json({
      success: true,
      applications,
      submissions: applications,
      stats,
    });
  },
  { requiredPermission: PERMISSIONS.CAREERS_VIEW }
);
