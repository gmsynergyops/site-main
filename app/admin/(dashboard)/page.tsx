import { connectDB } from "@shared/lib/mongodb";
import { getSession } from "@features/users/lib/auth";
import { canAccessModule } from "@features/users/lib/rbac";
import { Appointment } from "@features/appointments/models/Appointment";
import { CallbackRequest } from "@features/callbacks/models/CallbackRequest";
import { CareerSubmission } from "@features/careers/models/CareerSubmission";
import { MediaAsset } from "@features/media/models/MediaAsset";
import { SEOMetadata } from "@features/seo/models/SEOMetadata";
import { Leader } from "@features/leadership/models/Leader";
import { Testimonial } from "@features/testimonials/models/Testimonial";
import { User } from "@features/users/models/User";
import {
  CalendarCheck,
  PhoneCall,
  Image as ImageIcon,
  Search,
  Users,
  ArrowUpRight,
  ShieldAlert,
  Globe,
  Sparkles,
  FileText,
  UserCheck,
  Stethoscope,
  Building2,
  Newspaper,
  HelpCircle,
  PhoneForwarded,
  ExternalLink,
  Award,
  Layers,
  Compass,
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { DashboardCharts } from "@shared/components/admin/dashboard-charts";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

interface AdminDashboardPageProps {
  searchParams?: Promise<{ timeframe?: string }>;
}

export default async function AdminDashboardPage({ searchParams }: AdminDashboardPageProps) {
  await connectDB();
  const session = await getSession();
  const resolvedSearchParams = searchParams ? await searchParams : {};
  const timeframe = resolvedSearchParams.timeframe || "all";

  const dateFilter: Record<string, any> = {};
  if (timeframe === "today") {
    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    dateFilter.createdAt = { $gte: startOfToday };
  } else if (timeframe === "week") {
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    dateFilter.createdAt = { $gte: sevenDaysAgo };
  }

  const canAccessAppointments = canAccessModule(session, "appointments");
  const canAccessCallbacks = canAccessModule(session, "callbacks");
  const isSuperAdmin = session?.role === "super_admin";
  const isContentEditor = session?.role === "content_editor";

  // Fetch relevant metrics based on permissions
  const [
    totalAppointments,
    emergencyAppointments,
    pendingAppointments,
    totalCallbacks,
    pendingCallbacks,
    totalMedia,
    totalSEO,
    totalLeaders,
    totalTestimonials,
    recentAppointments,
    recentMedia,
  ] = await Promise.all([
    canAccessAppointments ? Appointment.countDocuments(dateFilter) : 0,
    canAccessAppointments
      ? Appointment.countDocuments({
          emergency: true,
          emergencyReviewed: { $ne: true },
          status: { $ne: "cancelled" },
          ...dateFilter,
        })
      : 0,
    canAccessAppointments ? Appointment.countDocuments({ status: "pending", ...dateFilter }) : 0,
    canAccessCallbacks ? CallbackRequest.countDocuments(dateFilter) : 0,
    canAccessCallbacks ? CallbackRequest.countDocuments({ status: "pending", ...dateFilter }) : 0,
    MediaAsset.countDocuments(dateFilter),
    SEOMetadata.countDocuments(),
    Leader.countDocuments(),
    Testimonial.countDocuments(),
    canAccessAppointments
      ? Appointment.find(dateFilter).sort({ emergency: -1, createdAt: -1 }).limit(6).lean()
      : [],
    MediaAsset.find(dateFilter).sort({ createdAt: -1 }).limit(4).lean(),
  ]);

  // Content modules for content editor quick navigation
  const contentModules = [
    {
      title: "Visual CMS Studio",
      href: "/admin/cms",
      description: "Live split-screen page builder for hero, statistics & FAQs",
      icon: Layers,
      color: "bg-primary/10 text-primary",
      count: 4,
    },
    {
      title: "Navigation & Footer",
      href: "/admin/navigation",
      icon: Compass,
      description: "Bilingual dropdown menus, contact hotlines & location maps",
      color: "bg-emerald-500/10 text-emerald-400",
      count: 2,
    },
    {
      title: "Centres & Departments",
      href: "/admin/departments",
      description: "Clinical institutes, specialized wings & key treatments",
      icon: Building2,
      color: "bg-blue-500/10 text-blue-400",
      count: 5,
    },
    {
      title: "Doctors & Faculty",
      href: "/admin/doctors",
      description: "Doctor profiles, credentials, OPD consultation schedules",
      icon: Stethoscope,
      color: "bg-purple-500/10 text-purple-400",
      count: totalLeaders,
    },
    {
      title: "Patient Testimonials",
      href: "/admin/testimonials",
      description: "Written and video patient recovery stories & ratings",
      icon: Award,
      color: "bg-pink-500/10 text-pink-400",
      count: totalTestimonials,
    },
    {
      title: "ImageKit Media Vault",
      href: "/admin/media",
      description: "Hospital imagery, facilities and assets on ImageKit CDN",
      icon: ImageIcon,
      color: "bg-rose-500/10 text-rose-400",
      count: totalMedia,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome Hero Banner */}
      <div className="relative overflow-hidden rounded-2xl border border-border bg-gradient-to-br from-card via-card to-primary/10 p-6 sm:p-8 shadow-sm">
        <div className="absolute top-0 right-0 -mr-20 -mt-20 w-72 h-72 rounded-full bg-primary/15 blur-3xl pointer-events-none" />
        <div className="relative z-10 max-w-2xl space-y-2">
          <Badge
            variant="outline"
            className="bg-primary/10 text-primary border-primary/20 text-xs font-mono px-2.5 py-0.5"
          >
            {canAccessAppointments ? "Hospital Operations Hub" : "Content & Editorial Studio"}
          </Badge>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
            Welcome back, {session?.name}
          </h1>
          <p className="text-muted-foreground text-xs sm:text-sm leading-relaxed">
            {canAccessAppointments
              ? "Manage your hospital website content, ImageKit assets, multilingual SEO, and track patient appointments in real-time."
              : "Manage hospital website content, update Hindi & English bilingual texts, and organize ImageKit digital assets."}
          </p>
        </div>
      </div>

      {/* Emergency Notice */}
      {canAccessAppointments && emergencyAppointments > 0 && (
        <div className="bg-destructive/10 border-l-4 border-destructive p-4 rounded-xl flex items-center justify-between shadow-xs">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-destructive/20 text-destructive flex items-center justify-center animate-pulse shrink-0">
              <ShieldAlert className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-destructive">
                {emergencyAppointments} Emergency Appointment{emergencyAppointments > 1 ? "s" : ""} Flagged
              </h4>
              <p className="text-xs text-muted-foreground">
                High priority patient cases require immediate front desk attention.
              </p>
            </div>
          </div>
          <Link
            href="/admin/appointments?emergency=true"
            className="text-xs font-semibold text-destructive hover:underline flex items-center gap-1 shrink-0 ml-4"
          >
            Review Now <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      )}

      {/* Timeframe Selector Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
        <div className="flex items-center gap-2">
          <h2 className="text-sm font-semibold text-foreground">Operational Metrics</h2>
          <Badge variant="outline" className="text-[11px] font-mono capitalize">
            {timeframe === "today" ? "Today (Since 00:00)" : timeframe === "week" ? "Last 7 Days" : "All Time"}
          </Badge>
        </div>

        <div className="inline-flex rounded-lg border border-border bg-muted/40 p-0.5 text-xs w-fit">
          <Link
            href="/admin?timeframe=today"
            className={`px-3 py-1.5 rounded-md font-medium transition-colors ${
              timeframe === "today"
                ? "bg-background text-foreground shadow-2xs font-semibold"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Today
          </Link>
          <Link
            href="/admin?timeframe=week"
            className={`px-3 py-1.5 rounded-md font-medium transition-colors ${
              timeframe === "week"
                ? "bg-background text-foreground shadow-2xs font-semibold"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            7 Days
          </Link>
          <Link
            href="/admin?timeframe=all"
            className={`px-3 py-1.5 rounded-md font-medium transition-colors ${
              timeframe === "all"
                ? "bg-background text-foreground shadow-2xs font-semibold"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            All Time
          </Link>
        </div>
      </div>

      {/* Metrics Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        {canAccessAppointments ? (
          <>
            {/* Appointments Card */}
            <Card className="rounded-xl border-border bg-card shadow-xs hover:border-primary/40 transition-colors">
              <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Appointments
                </CardTitle>
                <div className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
                  <CalendarCheck className="w-4 h-4" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-card-foreground">{totalAppointments}</div>
                <div className="flex items-center gap-2 mt-1.5 text-xs">
                  <span className="text-amber-500 font-medium">{pendingAppointments} pending</span>
                  <span className="text-muted-foreground">•</span>
                  <span className="text-destructive font-medium">{emergencyAppointments} emergency</span>
                </div>
              </CardContent>
            </Card>

            {/* Callback Leads Card */}
            <Card className="rounded-xl border-border bg-card shadow-xs hover:border-primary/40 transition-colors">
              <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Callback Requests
                </CardTitle>
                <div className="w-8 h-8 rounded-lg bg-blue-500/10 text-blue-400 flex items-center justify-center">
                  <PhoneCall className="w-4 h-4" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-card-foreground">{totalCallbacks}</div>
                <div className="mt-1.5 text-xs text-blue-400 font-medium">
                  {pendingCallbacks} pending to call
                </div>
              </CardContent>
            </Card>
          </>
        ) : (
          <>
            {/* Leadership Profiles Card */}
            <Card className="rounded-xl border-border bg-card shadow-xs hover:border-primary/40 transition-colors">
              <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Leadership & Faculty
                </CardTitle>
                <div className="w-8 h-8 rounded-lg bg-blue-500/10 text-blue-400 flex items-center justify-center">
                  <Stethoscope className="w-4 h-4" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-card-foreground">{totalLeaders}</div>
                <div className="mt-1.5 text-xs text-blue-400 font-medium">
                  Doctor and leadership profiles
                </div>
              </CardContent>
            </Card>

            {/* Testimonials Card */}
            <Card className="rounded-xl border-border bg-card shadow-xs hover:border-primary/40 transition-colors">
              <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Patient Testimonials
                </CardTitle>
                <div className="w-8 h-8 rounded-lg bg-purple-500/10 text-purple-400 flex items-center justify-center">
                  <Award className="w-4 h-4" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-card-foreground">{totalTestimonials}</div>
                <div className="mt-1.5 text-xs text-purple-400 font-medium">
                  Verified recovery stories
                </div>
              </CardContent>
            </Card>
          </>
        )}

        {/* Media Assets Card */}
        <Card className="rounded-xl border-border bg-card shadow-xs hover:border-primary/40 transition-colors">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              ImageKit Vault
            </CardTitle>
            <div className="w-8 h-8 rounded-lg bg-rose-500/10 text-rose-400 flex items-center justify-center">
              <ImageIcon className="w-4 h-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-card-foreground">{totalMedia}</div>
            <div className="mt-1.5 text-xs text-muted-foreground">
              Images &amp; videos hosted on CDN
            </div>
          </CardContent>
        </Card>

        {/* SEO Records Card */}
        <Card className="rounded-xl border-border bg-card shadow-xs hover:border-primary/40 transition-colors">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              SEO Indexed Pages
            </CardTitle>
            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
              <Search className="w-4 h-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-card-foreground">{totalSEO}</div>
            <div className="mt-1.5 text-xs text-emerald-400 font-medium">
              Hindi &amp; English meta configurations
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Operational Analytics & Interactive Charts */}
      {canAccessAppointments && <DashboardCharts />}

      {/* Main Section: Operations / Content View */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column (2 Cols) */}
        <div className="lg:col-span-2 space-y-6">
          {canAccessAppointments ? (
            /* Recent Appointments with shadcn Table */
            <Card className="rounded-xl border-border bg-card shadow-xs">
              <CardHeader className="flex flex-row items-center justify-between pb-3">
                <div>
                  <CardTitle className="text-base font-semibold text-card-foreground">
                    Recent Patient Submissions
                  </CardTitle>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Latest appointments booked through the website
                  </p>
                </div>
                <Link
                  href="/admin/appointments"
                  className="text-xs font-semibold text-primary hover:underline flex items-center gap-1"
                >
                  View All <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
              </CardHeader>
              <CardContent className="p-0">
                {recentAppointments.length === 0 ? (
                  <div className="p-8 text-center text-xs text-muted-foreground">
                    No appointments registered yet.
                  </div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow className="border-border hover:bg-transparent">
                        <TableHead className="text-xs font-semibold">Patient</TableHead>
                        <TableHead className="text-xs font-semibold">Contact</TableHead>
                        <TableHead className="text-xs font-semibold">Department & Doctor</TableHead>
                        <TableHead className="text-xs font-semibold text-right">Status</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {recentAppointments.map((app: any) => (
                        <TableRow key={app._id.toString()} className="border-border hover:bg-muted/40">
                          <TableCell className="py-3.5">
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-medium text-card-foreground">
                                {app.patientName}
                              </span>
                              {app.emergency && !app.emergencyReviewed && app.status !== "cancelled" && (
                                <Badge variant="destructive" className="text-[9px] px-1.5 py-0 uppercase tracking-wider">
                                  Emergency
                                </Badge>
                              )}
                            </div>
                            {app.insurance && (
                              <div className="text-[11px] text-muted-foreground mt-0.5">
                                Insurance: {app.insurance}
                              </div>
                            )}
                          </TableCell>

                          <TableCell className="py-3.5 text-xs text-muted-foreground">
                            {app.phoneNumber}
                          </TableCell>

                          <TableCell className="py-3.5 text-xs text-muted-foreground">
                            <span>{app.department || "General OPD"}</span>
                            {app.selectedDoctor && (
                              <span className="text-card-foreground/80 font-medium"> • {app.selectedDoctor}</span>
                            )}
                          </TableCell>

                          <TableCell className="py-3.5 text-right">
                            <Badge
                              variant="outline"
                              className={`text-[11px] capitalize ${
                                app.status === "confirmed"
                                  ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                                  : app.status === "cancelled"
                                  ? "bg-muted text-muted-foreground border-border/70 opacity-60"
                                  : "bg-amber-500/10 text-amber-400 border-amber-500/20"
                              }`}
                            >
                              {app.status}
                            </Badge>
                            <div className="text-[10px] text-muted-foreground mt-1 font-mono">
                              {new Date(app.createdAt).toLocaleDateString("en-IN", {
                                day: "numeric",
                                month: "short",
                              })}
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          ) : (
            /* Dedicated Content & Media Hub for Editors */
            <>
              <Card className="rounded-xl border-border bg-card shadow-xs">
                <CardHeader className="flex flex-row items-center justify-between pb-3">
                  <div>
                    <CardTitle className="text-base font-semibold text-card-foreground">
                      Content & Media Management
                    </CardTitle>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Direct access to manage leadership profiles, testimonials, media & SEO
                    </p>
                  </div>
                </CardHeader>
                <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  {contentModules.map((mod) => {
                    const Icon = mod.icon;
                    return (
                      <Link
                        key={mod.href}
                        href={mod.href}
                        className="p-3.5 rounded-xl border border-border hover:border-primary/40 hover:bg-accent/40 transition-all flex items-start gap-3 group bg-card"
                      >
                        <div
                          className={`w-9 h-9 rounded-lg ${mod.color} flex items-center justify-center shrink-0 mt-0.5`}
                        >
                          <Icon className="w-4 h-4" />
                        </div>
                        <div className="space-y-1 min-w-0">
                          <div className="text-xs font-bold text-card-foreground group-hover:text-primary flex items-center gap-1 transition-colors">
                            {mod.title}
                            <ArrowUpRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                          </div>
                          <p className="text-[11px] text-muted-foreground leading-snug line-clamp-2">
                            {mod.description}
                          </p>
                        </div>
                      </Link>
                    );
                  })}
                </CardContent>
              </Card>

              {/* Recent Media Assets Vault Preview */}
              <Card className="rounded-xl border-border bg-card shadow-xs">
                <CardHeader className="flex flex-row items-center justify-between pb-3">
                  <div>
                    <CardTitle className="text-base font-semibold text-card-foreground">
                      Recent Media Assets
                    </CardTitle>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Hospital imagery and assets in ImageKit CDN
                    </p>
                  </div>
                  <Link
                    href="/admin/media"
                    className="text-xs font-semibold text-primary hover:underline flex items-center gap-1"
                  >
                    View All Media <ArrowUpRight className="w-3.5 h-3.5" />
                  </Link>
                </CardHeader>
                <CardContent className="p-0">
                  {recentMedia.length === 0 ? (
                    <div className="p-8 text-center text-xs text-muted-foreground">
                      No media uploaded yet. You can upload photos/videos to ImageKit.
                    </div>
                  ) : (
                    <div className="divide-y divide-border">
                      {recentMedia.map((asset: any) => (
                        <div
                          key={asset._id.toString()}
                          className="p-3.5 flex items-center justify-between hover:bg-muted/40 transition-colors"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="w-10 h-10 rounded-lg bg-muted overflow-hidden relative shrink-0 border border-border">
                              {asset.thumbnailUrl || asset.url ? (
                                <Image
                                  src={asset.thumbnailUrl || asset.url}
                                  alt={asset.name}
                                  fill
                                  sizes="40px"
                                  className="object-cover"
                                />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                                  <ImageIcon className="w-4 h-4" />
                                </div>
                              )}
                            </div>
                            <div className="min-w-0">
                              <p className="text-xs font-medium text-card-foreground truncate">
                                {asset.name}
                              </p>
                              <div className="flex items-center gap-2 text-[10px] text-muted-foreground mt-0.5">
                                <span className="uppercase">{asset.fileType}</span>
                                <span>•</span>
                                <span>{(asset.size / (1024 * 1024)).toFixed(2)} MB</span>
                              </div>
                            </div>
                          </div>

                          <a
                            href={asset.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs text-muted-foreground hover:text-primary p-1.5 rounded-md hover:bg-muted transition-colors"
                            title="Open direct URL"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </>
          )}
        </div>

        {/* Right Column (1 Col) - Quick Operations Panel */}
        <div className="space-y-6">
          <Card className="rounded-xl border-border bg-card shadow-xs">
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-semibold text-card-foreground">
                Quick Operations
              </CardTitle>
              <p className="text-xs text-muted-foreground mt-0.5">
                Jump straight to core management actions
              </p>
            </CardHeader>
            <CardContent className="space-y-2.5">
              <Link
                href="/admin/cms"
                className="flex items-center justify-between p-3 rounded-lg border border-border hover:border-primary/40 hover:bg-accent/40 transition-all group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
                    <Layers className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-card-foreground group-hover:text-primary transition-colors">
                      Visual CMS Studio
                    </div>
                    <div className="text-[11px] text-muted-foreground">
                      Live split-screen page builder
                    </div>
                  </div>
                </div>
                <ArrowUpRight className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
              </Link>

              <Link
                href="/admin/leadership"
                className="flex items-center justify-between p-3 rounded-lg border border-border hover:border-primary/40 hover:bg-accent/40 transition-all group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-blue-500/10 text-blue-400 flex items-center justify-center">
                    <Stethoscope className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-card-foreground group-hover:text-blue-400 transition-colors">
                      Manage Leadership
                    </div>
                    <div className="text-[11px] text-muted-foreground">
                      Doctor bios &amp; designations
                    </div>
                  </div>
                </div>
                <ArrowUpRight className="w-4 h-4 text-muted-foreground group-hover:text-blue-400 transition-colors" />
              </Link>

              <Link
                href="/admin/media"
                className="flex items-center justify-between p-3 rounded-lg border border-border hover:border-primary/40 hover:bg-accent/40 transition-all group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-rose-500/10 text-rose-400 flex items-center justify-center">
                    <ImageIcon className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-card-foreground group-hover:text-rose-400 transition-colors">
                      Upload Image or Video
                    </div>
                    <div className="text-[11px] text-muted-foreground">
                      Add to ImageKit asset vault
                    </div>
                  </div>
                </div>
                <ArrowUpRight className="w-4 h-4 text-muted-foreground group-hover:text-rose-400 transition-colors" />
              </Link>

              <Link
                href="/admin/seo"
                className="flex items-center justify-between p-3 rounded-lg border border-border hover:border-primary/40 hover:bg-accent/40 transition-all group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
                    <Search className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-card-foreground group-hover:text-emerald-400 transition-colors">
                      Update Page SEO
                    </div>
                    <div className="text-[11px] text-muted-foreground">
                      Edit meta tags &amp; schema markup
                    </div>
                  </div>
                </div>
                <ArrowUpRight className="w-4 h-4 text-muted-foreground group-hover:text-emerald-400 transition-colors" />
              </Link>

              <Link
                href="/en"
                target="_blank"
                className="flex items-center justify-between p-3 rounded-lg border border-border hover:border-primary/40 hover:bg-accent/40 transition-all group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-muted text-muted-foreground flex items-center justify-center">
                    <Globe className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-card-foreground group-hover:text-foreground transition-colors">
                      Preview Live Website
                    </div>
                    <div className="text-[11px] text-muted-foreground">
                      Check changes live in browser
                    </div>
                  </div>
                </div>
                <ExternalLink className="w-4 h-4 text-muted-foreground group-hover:text-foreground transition-colors" />
              </Link>

              {isSuperAdmin && (
                <Link
                  href="/admin/users"
                  className="flex items-center justify-between p-3 rounded-lg border border-border hover:border-primary/40 hover:bg-accent/40 transition-all group"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-amber-500/10 text-amber-400 flex items-center justify-center">
                      <Users className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-xs font-semibold text-card-foreground group-hover:text-amber-400 transition-colors">
                        Staff &amp; Role Management
                      </div>
                      <div className="text-[11px] text-muted-foreground">
                        Manage permissions &amp; invites
                      </div>
                    </div>
                  </div>
                  <ArrowUpRight className="w-4 h-4 text-muted-foreground group-hover:text-amber-400 transition-colors" />
                </Link>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
