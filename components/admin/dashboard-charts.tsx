"use client";

import { useEffect, useState, useTransition } from "react";
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  TrendingUp,
  PhoneCall,
  Calendar,
  Building2,
  RotateCw,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";

interface AnalyticsData {
  timeframe: string;
  summary: {
    appointments: {
      total: number;
      pending: number;
      confirmed: number;
      cancelled: number;
      emergency: number;
    };
    callbacks: {
      total: number;
      pending: number;
      called: number;
      notReachable: number;
      closed: number;
      resolutionRate: number;
    };
  };
  dailyTrend: Array<{
    date: string;
    label: string;
    total: number;
    confirmed: number;
    emergency: number;
  }>;
  departmentBreakdown: Array<{
    name: string;
    count: number;
  }>;
}

const PIE_COLORS = {
  called: "#10b981", // emerald
  pending: "#f59e0b", // amber
  not_reachable: "#ef4444", // rose
  closed: "#6366f1", // indigo
};

export function DashboardCharts() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [timeframe, setTimeframe] = useState("7days");
  const [isPending, startTransition] = useTransition();

  const fetchAnalytics = async (tf: string) => {
    try {
      setLoading(true);
      const res = await fetch(`/api/admin/dashboard/analytics?timeframe=${tf}`);
      if (!res.ok) throw new Error("Failed to load analytics");
      const json = await res.json();
      if (json.success) {
        setData(json);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics(timeframe);
  }, [timeframe]);

  const handleTimeframeChange = (tf: string) => {
    startTransition(() => {
      setTimeframe(tf);
    });
  };

  // Prepare Pie Data
  const callbackPieData = data
    ? [
        { name: "Called / Resolved", value: data.summary.callbacks.called, color: PIE_COLORS.called },
        { name: "Pending Action", value: data.summary.callbacks.pending, color: PIE_COLORS.pending },
        { name: "Not Reachable", value: data.summary.callbacks.notReachable, color: PIE_COLORS.not_reachable },
        { name: "Closed / Archived", value: data.summary.callbacks.closed, color: PIE_COLORS.closed },
      ].filter((item) => item.value > 0)
    : [];

  const totalAppts = data?.summary.appointments.total || 0;
  const hasApptData = totalAppts > 0 || (data?.dailyTrend?.some((d) => d.total > 0) ?? false);
  const hasCallbackData = (data?.summary.callbacks.total || 0) > 0;
  const hasDeptData = (data?.departmentBreakdown?.length || 0) > 0;

  return (
    <div className="space-y-6">
      {/* Analytics Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 bg-card p-3 rounded-xl border border-border shadow-xs">
        <div className="flex items-center gap-2">
          <TrendingUp className="w-4 h-4 text-primary" />
          <span className="text-sm font-semibold text-foreground">Operational Analytics &amp; Insights</span>
          {data && (
            <Badge variant="outline" className="text-xs bg-emerald-500/10 text-emerald-600 border-emerald-500/30">
              {data.summary.callbacks.resolutionRate}% Callback Resolution
            </Badge>
          )}
        </div>

        <div className="flex items-center gap-2 self-end sm:self-auto">
          <div className="flex items-center bg-muted/60 p-1 rounded-lg text-xs">
            <button
              type="button"
              onClick={() => handleTimeframeChange("7days")}
              className={`px-2.5 py-1 rounded-md font-medium transition-all ${
                timeframe === "7days"
                  ? "bg-background text-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Last 7 Days
            </button>
            <button
              type="button"
              onClick={() => handleTimeframeChange("thisMonth")}
              className={`px-2.5 py-1 rounded-md font-medium transition-all ${
                timeframe === "thisMonth"
                  ? "bg-background text-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              This Month
            </button>
            <button
              type="button"
              onClick={() => handleTimeframeChange("all")}
              className={`px-2.5 py-1 rounded-md font-medium transition-all ${
                timeframe === "all"
                  ? "bg-background text-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              All Time
            </button>
          </div>

          <Button
            variant="ghost"
            size="icon"
            onClick={() => fetchAnalytics(timeframe)}
            disabled={loading || isPending}
            className="h-8 w-8 text-muted-foreground hover:text-foreground"
            title="Refresh Charts"
          >
            <RotateCw className={`w-3.5 h-3.5 ${loading || isPending ? "animate-spin" : ""}`} />
          </Button>
        </div>
      </div>

      {/* Skeletons while loading initial data */}
      {loading && !data && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-2 rounded-xl p-6">
            <Skeleton className="h-6 w-48 mb-2" />
            <Skeleton className="h-4 w-72 mb-6" />
            <Skeleton className="h-64 w-full rounded-lg" />
          </Card>
          <Card className="rounded-xl p-6">
            <Skeleton className="h-6 w-40 mb-2" />
            <Skeleton className="h-4 w-52 mb-6" />
            <Skeleton className="h-64 w-full rounded-lg" />
          </Card>
        </div>
      )}

      {/* Actual Charts Grid */}
      {data && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Chart 1: Appointments Over Time (Area Chart) */}
          <Card className="lg:col-span-2 rounded-xl border-border shadow-xs bg-card overflow-hidden">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-base font-semibold flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-primary" />
                    Appointment Inflow Trend
                  </CardTitle>
                  <CardDescription className="text-xs">
                    Daily breakdown of patient requests and confirmed visits
                  </CardDescription>
                </div>
                <div className="flex items-center gap-3 text-xs">
                  <div className="flex items-center gap-1.5 text-muted-foreground">
                    <span className="size-2.5 rounded-full bg-primary" />
                    <span>Total Bookings</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-muted-foreground">
                    <span className="size-2.5 rounded-full bg-emerald-500" />
                    <span>Confirmed</span>
                  </div>
                </div>
              </div>
            </CardHeader>
            <CardContent className="pt-2">
              {!hasApptData ? (
                <div className="h-64 flex flex-col items-center justify-center text-center p-6 border border-dashed rounded-xl border-border/70 text-muted-foreground">
                  <AlertCircle className="w-8 h-8 text-muted-foreground/60 mb-2" />
                  <p className="text-sm font-medium">Not enough data yet</p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Appointments booked will generate a daily volume chart here.
                  </p>
                </div>
              ) : (
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart
                      data={data.dailyTrend}
                      margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                    >
                      <defs>
                        <linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="var(--primary)" stopOpacity={0.3} />
                          <stop offset="95%" stopColor="var(--primary)" stopOpacity={0} />
                        </linearGradient>
                        <linearGradient id="colorConfirmed" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                          <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-muted/40" />
                      <XAxis
                        dataKey="label"
                        tick={{ fontSize: 11 }}
                        stroke="var(--muted-foreground)"
                        tickLine={false}
                      />
                      <YAxis
                        allowDecimals={false}
                        tick={{ fontSize: 11 }}
                        stroke="var(--muted-foreground)"
                        tickLine={false}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "var(--card)",
                          borderColor: "var(--border)",
                          borderRadius: "0.5rem",
                          fontSize: "12px",
                        }}
                      />
                      <Area
                        type="monotone"
                        dataKey="total"
                        name="Total Appointments"
                        stroke="var(--primary)"
                        strokeWidth={2}
                        fillOpacity={1}
                        fill="url(#colorTotal)"
                      />
                      <Area
                        type="monotone"
                        dataKey="confirmed"
                        name="Confirmed"
                        stroke="#10b981"
                        strokeWidth={2}
                        fillOpacity={1}
                        fill="url(#colorConfirmed)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Chart 2: Callback Resolution Rate (Donut Chart) */}
          <Card className="rounded-xl border-border shadow-xs bg-card flex flex-col justify-between">
            <CardHeader className="pb-2">
              <CardTitle className="text-base font-semibold flex items-center gap-2">
                <PhoneCall className="w-4 h-4 text-emerald-600" />
                Callback Resolution
              </CardTitle>
              <CardDescription className="text-xs">
                Inquiry lifecycle status distribution
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-2 flex-1 flex flex-col items-center justify-center">
              {!hasCallbackData ? (
                <div className="h-48 w-full flex flex-col items-center justify-center text-center p-4 border border-dashed rounded-xl border-border/70 text-muted-foreground">
                  <AlertCircle className="w-8 h-8 text-muted-foreground/60 mb-2" />
                  <p className="text-sm font-medium">Not enough data yet</p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    No callback inquiries found for this range.
                  </p>
                </div>
              ) : (
                <div className="w-full">
                  <div className="h-44 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={callbackPieData}
                          cx="50%"
                          cy="50%"
                          innerRadius={45}
                          outerRadius={65}
                          paddingAngle={4}
                          dataKey="value"
                        >
                          {callbackPieData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip
                          contentStyle={{
                            backgroundColor: "var(--card)",
                            borderColor: "var(--border)",
                            borderRadius: "0.5rem",
                            fontSize: "12px",
                          }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>

                  {/* Legend list */}
                  <div className="grid grid-cols-2 gap-2 pt-2 border-t border-border/60 text-xs">
                    <div className="flex items-center gap-1.5">
                      <span className="size-2 rounded-full bg-emerald-500" />
                      <span className="text-muted-foreground truncate">
                        Called ({data.summary.callbacks.called})
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="size-2 rounded-full bg-amber-500" />
                      <span className="text-muted-foreground truncate">
                        Pending ({data.summary.callbacks.pending})
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="size-2 rounded-full bg-rose-500" />
                      <span className="text-muted-foreground truncate">
                        Unreachable ({data.summary.callbacks.notReachable})
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="size-2 rounded-full bg-indigo-500" />
                      <span className="text-muted-foreground truncate">
                        Closed ({data.summary.callbacks.closed})
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Chart 3: Department Breakdown (Horizontal Bar Chart) */}
          <Card className="lg:col-span-3 rounded-xl border-border shadow-xs bg-card">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-base font-semibold flex items-center gap-2">
                    <Building2 className="w-4 h-4 text-primary" />
                    Speciality Demand &amp; Department Inquiries
                  </CardTitle>
                  <CardDescription className="text-xs">
                    Patient appointment distribution across hospital clinical departments
                  </CardDescription>
                </div>
                <Badge variant="outline" className="text-xs">
                  Top 6 Departments
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="pt-2">
              {!hasDeptData ? (
                <div className="h-44 flex flex-col items-center justify-center text-center p-6 border border-dashed rounded-xl border-border/70 text-muted-foreground">
                  <AlertCircle className="w-8 h-8 text-muted-foreground/60 mb-2" />
                  <p className="text-sm font-medium">Not enough data yet</p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Department patient bookings will be visualised here.
                  </p>
                </div>
              ) : (
                <div className="h-56 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      layout="vertical"
                      data={data.departmentBreakdown}
                      margin={{ top: 5, right: 30, left: 40, bottom: 5 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" className="stroke-muted/40" />
                      <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11 }} />
                      <YAxis
                        type="category"
                        dataKey="name"
                        width={160}
                        tick={{ fontSize: 11 }}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "var(--card)",
                          borderColor: "var(--border)",
                          borderRadius: "0.5rem",
                          fontSize: "12px",
                        }}
                      />
                      <Bar dataKey="count" name="Patient Appointments" fill="var(--primary)" radius={[0, 6, 6, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
