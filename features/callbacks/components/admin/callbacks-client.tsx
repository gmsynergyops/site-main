"use client";

import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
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
import { DateRangeFilter } from "@shared/components/admin/date-range-filter";
import { useAdminCounts } from "@shared/components/admin/admin-counts-context";
import {
  DataTablePagination,
  DataTableSkeletonRows,
  DataTableEmptyState,
} from "@shared/components/admin/data-table-helpers";
import { PhoneCall, Phone, CheckCircle2, Trash2, Loader2, MessageSquarePlus, Clock, RotateCw } from "lucide-react";

export default function CallbacksClient() {
  const [callbacks, setCallbacks] = useState<any[]>([]);
  const [stats, setStats] = useState<any>({});
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("all");
  const [dateFilter, setDateFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<any | null>(null);

  const { decrementCallbacks, refreshCounts } = useAdminCounts();

  // Pagination
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [totalCount, setTotalCount] = useState(0);

  // Follow-up notes modal
  const [notesTarget, setNotesTarget] = useState<any | null>(null);
  const [noteText, setNoteText] = useState("");
  const [noteStatus, setNoteStatus] = useState("called");
  const [savingNote, setSavingNote] = useState(false);

  const fetchCallbacks = useCallback(async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (statusFilter !== "all") params.set("status", statusFilter);
      if (dateFilter !== "all") params.set("dateFilter", dateFilter);
      if (search.trim()) params.set("search", search.trim());
      params.set("page", String(page));
      params.set("limit", String(pageSize));

      const res = await fetch(`/api/admin/callbacks?${params.toString()}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setCallbacks(data.callbacks || []);
      setStats(data.stats || {});
      if (data.pagination) {
        setTotalCount(data.pagination.total || 0);
      }
      if (typeof window !== "undefined") {
        window.dispatchEvent(new CustomEvent("admin:refresh-counts"));
      }
    } catch (err: any) {
      toast.error(err.message || "Failed to fetch callback requests");
    } finally {
      setLoading(false);
    }
  }, [statusFilter, dateFilter, search, page, pageSize]);

  useEffect(() => {
    fetchCallbacks();
    const interval = setInterval(() => {
      if (typeof document !== "undefined" && document.visibilityState === "visible") {
        fetchCallbacks();
      }
    }, 60_000);
    return () => clearInterval(interval);
  }, [fetchCallbacks]);

  const updateStatus = async (id: string, newStatus: string) => {
    const prevCallback = callbacks.find((c) => c._id === id);
    const oldStatus = prevCallback?.status || "pending";

    // Optimistic in-place update of that single row!
    setCallbacks((prev) =>
      prev.map((c) => (c._id === id ? { ...c, status: newStatus } : c))
    );

    if (oldStatus === "pending" && newStatus === "called") {
      decrementCallbacks(1);
    }

    try {
      const res = await fetch(`/api/admin/callbacks/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      if (typeof window !== "undefined") {
        window.dispatchEvent(new CustomEvent("admin:refresh-counts"));
      }

      toast.success(`Callback marked as ${newStatus}`, {
        action: {
          label: "Undo",
          onClick: () => updateStatus(id, oldStatus),
        },
      });
    } catch (err: any) {
      // Revert in-place on error
      setCallbacks((prev) =>
        prev.map((c) => (c._id === id ? { ...c, status: oldStatus } : c))
      );
      refreshCounts();
      toast.error(err.message || "Failed to update callback status");
    }
  };

  const handleSaveNotes = async () => {
    if (!notesTarget) return;
    try {
      setSavingNote(true);
      const res = await fetch(`/api/admin/callbacks/${notesTarget._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ notes: noteText, status: noteStatus }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      toast.success("Follow-up remarks saved");
      setNotesTarget(null);
      fetchCallbacks();
    } catch (err: any) {
      toast.error(err.message || "Failed to save remarks");
    } finally {
      setSavingNote(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const res = await fetch(`/api/admin/callbacks/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      toast.success("Callback lead deleted");
      fetchCallbacks();
    } catch (err: any) {
      toast.error(err.message || "Failed to delete callback");
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground flex items-center gap-2.5">
            <PhoneCall className="w-6 h-6 text-primary" />
            Patient Callback Requests
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
            Follow up with prospective patients who requested a direct callback from the hospital desk.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            size="sm"
            type="button"
            variant={statusFilter === "all" ? "default" : "outline"}
            onClick={() => {
              setStatusFilter("all");
              setPage(1);
            }}
            className={`text-xs h-8 ${
              statusFilter === "all"
                ? "bg-primary text-primary-foreground font-semibold"
                : "border-border bg-card text-muted-foreground hover:bg-muted"
            }`}
          >
            All Leads ({stats.total ?? 0})
          </Button>
          <Button
            size="sm"
            type="button"
            variant={statusFilter === "pending" ? "default" : "outline"}
            onClick={() => {
              setStatusFilter("pending");
              setPage(1);
            }}
            className={`text-xs h-8 ${
              statusFilter === "pending"
                ? "bg-amber-600 text-white font-semibold"
                : "border-border bg-card text-muted-foreground hover:bg-muted"
            }`}
          >
            Pending Call ({stats.pending ?? 0})
          </Button>
          <Button
            size="sm"
            type="button"
            variant={statusFilter === "called" ? "default" : "outline"}
            onClick={() => {
              setStatusFilter("called");
              setPage(1);
            }}
            className={`text-xs h-8 ${
              statusFilter === "called"
                ? "bg-emerald-600 text-white font-semibold"
                : "border-border bg-card text-muted-foreground hover:bg-muted"
            }`}
          >
            Contacted ({stats.called ?? 0})
          </Button>
        </div>
      </div>

      {/* Search Toolbar */}
      <Card className="rounded-xl border-border bg-card shadow-xs">
        <CardContent className="p-3.5">
          <div className="flex flex-col sm:flex-row items-center gap-3">
            <div className="flex-1 w-full">
              <AdminSearchInput
                label="Search callbacks by patient name or phone number"
                placeholder="Search by patient name, phone number, or notes..."
                value={search}
                onChange={(val) => {
                  setSearch(val);
                  setPage(1);
                }}
                onClear={() => {
                  setSearch("");
                  setPage(1);
                }}
              />
            </div>
            <div className="flex items-center gap-2 self-end sm:self-auto shrink-0">
              <DateRangeFilter
                value={dateFilter}
                onChange={(val) => {
                  setDateFilter(val);
                  setPage(1);
                }}
                syncWithUrl={false}
              />
              <Button
                variant="outline"
                size="sm"
                type="button"
                onClick={() => fetchCallbacks()}
                disabled={loading}
                className="h-9 w-9 p-0 border-border bg-background"
                aria-label="Refresh callbacks list"
              >
                <RotateCw className={`h-4 w-4 text-muted-foreground ${loading ? "animate-spin" : ""}`} />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Table */}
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
          ) : callbacks.length === 0 ? (
            <DataTableEmptyState
              title="No callback leads found"
              description="No callback inquiries match your current search or status filter."
              onClearFilters={() => {
                setSearch("");
                setStatusFilter("all");
                setPage(1);
              }}
            />
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader className="sticky top-0 bg-card z-10 border-b border-border shadow-xs">
                  <TableRow className="border-border hover:bg-transparent">
                    <TableHead className="py-3 px-6 text-xs font-semibold">Name</TableHead>
                    <TableHead className="py-3 px-4 text-xs font-semibold">Phone Number</TableHead>
                    <TableHead className="py-3 px-4 text-xs font-semibold">Submitted At</TableHead>
                    <TableHead className="py-3 px-4 text-xs font-semibold">Status</TableHead>
                    <TableHead className="py-3 px-4 text-xs font-semibold">Handled By / Notes</TableHead>
                    <TableHead className="py-3 px-6 text-xs font-semibold text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {callbacks.map((c) => (
                    <TableRow key={c._id} className="border-border hover:bg-muted/40 transition-colors">
                      <TableCell className="py-3.5 px-6 font-semibold text-card-foreground">
                        {c.name}
                      </TableCell>
                      <TableCell className="py-3.5 px-4">
                        <a
                          href={`tel:${c.number}`}
                          className="font-medium text-primary hover:underline flex items-center gap-1.5 text-xs"
                        >
                          <Phone className="w-3.5 h-3.5 text-primary" />
                          {c.number}
                        </a>
                      </TableCell>
                      <TableCell className="py-3.5 px-4 text-muted-foreground text-[11px] font-mono">
                        {new Date(c.createdAt).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </TableCell>
                      <TableCell className="py-3.5 px-4">
                        <Badge
                          variant="outline"
                          className={`capitalize text-[10px] font-semibold ${
                            c.status === "called"
                              ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                              : "bg-amber-500/10 text-amber-400 border-amber-500/20"
                          }`}
                        >
                          {c.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="py-3.5 px-4 text-muted-foreground text-[11px]">
                        <div>{c.calledBy || "—"}</div>
                        {c.notes && (
                          <p className="text-[10px] text-muted-foreground/80 line-clamp-1 italic mt-0.5">
                            &ldquo;{c.notes}&rdquo;
                          </p>
                        )}
                      </TableCell>
                      <TableCell className="py-3.5 px-6 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <Button
                            size="sm"
                            variant="outline"
                            type="button"
                            onClick={() => {
                              setNotesTarget(c);
                              setNoteText(c.notes || "");
                              setNoteStatus(c.status || "called");
                            }}
                            aria-label={`Add or edit follow-up notes for ${c.name}`}
                            className="min-h-[44px] sm:min-h-[28px] h-auto sm:h-7 px-2.5 text-xs sm:text-[11px] text-muted-foreground hover:text-foreground border-border bg-background gap-1"
                          >
                            <MessageSquarePlus className="size-3.5" />
                            <span className="hidden sm:inline">{c.notes ? "Edit Note" : "Add Note"}</span>
                          </Button>
                          {c.status !== "called" && (
                            <Button
                              size="sm"
                              type="button"
                              onClick={() => updateStatus(c._id, "called")}
                              className="min-h-[44px] sm:min-h-[28px] h-auto sm:h-7 px-2.5 text-xs sm:text-[11px] bg-emerald-600 hover:bg-emerald-700 text-white gap-1 font-medium"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" /> Mark Called
                            </Button>
                          )}
                          <Button
                            size="sm"
                            variant="ghost"
                            type="button"
                            onClick={() => setDeleteTarget(c)}
                            aria-label={`Delete callback request from ${c.name}`}
                            className="min-h-[44px] min-w-[44px] sm:min-h-[28px] sm:min-w-[28px] h-auto sm:h-7 w-auto sm:w-7 p-0 flex items-center justify-center text-destructive hover:bg-destructive/10"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}

          {/* Pagination Footer */}
          {!loading && callbacks.length > 0 && (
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

      {/* Follow-up Notes Dialog */}
      <Dialog open={Boolean(notesTarget)} onOpenChange={(open) => !open && setNotesTarget(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-base font-bold flex items-center gap-2">
              <PhoneCall className="size-4.5 text-primary" />
              Follow-Up Remarks &bull; {notesTarget?.name}
            </DialogTitle>
            <DialogDescription className="text-xs">
              Record conversation notes from calling <strong className="text-foreground">{notesTarget?.number}</strong>.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">Update Lead Status</Label>
              <Select value={noteStatus} onValueChange={setNoteStatus}>
                <SelectTrigger className="h-9 text-xs border-border bg-background">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="border-border bg-popover">
                  <SelectItem value="called">Contacted / Called</SelectItem>
                  <SelectItem value="not_reachable">Not Reachable / Busy</SelectItem>
                  <SelectItem value="pending">Pending Further Action</SelectItem>
                  <SelectItem value="closed">Closed / Converted</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">Call Remarks / Staff Notes</Label>
              <Textarea
                placeholder="e.g. Spoke with patient. Interested in Dr. Alok Tiwari consultation on Saturday morning..."
                value={noteText}
                onChange={(e) => setNoteText(e.target.value)}
                className="text-xs min-h-[100px] border-border bg-background"
              />
            </div>
          </div>

          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setNotesTarget(null)}
              className="text-xs"
            >
              Cancel
            </Button>
            <Button
              type="button"
              size="sm"
              disabled={savingNote}
              onClick={handleSaveNotes}
              className="text-xs bg-primary text-primary-foreground font-semibold gap-1.5"
            >
              {savingNote ? <Loader2 className="size-3.5 animate-spin" /> : <CheckCircle2 className="size-3.5" />}
              Save Remarks
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) {
            handleDelete(deleteTarget._id);
          }
        }}
        title="Delete Callback Request?"
        description={
          deleteTarget ? (
            <span>
              Are you sure you want to permanently delete the callback lead for{" "}
              <strong className="text-foreground">{deleteTarget.name}</strong> (
              <span className="font-mono text-foreground">{deleteTarget.number}</span>)?
              This inquiry will be permanently removed from hospital follow-up queues.
            </span>
          ) : (
            "Delete this callback inquiry?"
          )
        }
        confirmLabel="Delete Lead"
        cancelLabel="Keep Lead"
        variant="destructive"
      />
    </div>
  );
}
