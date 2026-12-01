"use client";

import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { toast } from "sonner";
import { ConfirmDialog } from "@shared/components/admin/confirm-dialog";
import { AdminSearchInput } from "@shared/components/admin/admin-search-input";
import { AppointmentDetailsSheet } from "@features/appointments/components/admin/appointment-details-sheet";
import {
  DataTableColumnHeader,
  DataTablePagination,
  DataTableSkeletonRows,
  DataTableEmptyState,
} from "@shared/components/admin/data-table-helpers";
import {
  CalendarCheck,
  Search,
  Download,
  AlertCircle,
  CheckCircle,
  XCircle,
  Clock,
  Phone,
  Mail,
  Loader2,
  Filter,
  Eye,
  RotateCw,
} from "lucide-react";
import { DateRangeFilter } from "@shared/components/admin/date-range-filter";
import { useAdminCounts } from "@shared/components/admin/admin-counts-context";

const CANCELLATION_REASONS = [
  { value: "Patient requested cancellation", label: "Patient requested cancellation" },
  { value: "Consulting Doctor unavailable", label: "Consulting Doctor unavailable" },
  { value: "Rescheduled to a different date", label: "Rescheduled to a different date" },
  { value: "Duplicate or test booking", label: "Duplicate or test booking" },
  { value: "Patient did not attend (No Show)", label: "Patient did not attend (No Show)" },
];

export default function AppointmentsClient() {
  const [appointments, setAppointments] = useState<any[]>([]);
  const [stats, setStats] = useState<any>({});
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [dateFilter, setDateFilter] = useState("all");
  const [emergencyFilter, setEmergencyFilter] = useState("all");
  const [cancelTarget, setCancelTarget] = useState<any | null>(null);
  const [selectedAppointment, setSelectedAppointment] = useState<any | null>(null);

  const { decrementAppointments, decrementEmergency, refreshCounts } = useAdminCounts();

  // Pagination & Sorting state
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [totalCount, setTotalCount] = useState(0);
  const [sortBy, setSortBy] = useState<string>("createdAt");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");

  const fetchAppointments = useCallback(async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (statusFilter !== "all") params.set("status", statusFilter);
      if (dateFilter !== "all") params.set("dateFilter", dateFilter);
      if (emergencyFilter === "emergency") params.set("emergency", "true");
      if (search.trim()) params.set("search", search.trim());
      params.set("page", String(page));
      params.set("limit", String(pageSize));
      params.set("sortBy", sortBy);
      params.set("sortOrder", sortOrder);

      const res = await fetch(`/api/admin/appointments?${params.toString()}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setAppointments(data.appointments || []);
      setStats(data.stats || {});
      if (data.pagination) {
        setTotalCount(data.pagination.total || 0);
      }
      if (typeof window !== "undefined") {
        window.dispatchEvent(new CustomEvent("admin:refresh-counts"));
      }
    } catch (err: any) {
      toast.error(err.message || "Failed to fetch appointments");
    } finally {
      setLoading(false);
    }
  }, [statusFilter, dateFilter, emergencyFilter, search, page, pageSize, sortBy, sortOrder]);

  useEffect(() => {
    fetchAppointments();
    const interval = setInterval(() => {
      if (typeof document !== "undefined" && document.visibilityState === "visible") {
        fetchAppointments();
      }
    }, 60_000);
    return () => clearInterval(interval);
  }, [fetchAppointments]);

  const handleSort = (field: string) => {
    if (sortBy === field) {
      setSortOrder((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortBy(field);
      setSortOrder("asc");
    }
    setPage(1);
  };

  const handleSearchSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    setPage(1);
    fetchAppointments();
  };

  const updateStatus = async (id: string, newStatus: string, reason?: string) => {
    const prevAppt = appointments.find((a) => a._id === id);
    if (prevAppt?.status === "cancelled") {
      toast.error("Cancelled appointments are locked and cannot be modified.");
      return;
    }

    const oldStatus = prevAppt?.status || "pending";

    // Optimistic in-place update for instant responsiveness
    setAppointments((prev) =>
      prev.map((a) =>
        a._id === id
          ? {
              ...a,
              status: newStatus,
              ...(reason ? { cancellationReason: reason } : {}),
              ...(a.emergency ? { emergencyReviewed: true } : {}),
            }
          : a
      )
    );

    if (prevAppt?.emergency && !prevAppt.emergencyReviewed) {
      decrementEmergency(1);
    }
    if (oldStatus === "pending" && newStatus !== "pending") {
      decrementAppointments(1);
    }

    try {
      const payload: any = { status: newStatus };
      if (reason) payload.cancellationReason = reason;

      const res = await fetch(`/api/admin/appointments/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      toast.success(
        newStatus === "cancelled"
          ? "Appointment cancelled successfully"
          : `Appointment marked as ${newStatus}`
      );
    } catch (err: any) {
      // Revert row on failure
      setAppointments((prev) =>
        prev.map((a) => (a._id === id ? prevAppt : a))
      );
      refreshCounts();
      toast.error(err.message || "Failed to update status");
    }
  };

  const exportToCSV = () => {
    if (appointments.length === 0) {
      toast.error("No appointments to export");
      return;
    }

    const headers = [
      "Patient Name",
      "Phone Number",
      "Email",
      "Department",
      "Doctor",
      "Date",
      "Time Slot",
      "Emergency",
      "Status",
      "Submitted At",
    ];

    const rows = appointments.map((a) => [
      `"${a.patientName || ""}"`,
      `"${a.phoneNumber || ""}"`,
      `"${a.email || ""}"`,
      `"${a.department || ""}"`,
      `"${a.selectedDoctor || ""}"`,
      `"${a.appointmentDate ? new Date(a.appointmentDate).toLocaleDateString("en-IN") : ""}"`,
      `"${a.timeSlot || ""}"`,
      a.emergency ? "YES" : "NO",
      a.status,
      `"${new Date(a.createdAt).toLocaleString("en-IN")}"`,
    ]);

    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute(
      "download",
      `Synergy_Appointments_${new Date().toISOString().slice(0, 10)}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("CSV file downloaded successfully!");
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground flex items-center gap-2.5">
            <CalendarCheck className="w-6 h-6 text-primary" />
            Patient Appointments Hub
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
            Manage incoming appointment bookings, emergency priority triage, and doctor allocations.
          </p>
        </div>

        <Button
          onClick={exportToCSV}
          variant="outline"
          className="gap-2 text-xs font-semibold border-border bg-card hover:bg-muted"
        >
          <Download className="w-4 h-4 text-muted-foreground" /> Export CSV / Excel
        </Button>
      </div>

      {/* Filter Stats Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <button
          onClick={() => {
            setStatusFilter("all");
            setEmergencyFilter("all");
          }}
          className={`p-3 rounded-xl border text-left transition-all ${
            statusFilter === "all" && emergencyFilter === "all"
              ? "border-primary bg-primary/10 shadow-xs ring-1 ring-primary/30"
              : "border-border bg-card hover:border-primary/40 hover:bg-accent/40"
          }`}
        >
          <div className="text-[11px] text-muted-foreground font-semibold uppercase tracking-wider">
            Total Bookings
          </div>
          <div className="text-xl font-bold text-foreground mt-0.5">
            {stats.total ?? 0}
          </div>
        </button>

        <button
          onClick={() => {
            setStatusFilter("pending");
            setEmergencyFilter("all");
          }}
          className={`p-3 rounded-xl border text-left transition-all ${
            statusFilter === "pending"
              ? "border-amber-500 bg-amber-500/10 shadow-xs ring-1 ring-amber-500/30"
              : "border-border bg-card hover:border-amber-500/40 hover:bg-amber-500/5"
          }`}
        >
          <div className="text-[11px] text-amber-500 font-semibold uppercase tracking-wider">
            Pending Action
          </div>
          <div className="text-xl font-bold text-amber-500 mt-0.5">
            {stats.pending ?? 0}
          </div>
        </button>

        <button
          onClick={() => {
            setStatusFilter("confirmed");
            setEmergencyFilter("all");
          }}
          className={`p-3 rounded-xl border text-left transition-all ${
            statusFilter === "confirmed"
              ? "border-emerald-500 bg-emerald-500/10 shadow-xs ring-1 ring-emerald-500/30"
              : "border-border bg-card hover:border-emerald-500/40 hover:bg-emerald-500/5"
          }`}
        >
          <div className="text-[11px] text-emerald-500 font-semibold uppercase tracking-wider">
            Confirmed
          </div>
          <div className="text-xl font-bold text-emerald-500 mt-0.5">
            {stats.confirmed ?? 0}
          </div>
        </button>

        <button
          onClick={() => {
            setEmergencyFilter("emergency");
            setStatusFilter("all");
          }}
          className={`p-3 rounded-xl border text-left transition-all ${
            emergencyFilter === "emergency"
              ? "border-destructive bg-destructive/10 shadow-xs ring-1 ring-destructive/30"
              : "border-border bg-card hover:border-destructive/40 hover:bg-destructive/5"
          }`}
        >
          <div className="text-[11px] text-destructive font-semibold uppercase tracking-wider">
            Emergency Cases
          </div>
          <div className="text-xl font-bold text-destructive mt-0.5">
            {stats.emergency ?? 0}
          </div>
        </button>
      </div>

      {/* Search & Filter Toolbar */}
      <Card className="rounded-xl border-border bg-card shadow-xs">
        <CardContent className="p-3.5">
          <form
            onSubmit={handleSearchSubmit}
            className="flex flex-col sm:flex-row items-center gap-3"
          >
            <div className="flex-1 w-full">
              <AdminSearchInput
                label="Search appointments by patient name, phone, department, or doctor"
                placeholder="Search by patient name, phone, department, or doctor..."
                value={search}
                onChange={(val) => {
                  setSearch(val);
                }}
                onClear={() => {
                  setSearch("");
                  setPage(1);
                }}
              />
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <Select
                value={statusFilter}
                onValueChange={(val) => {
                  setStatusFilter(val);
                  setPage(1);
                }}
              >
                <SelectTrigger className="h-9 text-xs w-[120px] border-border bg-background">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent className="border-border bg-popover">
                  <SelectItem value="all">All Statuses</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="confirmed">Confirmed</SelectItem>
                  <SelectItem value="cancelled">Cancelled</SelectItem>
                </SelectContent>
              </Select>

              <DateRangeFilter
                value={dateFilter}
                onChange={(val) => {
                  setDateFilter(val);
                  setPage(1);
                }}
                syncWithUrl={false}
              />

              <Button
                type="submit"
                size="sm"
                className="bg-primary hover:bg-primary/90 text-primary-foreground text-xs h-9 px-4 font-semibold shrink-0"
              >
                Filter
              </Button>

              <Button
                variant="outline"
                size="sm"
                type="button"
                onClick={() => fetchAppointments()}
                disabled={loading}
                className="h-9 w-9 p-0 border-border bg-background shrink-0"
                aria-label="Refresh appointments list"
              >
                <RotateCw className={`h-4 w-4 text-muted-foreground ${loading ? "animate-spin" : ""}`} />
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Appointments Table */}
      <Card className="rounded-xl border-border bg-card shadow-xs overflow-hidden">
        <CardContent className="p-0">
          {loading ? (
            <div className="p-6">
              <Table>
                <TableBody>
                  <DataTableSkeletonRows columns={6} rows={5} />
                </TableBody>
              </Table>
            </div>
          ) : appointments.length === 0 ? (
            <DataTableEmptyState
              title="No appointments found"
              description="No patient bookings match your current search or status filter."
              onClearFilters={() => {
                setSearch("");
                setStatusFilter("all");
                setEmergencyFilter("all");
                setPage(1);
              }}
            />
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader className="sticky top-0 bg-card z-10 border-b border-border shadow-xs">
                  <TableRow className="border-border hover:bg-transparent">
                    <TableHead className="py-3 px-6 text-xs font-semibold">
                      <DataTableColumnHeader
                        title="Patient"
                        field="patientName"
                        currentSortField={sortBy}
                        currentSortOrder={sortOrder}
                        onSort={handleSort}
                      />
                    </TableHead>
                    <TableHead className="py-3 px-4 text-xs font-semibold">Contact</TableHead>
                    <TableHead className="py-3 px-4 text-xs font-semibold">
                      <DataTableColumnHeader
                        title="Department"
                        field="department"
                        currentSortField={sortBy}
                        currentSortOrder={sortOrder}
                        onSort={handleSort}
                      />
                    </TableHead>
                    <TableHead className="py-3 px-4 text-xs font-semibold">
                      <DataTableColumnHeader
                        title="Date / Slot"
                        field="appointmentDate"
                        currentSortField={sortBy}
                        currentSortOrder={sortOrder}
                        onSort={handleSort}
                      />
                    </TableHead>
                    <TableHead className="py-3 px-4 text-xs font-semibold">Priority / Status</TableHead>
                    <TableHead className="py-3 px-6 text-xs font-semibold text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {appointments.map((a) => (
                    <TableRow
                      key={a._id}
                      onClick={() => setSelectedAppointment(a)}
                      className={`border-border hover:bg-muted/40 transition-colors cursor-pointer ${
                        a.emergency ? "bg-destructive/5" : ""
                      }`}
                    >
                      <TableCell className="py-3.5 px-6">
                        <div className="font-semibold text-card-foreground flex items-center gap-1.5">
                          {a.patientName}
                          {a.emergency && (
                            <Badge
                              variant="destructive"
                              className="text-[9px] px-1.5 py-0 uppercase tracking-wider"
                            >
                              Emergency
                            </Badge>
                          )}
                        </div>
                        {a.insurance && (
                          <div className="text-[10px] text-muted-foreground mt-0.5">
                            Insurance: {a.insurance}
                          </div>
                        )}
                      </TableCell>

                      <TableCell className="py-3.5 px-4" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center gap-1 text-card-foreground font-medium text-xs">
                          <Phone className="w-3 h-3 text-muted-foreground" />
                          <a href={`tel:${a.phoneNumber}`} className="hover:underline">
                            {a.phoneNumber}
                          </a>
                        </div>
                        {a.email && (
                          <div className="flex items-center gap-1 text-[11px] text-muted-foreground mt-0.5">
                            <Mail className="w-3 h-3 text-muted-foreground" />
                            {a.email}
                          </div>
                        )}
                      </TableCell>

                      <TableCell className="py-3.5 px-4">
                        <div className="font-medium text-card-foreground text-xs">
                          {a.department || "General OPD"}
                        </div>
                        <div className="text-muted-foreground text-[11px]">
                          {a.selectedDoctor || "Any Available"}
                        </div>
                      </TableCell>

                      <TableCell className="py-3.5 px-4">
                        <div className="font-medium text-card-foreground text-xs">
                          {a.appointmentDate
                            ? new Date(a.appointmentDate).toLocaleDateString("en-IN", {
                                day: "numeric",
                                month: "short",
                                year: "numeric",
                              })
                            : "Flexible"}
                        </div>
                        {a.timeSlot && (
                          <div className="text-muted-foreground text-[11px] flex items-center gap-1">
                            <Clock className="w-3 h-3" /> {a.timeSlot}
                          </div>
                        )}
                      </TableCell>

                      <TableCell className="py-3.5 px-4">
                        <Badge
                          variant="outline"
                          className={`capitalize text-[11px] font-semibold ${
                            a.status === "confirmed"
                              ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                              : a.status === "cancelled"
                              ? "bg-destructive/10 text-destructive border-destructive/20"
                              : "bg-amber-500/10 text-amber-400 border-amber-500/20"
                          }`}
                        >
                          {a.status}
                        </Badge>
                      </TableCell>

                      <TableCell className="py-3.5 px-6 text-right" onClick={(e) => e.stopPropagation()}>
                        {a.status === "cancelled" ? (
                          <div className="inline-flex items-center gap-1.5">
                            <Button
                              size="sm"
                              variant="ghost"
                              type="button"
                              onClick={() => setSelectedAppointment(a)}
                              aria-label={`View full appointment details for ${a.patientName}`}
                              className="min-h-[44px] sm:min-h-[28px] h-auto sm:h-7 px-2.5 text-xs sm:text-[11px] text-muted-foreground hover:text-foreground hover:bg-muted"
                            >
                              <Eye className="size-3.5 sm:mr-1" />
                              <span className="hidden sm:inline">Details</span>
                            </Button>
                            <Badge variant="outline" className="text-muted-foreground border-border text-[11px] py-0.5 px-2 font-normal">
                              Cancelled
                            </Badge>
                          </div>
                        ) : (
                          <div className="inline-flex items-center gap-1.5">
                            <Button
                              size="sm"
                              variant="ghost"
                              type="button"
                              onClick={() => {
                                if (a.emergency && !a.emergencyReviewed) {
                                  decrementEmergency(1);
                                }
                                setSelectedAppointment(a);
                              }}
                              aria-label={`View full appointment details for ${a.patientName}`}
                              className="min-h-[44px] sm:min-h-[28px] h-auto sm:h-7 px-2.5 text-xs sm:text-[11px] text-muted-foreground hover:text-foreground hover:bg-muted"
                            >
                              <Eye className="size-3.5 sm:mr-1" />
                              <span className="hidden sm:inline">Details</span>
                            </Button>
                            {a.status !== "confirmed" && (
                              <Button
                                size="sm"
                                variant="ghost"
                                type="button"
                                onClick={() => updateStatus(a._id, "confirmed")}
                                className="min-h-[44px] sm:min-h-[28px] h-auto sm:h-7 px-2.5 text-xs sm:text-[11px] text-emerald-400 hover:bg-emerald-500/10"
                              >
                                Confirm
                              </Button>
                            )}
                            <Button
                              size="sm"
                              variant="ghost"
                              type="button"
                              onClick={() => setCancelTarget(a)}
                              className="min-h-[44px] sm:min-h-[28px] h-auto sm:h-7 px-2.5 text-xs sm:text-[11px] text-destructive hover:bg-destructive/10"
                            >
                              Cancel
                            </Button>
                          </div>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}

          {/* Pagination Footer */}
          {!loading && appointments.length > 0 && (
            <DataTablePagination
              page={page}
              pageSize={pageSize}
              totalCount={totalCount}
              onPageChange={(newPage) => setPage(newPage)}
              onPageSizeChange={(newSize) => {
                setPageSize(newSize);
                setPage(1);
              }}
            />
          )}
        </CardContent>
      </Card>

      {/* Slide-over Patient Appointment Details Sheet */}
      <AppointmentDetailsSheet
        appointment={selectedAppointment}
        open={Boolean(selectedAppointment)}
        onOpenChange={(open) => !open && setSelectedAppointment(null)}
        onStatusChange={() => fetchAppointments()}
      />

      {/* Appointment Cancellation Confirmation Modal with Audit Reason */}
      <ConfirmDialog
        open={Boolean(cancelTarget)}
        onClose={() => setCancelTarget(null)}
        onConfirm={(reason) => {
          if (cancelTarget) {
            updateStatus(cancelTarget._id, "cancelled", reason);
          }
        }}
        title="Cancel Patient Appointment?"
        description={
          cancelTarget ? (
            <span>
              Are you sure you want to cancel the booking for{" "}
              <strong className="text-foreground">{cancelTarget.patientName}</strong> (
              {cancelTarget.department || "General OPD"}, {cancelTarget.timeSlot || "Flexible"})?
              This action will notify the patient and free up the doctor&apos;s consultation slot.
            </span>
          ) : (
            "Cancel this appointment?"
          )
        }
        confirmLabel="Cancel Appointment"
        cancelLabel="Keep Booking"
        variant="destructive"
        requireReason={true}
        reasonLabel="Cancellation Reason (required for patient records & audit)"
        reasonOptions={CANCELLATION_REASONS}
      />
    </div>
  );
}
