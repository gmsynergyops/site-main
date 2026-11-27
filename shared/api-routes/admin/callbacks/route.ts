import { NextRequest, NextResponse } from "next/server";
import { withAuth } from "@features/users/lib/api-guard";
import { CallbackRequest } from "@features/callbacks/models/CallbackRequest";
import { PERMISSIONS } from "@features/users/lib/rbac";
import { getDateRangeQuery } from "@shared/lib/date-filters";

// GET /api/admin/callbacks
export const GET = withAuth(
  async (req) => {
    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status");
    const search = searchParams.get("search");
    const dateFilter = searchParams.get("dateFilter");
    const pageParam = searchParams.get("page");
    const limitParam = searchParams.get("limit");

    const query: any = {};
    if (status && status !== "all") query.status = status;
    if (dateFilter) {
      Object.assign(query, getDateRangeQuery(dateFilter, "createdAt"));
    }
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: "i" } },
        { phoneNumber: { $regex: search, $options: "i" } },
        { preferredDepartment: { $regex: search, $options: "i" } },
        { message: { $regex: search, $options: "i" } },
        { notes: { $regex: search, $options: "i" } },
      ];
    }

    const totalMatching = await CallbackRequest.countDocuments(query);
    const page = pageParam ? Math.max(1, parseInt(pageParam, 10)) : 1;
    const limit = limitParam ? Math.max(1, Math.min(100, parseInt(limitParam, 10))) : (pageParam ? 10 : 0);

    let queryBuilder = CallbackRequest.find(query).sort({ createdAt: -1 });
    if (limit > 0) {
      queryBuilder = queryBuilder.skip((page - 1) * limit).limit(limit);
    }
    const callbacks = await queryBuilder.lean();

    const stats = {
      total: await CallbackRequest.countDocuments(),
      pending: await CallbackRequest.countDocuments({ status: "pending" }),
      called: await CallbackRequest.countDocuments({ status: "called" }),
    };

    return NextResponse.json({
      callbacks,
      stats,
      pagination: {
        page,
        limit: limit > 0 ? limit : totalMatching,
        total: totalMatching,
        totalPages: limit > 0 ? Math.ceil(totalMatching / limit) : 1,
      },
    });
  },
  { requiredPermission: PERMISSIONS.CALLBACKS_VIEW }
);
