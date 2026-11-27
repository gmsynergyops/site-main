import { NextRequest, NextResponse } from "next/server";
import { withAuth } from "@features/users/lib/api-guard";
import { connectDB } from "@shared/lib/mongodb";
import { Appointment } from "@features/appointments/models/Appointment";
import { CallbackRequest } from "@features/callbacks/models/CallbackRequest";
import { getDateRangeQuery } from "@shared/lib/date-filters";

// GET /api/admin/dashboard/analytics
export const GET = withAuth(async (req: NextRequest) => {
  try {
    await connectDB();
    const { searchParams } = new URL(req.url);
    const timeframe = searchParams.get("timeframe") || "7days";

    const dateQuery = timeframe !== "all" ? getDateRangeQuery(timeframe, "createdAt") : {};

    // 1. Appointments Status Breakdown
    const [pendingAppts, confirmedAppts, cancelledAppts, emergencyAppts] = await Promise.all([
      Appointment.countDocuments({ ...dateQuery, status: "pending" }),
      Appointment.countDocuments({ ...dateQuery, status: "confirmed" }),
      Appointment.countDocuments({ ...dateQuery, status: "cancelled" }),
      Appointment.countDocuments({ ...dateQuery, emergency: true }),
    ]);

    // 2. Callback Resolution Breakdown
    const [pendingCallbacks, calledCallbacks, notReachableCallbacks, closedCallbacks] = await Promise.all([
      CallbackRequest.countDocuments({ ...dateQuery, status: "pending" }),
      CallbackRequest.countDocuments({ ...dateQuery, status: "called" }),
      CallbackRequest.countDocuments({ ...dateQuery, status: "not_reachable" }),
      CallbackRequest.countDocuments({ ...dateQuery, status: "closed" }),
    ]);

    // 3. Daily Appointments Trend (last 7 or 14 days)
    const daysToLookBack = timeframe === "today" || timeframe === "yesterday" ? 7 : 14;
    const sinceDate = new Date();
    sinceDate.setDate(sinceDate.getDate() - daysToLookBack);
    sinceDate.setHours(0, 0, 0, 0);

    const dailyTrendRaw = await Appointment.aggregate([
      { $match: { createdAt: { $gte: sinceDate } } },
      {
        $group: {
          _id: {
            $dateToString: {
              format: "%Y-%m-%d",
              date: "$createdAt",
              timezone: "+05:30",
            },
          },
          total: { $sum: 1 },
          confirmed: {
            $sum: { $cond: [{ $eq: ["$status", "confirmed"] }, 1, 0] },
          },
          emergency: {
            $sum: { $cond: [{ $eq: ["$emergency", true] }, 1, 0] },
          },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    // Fill missing days in trend
    const dailyTrend = [];
    for (let i = daysToLookBack - 1; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
      const found = dailyTrendRaw.find((item) => item._id === key);
      const label = d.toLocaleDateString("en-US", {
        weekday: "short",
        month: "short",
        day: "numeric",
        timeZone: "Asia/Kolkata",
      });
      dailyTrend.push({
        date: key,
        label,
        total: found ? found.total : 0,
        confirmed: found ? found.confirmed : 0,
        emergency: found ? found.emergency : 0,
      });
    }

    // 4. Appointments by Department Breakdown
    const departmentBreakdownRaw = await Appointment.aggregate([
      { $match: dateQuery },
      {
        $group: {
          _id: { $ifNull: ["$department", "General OPD"] },
          count: { $sum: 1 },
        },
      },
      { $sort: { count: -1 } },
      { $limit: 6 },
    ]);

    const departmentBreakdown = departmentBreakdownRaw.map((item) => ({
      name: item._id || "General OPD",
      count: item.count,
    }));

    // Calculate resolution rate
    const totalCallbacks = pendingCallbacks + calledCallbacks + notReachableCallbacks + closedCallbacks;
    const resolutionRate = totalCallbacks > 0 ? Math.round((calledCallbacks / totalCallbacks) * 100) : 100;

    return NextResponse.json({
      success: true,
      timeframe,
      summary: {
        appointments: {
          total: pendingAppts + confirmedAppts + cancelledAppts,
          pending: pendingAppts,
          confirmed: confirmedAppts,
          cancelled: cancelledAppts,
          emergency: emergencyAppts,
        },
        callbacks: {
          total: totalCallbacks,
          pending: pendingCallbacks,
          called: calledCallbacks,
          notReachable: notReachableCallbacks,
          closed: closedCallbacks,
          resolutionRate,
        },
      },
      dailyTrend,
      departmentBreakdown,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Failed to fetch analytics" },
      { status: 500 }
    );
  }
});
