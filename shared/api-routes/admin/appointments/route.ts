import { NextRequest, NextResponse } from "next/server";
import { withAuth } from "@features/users/lib/api-guard";
import { Appointment } from "@features/appointments/models/Appointment";
import { PERMISSIONS } from "@features/users/lib/rbac";
import { getDateRangeQuery } from "@shared/lib/date-filters";

// GET /api/admin/appointments
export const GET = withAuth(
  async (req) => {
    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status");
    const emergency = searchParams.get("emergency");
    const search = searchParams.get("search");
    const dateFilter = searchParams.get("dateFilter");
    const pageParam = searchParams.get("page");
    const limitParam = searchParams.get("limit");
    const sortByParam = searchParams.get("sortBy");
    const sortOrderParam = searchParams.get("sortOrder");

    const query: any = {};
    if (status && status !== "all") query.status = status;
    if (emergency === "true") query.emergency = true;
    if (dateFilter) {
      Object.assign(query, getDateRangeQuery(dateFilter, "appointmentDate"));
    }
    if (search) {
      query.$or = [
        { patientName: { $regex: search, $options: "i" } },
        { phoneNumber: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
        { department: { $regex: search, $options: "i" } },
        { selectedDoctor: { $regex: search, $options: "i" } },
      ];
    }

    const sortConfig: any = {};
    if (sortByParam) {
      sortConfig[sortByParam] = sortOrderParam === "asc" ? 1 : -1;
    } else {
      sortConfig.emergency = -1;
      sortConfig.createdAt = -1;
    }

    const totalMatching = await Appointment.countDocuments(query);
    const page = pageParam ? Math.max(1, parseInt(pageParam, 10)) : 1;
    const limit = limitParam ? Math.max(1, Math.min(100, parseInt(limitParam, 10))) : (pageParam ? 10 : 0);

    let queryBuilder = Appointment.find(query).sort(sortConfig);
    if (limit > 0) {
      queryBuilder = queryBuilder.skip((page - 1) * limit).limit(limit);
    }
    const appointments = await queryBuilder.lean();

    const stats = {
      total: await Appointment.countDocuments(),
      pending: await Appointment.countDocuments({ status: "pending" }),
      confirmed: await Appointment.countDocuments({ status: "confirmed" }),
      emergency: await Appointment.countDocuments({
        emergency: true,
        emergencyReviewed: { $ne: true },
        status: { $ne: "cancelled" },
      }),
    };

    return NextResponse.json({
      appointments,
      stats,
      pagination: {
        page,
        limit: limit > 0 ? limit : totalMatching,
        total: totalMatching,
        totalPages: limit > 0 ? Math.ceil(totalMatching / limit) : 1,
      },
    });
  },
  { requiredPermission: PERMISSIONS.APPOINTMENTS_VIEW }
);
