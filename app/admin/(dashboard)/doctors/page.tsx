"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetFooter,
} from "@/components/ui/sheet";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { toast } from "sonner";
import { AdminSearchInput } from "@/components/admin/admin-search-input";
import {
  Stethoscope,
  Plus,
  Pencil,
  Trash2,
  Loader2,
  Search,
  Calendar,
  Clock,
  UserCheck,
  RefreshCw,
  MoreVertical,
  CheckCircle2,
  FileEdit,
  Sparkles,
  ExternalLink,
  Copy,
  AlertCircle,
  Building2,
  Save,
  Send,
  RotateCcw,
  LayoutGrid,
  List,
} from "lucide-react";
import Image from "next/image";
import { ImageKitUploader } from "@/components/admin/ImageKitUploader";

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const LOCAL_STORAGE_DRAFT_KEY = "synergy_admin_doctor_form_draft";

interface AvailabilityItem {
  day: string;
  timeEn: string;
  timeHi: string;
}

interface DoctorFormData {
  _id?: string;
  slug: string;
  nameEn: string;
  nameHi: string;
  departmentSlug: string;
  departmentEn: string;
  departmentHi: string;
  qualificationEn: string;
  qualificationHi: string;
  experienceYears: string;
  image: string;
  isSenior: boolean;
  order: number;
  isActive: boolean;
  status: "published" | "draft";
  opdRoom: string;
  languages: string[];
  shortBioEn: string;
  shortBioHi: string;
  availability: AvailabilityItem[];
}

const DEFAULT_FORM_DATA: DoctorFormData = {
  slug: "",
  nameEn: "",
  nameHi: "",
  departmentSlug: "surgical-oncology",
  departmentEn: "Surgical Oncology",
  departmentHi: "सर्जिकल ऑन्कोलॉजी",
  qualificationEn: "",
  qualificationHi: "",
  experienceYears: "10+",
  image: "/doctors/default-doctor.webp",
  isSenior: false,
  order: 1,
  isActive: true,
  status: "published",
  opdRoom: "OPD-102",
  languages: ["Hindi", "English"],
  shortBioEn: "",
  shortBioHi: "",
  availability: [
    { day: "Mon", timeEn: "10:00 AM - 5:00 PM", timeHi: "सुबह 10:00 - शाम 5:00" },
    { day: "Tue", timeEn: "10:00 AM - 5:00 PM", timeHi: "सुबह 10:00 - शाम 5:00" },
    { day: "Wed", timeEn: "10:00 AM - 5:00 PM", timeHi: "सुबह 10:00 - शाम 5:00" },
    { day: "Thu", timeEn: "10:00 AM - 5:00 PM", timeHi: "सुबह 10:00 - शाम 5:00" },
    { day: "Fri", timeEn: "10:00 AM - 5:00 PM", timeHi: "सुबह 10:00 - शाम 5:00" },
  ],
};

export default function DoctorsManagerPage() {
  const [doctors, setDoctors] = useState<any[]>([]);
  const [departments, setDepartments] = useState<any[]>([]);
  const [stats, setStats] = useState({ total: 0, published: 0, draft: 0, seniorCount: 0 });
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [search, setSearch] = useState("");
  const [selectedDept, setSelectedDept] = useState("all");
  const [statusFilter, setStatusFilter] = useState<"all" | "published" | "draft">("all");
  const [seniorFilter, setSeniorFilter] = useState(false);
  const [viewMode, setViewMode] = useState<"cards" | "table">("cards");

  useEffect(() => {
    try {
      const saved = localStorage.getItem("synergy_admin_doctors_view_mode");
      if (saved === "table" || saved === "cards") {
        setViewMode(saved);
      }
    } catch {
      // Ignored
    }
  }, []);

  const handleViewModeChange = (mode: "cards" | "table") => {
    setViewMode(mode);
    try {
      localStorage.setItem("synergy_admin_doctors_view_mode", mode);
    } catch {
      // Ignored
    }
  };

  // Drawer & Form states
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("basic");
  const [saving, setSaving] = useState(false);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [editingDoc, setEditingDoc] = useState<any | null>(null);
  const [formData, setFormData] = useState<DoctorFormData>(DEFAULT_FORM_DATA);
  const [hasLocalDraft, setHasLocalDraft] = useState(false);
  const [draftSavedAt, setDraftSavedAt] = useState<string | null>(null);

  // Load doctors and departments
  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      const query = new URLSearchParams();
      if (selectedDept !== "all") query.set("department", selectedDept);
      if (statusFilter !== "all") query.set("status", statusFilter);
      if (seniorFilter) query.set("senior", "true");
      if (search) query.set("search", search);

      const [docRes, deptRes] = await Promise.all([
        fetch(`/api/admin/doctors?${query.toString()}`),
        fetch("/api/admin/departments"),
      ]);

      const docJson = await docRes.json();
      const deptJson = await deptRes.json();

      if (docJson.success) {
        setDoctors(docJson.doctors || []);
        if (docJson.stats) setStats(docJson.stats);
      }
      if (deptJson.success) {
        setDepartments(deptJson.departments || []);
      }
    } catch {
      toast.error("Failed to load doctor profiles");
    } finally {
      setLoading(false);
    }
  }, [selectedDept, statusFilter, seniorFilter, search]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Check LocalStorage for auto-saved draft
  useEffect(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_DRAFT_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && parsed.data && parsed.savedAt) {
          setHasLocalDraft(true);
          setDraftSavedAt(new Date(parsed.savedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
        }
      }
    } catch {
      // ignore
    }
  }, []);

  // Debounced auto-save to LocalStorage when filling form
  useEffect(() => {
    if (!drawerOpen) return;
    const timer = setTimeout(() => {
      // Only auto-save if user entered a name
      if (formData.nameEn || formData.nameHi) {
        localStorage.setItem(
          LOCAL_STORAGE_DRAFT_KEY,
          JSON.stringify({ data: formData, savedAt: new Date().toISOString() })
        );
        setHasLocalDraft(true);
        setDraftSavedAt(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
      }
    }, 1200);

    return () => clearTimeout(timer);
  }, [formData, drawerOpen]);

  const restoreLocalDraft = () => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_DRAFT_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.data) {
          setFormData(parsed.data);
          toast.success("Local draft restored successfully");
        }
      }
    } catch {
      toast.error("Failed to restore draft");
    }
  };

  const discardLocalDraft = () => {
    localStorage.removeItem(LOCAL_STORAGE_DRAFT_KEY);
    setHasLocalDraft(false);
    setDraftSavedAt(null);
    toast.info("Local draft discarded");
  };

  const openCreateDrawer = () => {
    setEditingDoc(null);
    setActiveTab("basic");
    setFormData({
      ...DEFAULT_FORM_DATA,
      departmentSlug: departments[0]?.slug || "surgical-oncology",
      departmentEn: departments[0]?.nameEn || "Surgical Oncology",
      departmentHi: departments[0]?.nameHi || "सर्जिकल ऑन्कोलॉजी",
      order: doctors.length + 1,
    });
    setDrawerOpen(true);
  };

  const openEditDrawer = (doc: any) => {
    setEditingDoc(doc);
    setActiveTab("basic");
    setFormData({
      _id: doc._id,
      slug: doc.slug,
      nameEn: doc.nameEn,
      nameHi: doc.nameHi,
      departmentSlug: doc.departmentSlug || "surgical-oncology",
      departmentEn: doc.departmentEn || "Surgical Oncology",
      departmentHi: doc.departmentHi || "सर्जिकल ऑन्कोलॉजी",
      qualificationEn: doc.qualificationEn || "",
      qualificationHi: doc.qualificationHi || "",
      experienceYears: doc.experienceYears || "10+",
      image: doc.image || "/doctors/default-doctor.webp",
      isSenior: Boolean(doc.isSenior),
      order: doc.order || 0,
      isActive: doc.isActive !== false,
      status: doc.status === "draft" ? "draft" : "published",
      opdRoom: doc.opdRoom || "OPD-102",
      languages: doc.languages || ["Hindi", "English"],
      shortBioEn: doc.shortBioEn || "",
      shortBioHi: doc.shortBioHi || "",
      availability: doc.availability || [],
    });
    setDrawerOpen(true);
  };

  // Availability handlers
  const toggleWeekday = (day: string) => {
    setFormData((prev) => {
      const exists = prev.availability.some((a) => a.day === day);
      if (exists) {
        return {
          ...prev,
          availability: prev.availability.filter((a) => a.day !== day),
        };
      } else {
        return {
          ...prev,
          availability: [
            ...prev.availability,
            { day, timeEn: "10:00 AM - 5:00 PM", timeHi: "सुबह 10:00 - शाम 5:00" },
          ],
        };
      }
    });
  };

  const updateAvailabilityTime = (day: string, timeEn: string, timeHi: string) => {
    setFormData((prev) => ({
      ...prev,
      availability: prev.availability.map((a) =>
        a.day === day ? { ...a, timeEn, timeHi } : a
      ),
    }));
  };

  // Submit Handler (Supports Draft vs Published)
  const handleSave = async (targetStatus: "published" | "draft") => {
    if (!formData.nameEn || !formData.nameHi) {
      toast.error("Please enter doctor name in English & Hindi");
      setActiveTab("basic");
      return;
    }

    try {
      setSaving(true);
      const isEditing = Boolean(editingDoc);
      const url = "/api/admin/doctors";
      const method = isEditing ? "PUT" : "POST";

      const payload = {
        ...formData,
        status: targetStatus,
      };

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to save doctor profile");
      }

      toast.success(
        targetStatus === "draft"
          ? "Doctor profile saved as Draft"
          : isEditing
          ? "Doctor profile published successfully"
          : "New Doctor added and published"
      );

      // Clean up local draft after successful save
      localStorage.removeItem(LOCAL_STORAGE_DRAFT_KEY);
      setHasLocalDraft(false);
      setDraftSavedAt(null);
      setDrawerOpen(false);
      loadData();
    } catch (err: any) {
      toast.error(err.message || "Failed to save doctor");
    } finally {
      setSaving(false);
    }
  };

  // Delete Handler
  const handleDelete = async (id: string) => {
    try {
      const res = await fetch(`/api/admin/doctors?id=${id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to delete");
      toast.success("Doctor deleted successfully");
      setDeleteConfirmId(null);
      loadData();
    } catch (err: any) {
      toast.error(err.message || "Deletion failed");
    }
  };

  // Sync All from Norms JSON
  const handleSyncNorms = async () => {
    try {
      setSyncing(true);
      const res = await fetch("/api/admin/doctors", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "sync-norm" }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Sync failed");
      toast.success(data.message || "Synced all doctors with norm JSON");
      loadData();
    } catch (err: any) {
      toast.error(err.message || "Norms synchronization failed");
    } finally {
      setSyncing(false);
    }
  };

  // Toggle quick status (Published <-> Draft)
  const toggleQuickStatus = async (doc: any) => {
    const nextStatus = doc.status === "draft" ? "published" : "draft";
    try {
      const res = await fetch("/api/admin/doctors", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ _id: doc._id, status: nextStatus }),
      });
      if (res.ok) {
        toast.success(`Doctor marked as ${nextStatus}`);
        loadData();
      }
    } catch {
      toast.error("Failed to update status");
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-border pb-5">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="size-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
              <Stethoscope className="size-5" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground">
                Doctors &amp; Medical Faculty
              </h1>
              <p className="text-xs text-muted-foreground">
                Manage doctor profiles, OPD schedules, ImageKit media, and draft publications.
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <Button
            variant="outline"
            size="sm"
            onClick={handleSyncNorms}
            disabled={syncing}
            className="text-xs gap-1.5 h-9"
          >
            <RefreshCw className={`size-3.5 ${syncing ? "animate-spin" : ""}`} />
            Sync from Norms
          </Button>
          <Button
            size="sm"
            onClick={openCreateDrawer}
            className="text-xs gap-1.5 h-9 font-semibold shadow-xs"
          >
            <Plus className="size-4" />
            Add New Doctor
          </Button>
        </div>
      </div>

      {/* Metrics Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <Card className="p-3.5 border-border bg-card/60 backdrop-blur-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs text-muted-foreground font-medium">Total Faculty</span>
            <Stethoscope className="size-4 text-primary" />
          </div>
          <p className="text-2xl font-bold mt-1 text-foreground">{stats.total}</p>
        </Card>
        <Card className="p-3.5 border-border bg-card/60 backdrop-blur-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">Published Live</span>
            <CheckCircle2 className="size-4 text-emerald-500" />
          </div>
          <p className="text-2xl font-bold mt-1 text-emerald-600 dark:text-emerald-400">{stats.published}</p>
        </Card>
        <Card className="p-3.5 border-border bg-card/60 backdrop-blur-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs text-amber-600 dark:text-amber-400 font-medium">Draft / Hidden</span>
            <FileEdit className="size-4 text-amber-500" />
          </div>
          <p className="text-2xl font-bold mt-1 text-amber-600 dark:text-amber-400">{stats.draft}</p>
        </Card>
        <Card className="p-3.5 border-border bg-card/60 backdrop-blur-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs text-primary font-medium">Senior Consultants</span>
            <UserCheck className="size-4 text-primary" />
          </div>
          <p className="text-2xl font-bold mt-1 text-foreground">{stats.seniorCount}</p>
        </Card>
      </div>

      {/* Search & Filters */}
      <Card className="p-3 border-border bg-card/40">
        <div className="flex flex-col sm:flex-row items-center gap-2.5">
          <div className="flex-1 w-full">
            <AdminSearchInput
              label="Search medical faculty by doctor name, qualification, department"
              placeholder="Search by doctor name, qualification, department..."
              value={search}
              onChange={setSearch}
            />
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto overflow-x-auto">
            {/* Status Tabs */}
            <div className="inline-flex rounded-lg border border-border bg-muted/40 p-0.5 text-xs">
              <button
                type="button"
                onClick={() => setStatusFilter("all")}
                className={`px-2.5 py-1 rounded-md font-medium transition-colors ${
                  statusFilter === "all" ? "bg-background text-foreground shadow-2xs" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                All ({stats.total})
              </button>
              <button
                type="button"
                onClick={() => setStatusFilter("published")}
                className={`px-2.5 py-1 rounded-md font-medium transition-colors ${
                  statusFilter === "published" ? "bg-background text-emerald-600 dark:text-emerald-400 shadow-2xs" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Published
              </button>
              <button
                type="button"
                onClick={() => setStatusFilter("draft")}
                className={`px-2.5 py-1 rounded-md font-medium transition-colors ${
                  statusFilter === "draft" ? "bg-background text-amber-600 dark:text-amber-400 shadow-2xs" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Drafts
              </button>
            </div>

            {/* Department Filter */}
            <select
              value={selectedDept}
              onChange={(e) => setSelectedDept(e.target.value)}
              className="h-9 rounded-lg border border-border bg-background px-2.5 text-xs text-foreground focus:outline-hidden focus:ring-1 focus:ring-primary"
            >
              <option value="all">All Departments</option>
              {departments.map((d: any) => (
                <option key={d.slug} value={d.slug}>
                  {d.nameEn}
                </option>
              ))}
            </select>

            {/* Senior toggle */}
            <Button
              variant={seniorFilter ? "default" : "outline"}
              size="sm"
              type="button"
              onClick={() => setSeniorFilter(!seniorFilter)}
              className="h-9 text-xs shrink-0"
            >
              Senior Only
            </Button>

            {/* Card vs Table View Switcher */}
            <div className="inline-flex rounded-lg border border-border bg-muted/40 p-0.5 text-xs shrink-0">
              <button
                type="button"
                onClick={() => handleViewModeChange("cards")}
                aria-label="Grid Card View"
                className={`p-1.5 rounded-md transition-colors ${
                  viewMode === "cards" ? "bg-background text-foreground shadow-2xs" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <LayoutGrid className="size-4" />
              </button>
              <button
                type="button"
                onClick={() => handleViewModeChange("table")}
                aria-label="Compact Table View"
                className={`p-1.5 rounded-md transition-colors ${
                  viewMode === "table" ? "bg-background text-foreground shadow-2xs" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <List className="size-4" />
              </button>
            </div>
          </div>
        </div>
      </Card>

      {/* LocalStorage Draft Alert (if user opened manager with unfinished draft) */}
      {hasLocalDraft && !drawerOpen && (
        <div className="flex items-center justify-between p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-800 dark:text-amber-300 text-xs">
          <div className="flex items-center gap-2">
            <AlertCircle className="size-4 shrink-0 text-amber-500" />
            <span>
              You have an unsaved local doctor draft auto-saved at <strong>{draftSavedAt}</strong>.
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                openCreateDrawer();
                restoreLocalDraft();
              }}
              className="h-7 text-xs border-amber-500/40 text-amber-700 dark:text-amber-300 hover:bg-amber-500/20"
            >
              Restore Draft
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={discardLocalDraft}
              className="h-7 text-xs text-muted-foreground hover:text-foreground"
            >
              Discard
            </Button>
          </div>
        </div>
      )}

      {/* Doctors Grid */}
      {loading ? (
        <div className="py-20 flex flex-col items-center justify-center gap-2 text-muted-foreground">
          <Loader2 className="size-7 animate-spin text-primary" />
          <p className="text-xs">Loading medical faculty directory...</p>
        </div>
      ) : doctors.length === 0 ? (
        <Card className="py-16 text-center border-dashed border-border">
          <Stethoscope className="size-10 mx-auto text-muted-foreground/40 mb-3" />
          <h3 className="text-sm font-semibold text-foreground">No doctor profiles found</h3>
          <p className="text-xs text-muted-foreground mt-1 max-w-sm mx-auto">
            Try adjusting your search filters, sync all default doctors from norms, or create a new profile.
          </p>
          <div className="mt-4 flex items-center justify-center gap-2">
            <Button size="sm" onClick={handleSyncNorms} variant="outline" className="text-xs">
              <RefreshCw className="size-3.5 mr-1.5" />
              Sync from Norms
            </Button>
            <Button size="sm" onClick={openCreateDrawer} className="text-xs">
              <Plus className="size-3.5 mr-1.5" />
              Add Doctor
            </Button>
          </div>
        </Card>
      ) : viewMode === "table" ? (
        <Card className="rounded-xl border-border bg-card shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader className="sticky top-0 bg-card z-10 border-b border-border shadow-xs">
                <TableRow className="border-border hover:bg-transparent">
                  <TableHead className="py-3 px-4 text-xs font-semibold">Doctor</TableHead>
                  <TableHead className="py-3 px-4 text-xs font-semibold">Department</TableHead>
                  <TableHead className="py-3 px-4 text-xs font-semibold">Room &amp; Exp</TableHead>
                  <TableHead className="py-3 px-4 text-xs font-semibold">OPD Days</TableHead>
                  <TableHead className="py-3 px-4 text-xs font-semibold">Status</TableHead>
                  <TableHead className="py-3 px-6 text-xs font-semibold text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {doctors.map((doc: any) => {
                  const isDraft = doc.status === "draft";
                  return (
                    <TableRow
                      key={doc._id}
                      className={`border-border hover:bg-muted/40 transition-colors ${
                        isDraft ? "bg-amber-500/[0.02]" : ""
                      }`}
                    >
                      <TableCell className="py-2.5 px-4">
                        <div className="flex items-center gap-2.5">
                          <div className="relative size-10 rounded-lg overflow-hidden bg-muted border border-border shrink-0">
                            <Image
                              src={doc.image || "/doctors/default-doctor.webp"}
                              alt={doc.nameEn}
                              fill
                              className="object-cover"
                              unoptimized
                            />
                          </div>
                          <div>
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="font-bold text-xs text-foreground">
                                {doc.nameEn}
                              </span>
                              {doc.isSenior && (
                                <Badge variant="outline" className="text-[9px] bg-primary/10 text-primary border-primary/20 px-1 py-0">
                                  Senior
                                </Badge>
                              )}
                            </div>
                            <p className="text-[11px] text-muted-foreground">{doc.qualificationEn || doc.nameHi}</p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="py-2.5 px-4 text-xs font-medium text-foreground">
                        {doc.departmentEn}
                      </TableCell>
                      <TableCell className="py-2.5 px-4 text-xs text-muted-foreground">
                        <div>Room: {doc.opdRoom || "—"}</div>
                        <div className="text-[11px]">{doc.experienceYears || "10+ years"}</div>
                      </TableCell>
                      <TableCell className="py-2.5 px-4">
                        <div className="flex items-center gap-1 flex-wrap">
                          {doc.availability && doc.availability.length > 0 ? (
                            doc.availability.map((a: any) => (
                              <span
                                key={a.day}
                                className="text-[10px] px-1.5 py-0.5 rounded bg-muted font-mono font-medium text-foreground"
                              >
                                {a.day}
                              </span>
                            ))
                          ) : (
                            <span className="text-[11px] italic text-muted-foreground">Appointment</span>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="py-2.5 px-4">
                        <Badge
                          variant={isDraft ? "outline" : "default"}
                          className={`text-[10px] px-2 py-0.5 cursor-pointer select-none ${
                            isDraft
                              ? "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30 hover:bg-amber-500/20"
                              : "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30 hover:bg-emerald-500/25"
                          }`}
                          onClick={() => toggleQuickStatus(doc)}
                          title="Click to toggle status"
                        >
                          {isDraft ? "Draft" : "Published"}
                        </Badge>
                      </TableCell>
                      <TableCell className="py-2.5 px-6 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <Button
                            size="sm"
                            variant="outline"
                            type="button"
                            onClick={() => openEditDrawer(doc)}
                            aria-label={`Edit ${doc.nameEn}`}
                            className="min-h-[44px] sm:min-h-[28px] h-auto sm:h-7 px-2.5 text-xs sm:text-[11px] gap-1"
                          >
                            <Pencil className="size-3" /> Edit
                          </Button>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button
                                variant="ghost"
                                size="icon"
                                type="button"
                                aria-label={`More actions for Dr. ${doc.nameEn}`}
                                className="min-h-[44px] min-w-[44px] sm:min-h-[28px] sm:min-w-[28px] size-auto sm:size-7 p-0 flex items-center justify-center text-muted-foreground hover:text-foreground"
                              >
                                <MoreVertical className="size-3.5" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="text-xs">
                              <DropdownMenuItem onClick={() => toggleQuickStatus(doc)} className="gap-2 cursor-pointer">
                                {isDraft ? (
                                  <>
                                    <Send className="size-3.5 text-emerald-500" /> Publish Doctor
                                  </>
                                ) : (
                                  <>
                                    <FileEdit className="size-3.5 text-amber-500" /> Move to Draft
                                  </>
                                )}
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem
                                onClick={() => setDeleteConfirmId(doc._id)}
                                className="gap-2 text-destructive focus:text-destructive cursor-pointer"
                              >
                                <Trash2 className="size-3.5" /> Delete Doctor
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {doctors.map((doc: any) => {
            const isDraft = doc.status === "draft";

            return (
              <Card
                key={doc._id}
                className={`relative flex flex-col justify-between overflow-hidden border transition-all duration-200 hover:border-primary/40 hover:shadow-md ${
                  isDraft ? "border-amber-500/30 bg-amber-500/[0.02]" : "border-border bg-card"
                }`}
              >
                <CardHeader className="p-4 pb-2">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="relative size-14 rounded-xl overflow-hidden bg-muted border border-border shrink-0">
                        <Image
                          src={doc.image || "/doctors/default-doctor.webp"}
                          alt={doc.nameEn}
                          fill
                          className="object-cover"
                          unoptimized
                        />
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <h4 className="font-bold text-sm text-foreground hover:text-primary transition-colors">
                            {doc.nameEn}
                          </h4>
                          {doc.isSenior && (
                            <Badge variant="outline" className="text-[10px] bg-primary/10 text-primary border-primary/20 px-1.5 py-0">
                              Senior
                            </Badge>
                          )}
                        </div>
                        <p className="text-[11px] text-muted-foreground">{doc.nameHi}</p>
                        <Badge variant="secondary" className="mt-1 text-[10px] font-medium px-2 py-0">
                          {doc.departmentEn}
                        </Badge>
                      </div>
                    </div>

                    {/* Status Badge & Dropdown */}
                    <div className="flex items-center gap-1">
                      <Badge
                        variant={isDraft ? "outline" : "default"}
                        className={`text-[10px] px-2 py-0.5 cursor-pointer select-none ${
                          isDraft
                            ? "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30 hover:bg-amber-500/20"
                            : "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30 hover:bg-emerald-500/25"
                        }`}
                        onClick={() => toggleQuickStatus(doc)}
                        title="Click to toggle status"
                      >
                        {isDraft ? "Draft" : "Published"}
                      </Badge>

                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            type="button"
                            aria-label={`More actions for Dr. ${doc.nameEn}`}
                            className="min-h-[44px] min-w-[44px] sm:min-h-[28px] sm:min-w-[28px] size-auto sm:size-7 p-0 flex items-center justify-center text-muted-foreground hover:text-foreground"
                          >
                            <MoreVertical className="size-3.5" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="text-xs">
                          <DropdownMenuLabel>Actions</DropdownMenuLabel>
                          <DropdownMenuItem onClick={() => openEditDrawer(doc)} className="gap-2 cursor-pointer">
                            <Pencil className="size-3.5 text-primary" /> Edit Profile
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => toggleQuickStatus(doc)} className="gap-2 cursor-pointer">
                            {isDraft ? (
                              <>
                                <Send className="size-3.5 text-emerald-500" /> Publish Doctor
                              </>
                            ) : (
                              <>
                                <FileEdit className="size-3.5 text-amber-500" /> Move to Draft
                              </>
                            )}
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem
                            onClick={() => setDeleteConfirmId(doc._id)}
                            className="gap-2 text-destructive focus:text-destructive cursor-pointer"
                          >
                            <Trash2 className="size-3.5" /> Delete Doctor
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>
                </CardHeader>

                <CardContent className="p-4 pt-1 space-y-2.5 text-xs text-muted-foreground">
                  {/* Qualifications */}
                  <p className="line-clamp-2 text-[11px] leading-relaxed text-foreground/80" title={doc.qualificationEn}>
                    {doc.qualificationEn || "General Physician & Consultant"}
                  </p>

                  {/* Availability Pill Summary */}
                  <div className="flex items-center gap-1.5 flex-wrap pt-1 border-t border-border/60">
                    <Clock className="size-3 text-muted-foreground shrink-0" />
                    <span className="text-[10px] text-muted-foreground">OPD Days:</span>
                    {doc.availability && doc.availability.length > 0 ? (
                      doc.availability.map((a: any) => (
                        <span
                          key={a.day}
                          className="px-1.5 py-0.5 rounded-md bg-muted text-foreground/80 text-[10px] font-medium"
                        >
                          {a.day}
                        </span>
                      ))
                    ) : (
                      <span className="text-[10px] italic text-muted-foreground">By Appointment</span>
                    )}
                  </div>

                  {/* Room & Experience */}
                  <div className="flex items-center justify-between text-[11px] pt-1 border-t border-border/60">
                    <span>Exp: <strong className="text-foreground">{doc.experienceYears || "10+ years"}</strong></span>
                    {doc.opdRoom && <span>Room: <strong className="text-foreground">{doc.opdRoom}</strong></span>}
                  </div>
                </CardContent>

                <div className="p-3 border-t border-border bg-muted/20 flex items-center justify-between">
                  <span className="text-[10px] text-muted-foreground">Order: #{doc.order || 0}</span>
                  <div className="flex items-center gap-1.5">
                    <Button
                      size="sm"
                      variant="outline"
                      type="button"
                      onClick={() => openEditDrawer(doc)}
                      aria-label={`Edit profile of Dr. ${doc.nameEn}`}
                      className="min-h-[44px] sm:min-h-[28px] h-auto sm:h-7 text-xs sm:text-[11px] px-2.5 gap-1"
                    >
                      <Pencil className="size-3" /> Edit
                    </Button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Add / Edit Slide-over Drawer (Sheet) - 60% of screen width */}
      <Sheet open={drawerOpen} onOpenChange={setDrawerOpen}>
        <SheetContent className="w-full sm:w-[60vw] sm:max-w-[60vw] max-w-[60vw] overflow-y-auto p-0 flex flex-col">
          <SheetHeader className="p-6 border-b border-border bg-muted/20">
            <div className="flex items-center justify-between">
              <div>
                <SheetTitle className="text-lg font-bold text-foreground">
                  {editingDoc ? `Edit: ${editingDoc.nameEn}` : "Add New Doctor Profile"}
                </SheetTitle>
                <SheetDescription className="text-xs text-muted-foreground mt-0.5">
                  Update doctor bio, ImageKit visual, OPD schedules, and draft status.
                </SheetDescription>
              </div>

              {/* LocalStorage Auto-save indicator */}
              {hasLocalDraft && (
                <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-[11px] text-amber-600 dark:text-amber-300">
                  <span className="size-1.5 rounded-full bg-amber-500 animate-pulse" />
                  Auto-saved draft ({draftSavedAt})
                </div>
              )}
            </div>

            {/* Navigation Tabs */}
            <Tabs value={activeTab} onValueChange={setActiveTab} className="mt-4">
              <TabsList className="grid grid-cols-4 h-9 p-1 bg-muted/60">
                <TabsTrigger value="basic" className="text-xs">Basic Info</TabsTrigger>
                <TabsTrigger value="credentials" className="text-xs">Credentials &amp; Bio</TabsTrigger>
                <TabsTrigger value="opd" className="text-xs">OPD Schedule</TabsTrigger>
                <TabsTrigger value="media" className="text-xs">ImageKit Media</TabsTrigger>
              </TabsList>
            </Tabs>
          </SheetHeader>

          {/* Form Tab Contents */}
          <div className="flex-1 p-6 space-y-5">
            {/* TAB 1: Basic Info */}
            {activeTab === "basic" && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold">Doctor Name (English) *</Label>
                    <Input
                      placeholder="e.g. Dr. Alok Tiwari"
                      value={formData.nameEn}
                      onChange={(e) => setFormData({ ...formData, nameEn: e.target.value })}
                      className="text-xs h-9"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold">Doctor Name (Hindi) *</Label>
                    <Input
                      placeholder="उदा. डॉ. आलोक तिवारी"
                      value={formData.nameHi}
                      onChange={(e) => setFormData({ ...formData, nameHi: e.target.value })}
                      className="text-xs h-9"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold">Department *</Label>
                    <select
                      value={formData.departmentSlug}
                      onChange={(e) => {
                        const sel = departments.find((d) => d.slug === e.target.value);
                        setFormData({
                          ...formData,
                          departmentSlug: e.target.value,
                          departmentEn: sel?.nameEn || e.target.value,
                          departmentHi: sel?.nameHi || sel?.nameEn || e.target.value,
                        });
                      }}
                      className="w-full h-9 rounded-lg border border-border bg-background px-3 text-xs text-foreground focus:outline-hidden focus:ring-1 focus:ring-primary"
                    >
                      {departments.map((d: any) => (
                        <option key={d.slug} value={d.slug}>
                          {d.nameEn} ({d.nameHi})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold">Experience Years</Label>
                    <Input
                      placeholder="e.g. 14+ years"
                      value={formData.experienceYears}
                      onChange={(e) => setFormData({ ...formData, experienceYears: e.target.value })}
                      className="text-xs h-9"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold">OPD Room / Cabin</Label>
                    <Input
                      placeholder="e.g. OPD-104 (Ground Floor)"
                      value={formData.opdRoom}
                      onChange={(e) => setFormData({ ...formData, opdRoom: e.target.value })}
                      className="text-xs h-9"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold">Display Priority Order</Label>
                    <Input
                      type="number"
                      placeholder="1"
                      value={formData.order}
                      onChange={(e) => setFormData({ ...formData, order: Number(e.target.value) || 0 })}
                      className="text-xs h-9"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold">Doctor Status</Label>
                    <select
                      value={formData.status}
                      onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                      className="w-full h-9 rounded-lg border border-border bg-background px-3 text-xs font-medium focus:outline-hidden focus:ring-1 focus:ring-primary"
                    >
                      <option value="published">Published (Live)</option>
                      <option value="draft">Draft (Hidden)</option>
                    </select>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6 pt-3 border-t border-border/60">
                  <div className="flex items-center gap-2.5">
                    <Switch
                      id="doc-senior-switch"
                      checked={formData.isSenior}
                      onCheckedChange={(checked) => setFormData({ ...formData, isSenior: checked })}
                    />
                    <Label htmlFor="doc-senior-switch" className="text-xs font-medium cursor-pointer">
                      Mark as Senior Consultant / Director
                    </Label>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <Switch
                      id="doc-active-switch"
                      checked={formData.isActive}
                      onCheckedChange={(checked) => setFormData({ ...formData, isActive: checked })}
                    />
                    <Label htmlFor="doc-active-switch" className="text-xs font-medium cursor-pointer">
                      Active on Website
                    </Label>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: Credentials & Bio */}
            {activeTab === "credentials" && (
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold">Qualifications &amp; Degrees (English)</Label>
                  <Textarea
                    placeholder="e.g. Chief Surgical Oncologist, MBBS (Gold Medalist), MS (Gen Surgery), DNB, daVinciXi Certified Robotic Surgeon"
                    value={formData.qualificationEn}
                    onChange={(e) => setFormData({ ...formData, qualificationEn: e.target.value })}
                    className="text-xs min-h-[75px]"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold">Qualifications &amp; Degrees (Hindi)</Label>
                  <Textarea
                    placeholder="उदा. चीफ सर्जिकल ऑन्कोलॉजिस्ट, एमबीबीएस (स्वर्ण पदक विजेता), एमएस (जनरल सर्जरी) केजीएमयू, दाविंची प्रमाणित रोबोटिक सर्जन"
                    value={formData.qualificationHi}
                    onChange={(e) => setFormData({ ...formData, qualificationHi: e.target.value })}
                    className="text-xs min-h-[75px]"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold">Doctor Profile Summary / Bio (English)</Label>
                  <Textarea
                    placeholder="Short summary of medical expertise, specializations, past hospital associations..."
                    value={formData.shortBioEn}
                    onChange={(e) => setFormData({ ...formData, shortBioEn: e.target.value })}
                    className="text-xs min-h-[70px]"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold">Doctor Profile Summary / Bio (Hindi)</Label>
                  <Textarea
                    placeholder="डॉक्टर के अनुभव, विशेषज्ञता और मुख्य चिकित्सा सेवाओं का संक्षिप्त विवरण..."
                    value={formData.shortBioHi}
                    onChange={(e) => setFormData({ ...formData, shortBioHi: e.target.value })}
                    className="text-xs min-h-[70px]"
                  />
                </div>
              </div>
            )}

            {/* TAB 3: OPD Schedule */}
            {activeTab === "opd" && (
              <div className="space-y-4">
                <div>
                  <Label className="text-xs font-semibold block mb-2">Available Consultation Days</Label>
                  <div className="grid grid-cols-4 sm:grid-cols-7 gap-2">
                    {WEEKDAYS.map((day) => {
                      const isSelected = formData.availability.some((a) => a.day === day);
                      return (
                        <button
                          key={day}
                          type="button"
                          onClick={() => toggleWeekday(day)}
                          className={`h-9 rounded-lg text-xs font-semibold transition-all flex items-center justify-center border ${
                            isSelected
                              ? "bg-primary text-primary-foreground border-primary shadow-xs"
                              : "bg-muted/30 text-muted-foreground border-border hover:bg-muted"
                          }`}
                        >
                          {day}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Day-by-Day Time Slots */}
                <div className="space-y-3 pt-3 border-t border-border">
                  <Label className="text-xs font-semibold">OPD Consultation Hours for Selected Days</Label>
                  {formData.availability.length === 0 ? (
                    <p className="text-xs text-muted-foreground italic">No days selected. Click weekdays above to enable OPD hours.</p>
                  ) : (
                    formData.availability.map((item) => (
                      <div key={item.day} className="flex items-center gap-3 p-2.5 rounded-xl border border-border bg-card/60">
                        <span className="w-12 font-bold text-xs text-primary">{item.day}</span>
                        <div className="grid grid-cols-2 gap-2 flex-1">
                          <Input
                            placeholder="e.g. 10:00 AM - 5:00 PM"
                            value={item.timeEn}
                            onChange={(e) => updateAvailabilityTime(item.day, e.target.value, item.timeHi)}
                            className="h-8 text-xs"
                          />
                          <Input
                            placeholder="उदा. सुबह 10:00 - शाम 5:00"
                            value={item.timeHi}
                            onChange={(e) => updateAvailabilityTime(item.day, item.timeEn, e.target.value)}
                            className="h-8 text-xs"
                          />
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {/* TAB 4: ImageKit Media */}
            {activeTab === "media" && (
              <div className="space-y-4">
                <div className="p-4 rounded-xl border border-border bg-muted/20">
                  <div className="flex items-center gap-2 mb-2">
                    <Sparkles className="size-4 text-primary" />
                    <h4 className="text-xs font-bold text-foreground">ImageKit Cloud Media Integration</h4>
                  </div>
                  <p className="text-[11px] text-muted-foreground leading-relaxed">
                    Upload official high-resolution doctor portrait. Images are automatically optimized, served via ImageKit CDN, and cached globally for maximum performance.
                  </p>
                </div>

                <ImageKitUploader
                  value={formData.image}
                  onChange={(val) => {
                    const url = typeof val === "string" ? val : val?.url || "";
                    setFormData({ ...formData, image: url });
                  }}
                  folder="/hospital-cms/doctors"
                  label="Doctor Portrait / Profile Photo"
                  helperText="Recommended size: 600x600px square or portrait format. WebP / PNG / JPG supported."
                />

                {/* Direct Manual Fallback */}
                <div className="pt-2">
                  <Label className="text-xs text-muted-foreground">Current Image URL Path</Label>
                  <Input
                    value={formData.image}
                    onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                    className="text-xs h-8 font-mono text-muted-foreground mt-1"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Drawer Footer Actions */}
          <SheetFooter className="p-4 border-t border-border bg-muted/20 flex flex-row items-center justify-between gap-3">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setDrawerOpen(false)}
              className="text-xs"
            >
              Cancel
            </Button>

            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => handleSave("draft")}
                disabled={saving}
                className="text-xs gap-1.5 border-amber-500/40 text-amber-700 dark:text-amber-300 hover:bg-amber-500/10 font-medium"
              >
                <Save className="size-3.5" />
                Save as Draft
              </Button>

              <Button
                type="button"
                size="sm"
                onClick={() => handleSave("published")}
                disabled={saving}
                className="text-xs gap-1.5 font-semibold shadow-xs"
              >
                {saving ? (
                  <>
                    <Loader2 className="size-3.5 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Send className="size-3.5" />
                    Publish Doctor
                  </>
                )}
              </Button>
            </div>
          </SheetFooter>
        </SheetContent>
      </Sheet>

      {/* Delete Confirmation Dialog */}
      <Dialog open={Boolean(deleteConfirmId)} onOpenChange={(open) => !open && setDeleteConfirmId(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-base text-destructive flex items-center gap-2">
              <AlertCircle className="size-5" />
              Confirm Delete Doctor
            </DialogTitle>
            <DialogDescription className="text-xs">
              Are you sure you want to remove this doctor from the portal? This action cannot be undone and will remove the doctor from OPD booking options.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button variant="outline" size="sm" onClick={() => setDeleteConfirmId(null)} className="text-xs">
              Cancel
            </Button>
            <Button
              variant="destructive"
              size="sm"
              onClick={() => deleteConfirmId && handleDelete(deleteConfirmId)}
              className="text-xs"
            >
              Confirm Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
