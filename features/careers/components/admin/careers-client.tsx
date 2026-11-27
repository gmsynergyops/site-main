"use client";

import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { ConfirmDialog } from "@shared/components/admin/confirm-dialog";
import { AdminSearchInput } from "@shared/components/admin/admin-search-input";
import { DateRangeFilter } from "@shared/components/admin/date-range-filter";
import {
  Briefcase,
  Mail,
  Phone,
  FileText,
  Trash2,
  Loader2,
  Plus,
  Pencil,
  CheckCircle,
  XCircle,
  MapPin,
  Clock,
  Users,
  Search,
  AlertCircle,
  Save,
  Send,
  MoreVertical,
  ExternalLink,
  Sparkles,
  RefreshCw,
  FileCheck,
  Building2,
  X,
  UserCheck,
} from "lucide-react";
import { ImageKitUploader } from "@features/media/components/admin/ImageKitUploader";

const LOCAL_STORAGE_DRAFT_KEY = "synergy_admin_career_vacancy_draft";

const HOSPITAL_DEPARTMENTS = [
  "Medical Oncology",
  "Surgical Oncology",
  "Radiation Oncology",
  "Gynec Oncology",
  "Critical Care / Nursing",
  "General OPD & Medicine",
  "Radiology & Imaging",
  "Pathology & Lab",
  "Pharmacy",
  "Operations & Admin",
  "Reception & Front Desk",
  "I.T. & Systems",
  "TPA & Insurance Desk",
  "Marketing & PR",
  "Other",
];

interface VacancyFormData {
  _id?: string;
  title: string;
  department: string;
  location: string;
  type: "Full-time" | "Part-time" | "Contract" | "Locum";
  experience: string;
  openings: number;
  salary: string;
  overview: string;
  responsibilities: string[];
  qualifications: string[];
  benefits: string[];
  status: "active" | "draft" | "closed";
  isFeatured: boolean;
  flyerImage?: string;
}

const DEFAULT_VACANCY_DATA: VacancyFormData = {
  title: "",
  department: "Medical Oncology",
  location: "Gorakhpur (Main Hospital)",
  type: "Full-time",
  experience: "2+ Years",
  openings: 1,
  salary: "Best in industry / Negotiable",
  overview: "",
  responsibilities: [
    "Conduct daily clinical consultations and patient evaluations",
    "Collaborate actively with senior faculty and multidisciplinary teams",
    "Maintain accurate electronic medical records and protocols",
  ],
  qualifications: [
    "Recognized clinical degree / certification from an NMC/INC recognized institute",
    "Valid state registration certificate",
    "Strong communication and patient care dedication",
  ],
  benefits: [
    "Competitive compensation package",
    "Comprehensive health & accident insurance",
    "Continuous medical education (CME) and training sponsorships",
  ],
  status: "active",
  isFeatured: false,
  flyerImage: "",
};

export default function CareersClient() {
  const [activeTab, setActiveTab] = useState("vacancies");

  // ---------------- VACANCIES STATE ----------------
  const [vacancies, setVacancies] = useState<any[]>([]);
  const [vacanciesStats, setVacanciesStats] = useState<any>({ total: 0, active: 0, draft: 0, closed: 0 });
  const [vacanciesLoading, setVacanciesLoading] = useState(true);
  const [vacancyStatusFilter, setVacancyStatusFilter] = useState("all");
  const [vacancySearch, setVacancySearch] = useState("");

  // Drawer & Form State
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [formTab, setFormTab] = useState("details");
  const [editingVacancy, setEditingVacancy] = useState<any | null>(null);
  const [savingVacancy, setSavingVacancy] = useState(false);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [formData, setFormData] = useState<VacancyFormData>(DEFAULT_VACANCY_DATA);
  const [hasLocalDraft, setHasLocalDraft] = useState(false);
  const [draftSavedAt, setDraftSavedAt] = useState<string | null>(null);

  // Dynamic input states for bullet items
  const [newRespItem, setNewRespItem] = useState("");
  const [newQualItem, setNewQualItem] = useState("");
  const [newBenItem, setNewBenItem] = useState("");

  // ---------------- APPLICATIONS STATE ----------------
  const [applications, setApplications] = useState<any[]>([]);
  const [appStats, setAppStats] = useState<any>({});
  const [appLoading, setAppLoading] = useState(true);
  const [deleteTargetApp, setDeleteTargetApp] = useState<{ id: string; name: string } | null>(null);
  const [appStatusFilter, setAppStatusFilter] = useState("all");
  const [appDateFilter, setAppDateFilter] = useState("all");
  const [selectedApp, setSelectedApp] = useState<any | null>(null);

  // ---------------- FETCHERS ----------------
  const fetchVacancies = useCallback(async () => {
    try {
      setVacanciesLoading(true);
      const params = new URLSearchParams();
      if (vacancyStatusFilter !== "all") params.set("status", vacancyStatusFilter);

      const res = await fetch(`/api/admin/vacancies?${params.toString()}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setVacancies(data.vacancies || []);
      setVacanciesStats(data.stats || {});
    } catch (err: any) {
      toast.error(err.message || "Failed to fetch job vacancies");
    } finally {
      setVacanciesLoading(false);
    }
  }, [vacancyStatusFilter]);

  const fetchApplications = useCallback(async () => {
    try {
      setAppLoading(true);
      const params = new URLSearchParams();
      if (appStatusFilter !== "all") params.set("status", appStatusFilter);
      if (appDateFilter !== "all") params.set("dateFilter", appDateFilter);

      const res = await fetch(`/api/admin/careers?${params.toString()}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setApplications(data.applications || data.submissions || []);
      setAppStats(data.stats || {});
    } catch (err: any) {
      toast.error(err.message || "Failed to fetch job applications");
    } finally {
      setAppLoading(false);
    }
  }, [appStatusFilter, appDateFilter]);

  useEffect(() => {
    fetchVacancies();
    fetchApplications();
  }, [fetchVacancies, fetchApplications]);

  // Check LocalStorage for auto-saved vacancy draft
  useEffect(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_DRAFT_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && parsed.data && parsed.savedAt) {
          setHasLocalDraft(true);
          setDraftSavedAt(new Date(parsed.savedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }));
        }
      }
    } catch {
      // ignore
    }
  }, []);

  // Debounced auto-save to LocalStorage
  useEffect(() => {
    if (!drawerOpen) return;
    const timer = setTimeout(() => {
      if (formData.title) {
        localStorage.setItem(
          LOCAL_STORAGE_DRAFT_KEY,
          JSON.stringify({ data: formData, savedAt: new Date().toISOString() })
        );
        setHasLocalDraft(true);
        setDraftSavedAt(new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }));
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
          toast.success("Vacancy draft restored successfully");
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
    setEditingVacancy(null);
    setFormTab("details");
    setFormData(DEFAULT_VACANCY_DATA);
    setDrawerOpen(true);
  };

  const openEditDrawer = (v: any) => {
    setEditingVacancy(v);
    setFormTab("details");
    setFormData({
      _id: v._id,
      title: v.title,
      department: v.department,
      location: v.location || "Gorakhpur (Main Hospital)",
      type: v.type || "Full-time",
      experience: v.experience || "",
      openings: v.openings || 1,
      salary: v.salary || "Best in industry / Negotiable",
      overview: v.overview || "",
      responsibilities: v.responsibilities || [],
      qualifications: v.qualifications || [],
      benefits: v.benefits || [],
      status: v.status || "active",
      isFeatured: Boolean(v.isFeatured),
      flyerImage: v.flyerImage || "",
    });
    setDrawerOpen(true);
  };

  // Save Vacancy (Draft vs Active)
  const handleSaveVacancy = async (targetStatus: "active" | "draft" | "closed") => {
    if (!formData.title || !formData.department || !formData.experience || !formData.overview) {
      toast.error("Please fill in Job Title, Department, Experience, and Overview.");
      setFormTab("details");
      return;
    }

    try {
      setSavingVacancy(true);
      const isEditing = Boolean(editingVacancy);
      const url = isEditing
        ? `/api/admin/vacancies/${editingVacancy._id}`
        : "/api/admin/vacancies";
      const method = isEditing ? "PATCH" : "POST";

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
      if (!res.ok) throw new Error(data.error || "Failed to save vacancy");

      toast.success(
        targetStatus === "draft"
          ? "Job Vacancy saved as Draft"
          : isEditing
          ? "Job Vacancy updated successfully"
          : "New Job Vacancy published live"
      );

      localStorage.removeItem(LOCAL_STORAGE_DRAFT_KEY);
      setHasLocalDraft(false);
      setDraftSavedAt(null);
      setDrawerOpen(false);
      fetchVacancies();
    } catch (err: any) {
      toast.error(err.message || "Something went wrong saving vacancy");
    } finally {
      setSavingVacancy(false);
    }
  };

  // Delete Vacancy
  const handleDeleteVacancy = async (id: string) => {
    try {
      const res = await fetch(`/api/admin/vacancies/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to delete vacancy");

      toast.success("Job vacancy deleted successfully");
      setDeleteConfirmId(null);
      fetchVacancies();
    } catch (err: any) {
      toast.error(err.message || "Failed to delete vacancy");
    }
  };

  // Toggle quick vacancy status
  const toggleQuickVacancyStatus = async (v: any) => {
    const nextStatus = v.status === "active" ? "draft" : "active";
    try {
      const res = await fetch(`/api/admin/vacancies/${v._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (res.ok) {
        toast.success(`Vacancy status updated to ${nextStatus}`);
        fetchVacancies();
      }
    } catch {
      toast.error("Failed to update status");
    }
  };

  // Update Application Status
  const updateAppStatus = async (id: string, newStatus: string) => {
    try {
      const res = await fetch(`/api/admin/careers/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      toast.success(`Application status updated to "${newStatus}"`);
      fetchApplications();
    } catch (err: any) {
      toast.error(err.message || "Failed to update status");
    }
  };

  // Delete Application
  const handleDeleteApp = async (id: string) => {
    try {
      const res = await fetch(`/api/admin/careers/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      toast.success("Application record deleted");
      setDeleteTargetApp(null);
      fetchApplications();
    } catch (err: any) {
      toast.error(err.message || "Failed to delete application");
    }
  };

  // Filtered vacancies
  const filteredVacancies = vacancies.filter((v) => {
    if (!vacancySearch) return true;
    const q = vacancySearch.toLowerCase();
    return (
      v.title.toLowerCase().includes(q) ||
      v.department.toLowerCase().includes(q) ||
      v.experience.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-border pb-5">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="size-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
              <Briefcase className="size-5" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground">
                Careers &amp; Recruitment Hub
              </h1>
              <p className="text-xs text-muted-foreground">
                Manage hospital job openings, ImageKit flyers, draft job postings, and incoming candidate applications.
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <Button
            size="sm"
            onClick={openCreateDrawer}
            className="text-xs gap-1.5 h-9 font-semibold shadow-xs"
          >
            <Plus className="size-4" />
            Post New Vacancy
          </Button>
        </div>
      </div>

      {/* Metrics Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        <Card className="p-3.5 border-border bg-card/60 backdrop-blur-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs text-muted-foreground font-medium">Total Vacancies</span>
            <Briefcase className="size-4 text-primary" />
          </div>
          <p className="text-2xl font-bold mt-1 text-foreground">{vacanciesStats.total ?? 0}</p>
        </Card>
        <Card className="p-3.5 border-border bg-card/60 backdrop-blur-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">Active Openings</span>
            <CheckCircle className="size-4 text-emerald-500" />
          </div>
          <p className="text-2xl font-bold mt-1 text-emerald-600 dark:text-emerald-400">{vacanciesStats.active ?? 0}</p>
        </Card>
        <Card className="p-3.5 border-border bg-card/60 backdrop-blur-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs text-amber-600 dark:text-amber-400 font-medium">Draft Vacancies</span>
            <FileText className="size-4 text-amber-500" />
          </div>
          <p className="text-2xl font-bold mt-1 text-amber-600 dark:text-amber-400">{vacanciesStats.draft ?? 0}</p>
        </Card>
        <Card className="p-3.5 border-border bg-card/60 backdrop-blur-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs text-muted-foreground font-medium">Closed Roles</span>
            <XCircle className="size-4 text-muted-foreground" />
          </div>
          <p className="text-2xl font-bold mt-1 text-muted-foreground">{vacanciesStats.closed ?? 0}</p>
        </Card>
        <Card className="p-3.5 border-border bg-card/60 backdrop-blur-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs text-primary font-medium">Candidate CVs</span>
            <Users className="size-4 text-primary" />
          </div>
          <p className="text-2xl font-bold mt-1 text-foreground">{appStats.total ?? 0}</p>
        </Card>
      </div>

      {/* Main Tabs (Vacancies List vs Candidate Applications) */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="h-10 p-1 bg-muted/60 border border-border">
          <TabsTrigger value="vacancies" className="text-xs font-semibold gap-1.5 px-4">
            <Briefcase className="size-3.5" />
            Hospital Job Openings ({vacancies.length})
          </TabsTrigger>
          <TabsTrigger value="applications" className="text-xs font-semibold gap-1.5 px-4">
            <Users className="size-3.5" />
            Candidate Applications ({applications.length})
          </TabsTrigger>
        </TabsList>

        {/* ===================== TAB 1: VACANCIES ===================== */}
        <TabsContent value="vacancies" className="space-y-4 m-0">
          {/* Search & Filter Bar */}
          <Card className="p-3 border-border bg-card/40">
            <div className="flex flex-col sm:flex-row items-center gap-2.5">
              <AdminSearchInput
                value={vacancySearch}
                onChange={setVacancySearch}
                placeholder="Search job vacancies by title, department, or experience..."
                label="Search job vacancies by title, department, or experience"
                className="flex-1 w-full"
              />

              <div className="inline-flex rounded-lg border border-border bg-muted/40 p-0.5 text-xs">
                <button
                  type="button"
                  onClick={() => setVacancyStatusFilter("all")}
                  className={`px-3 py-1 rounded-md font-medium transition-colors ${
                    vacancyStatusFilter === "all" ? "bg-background text-foreground shadow-2xs" : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  All ({vacanciesStats.total ?? 0})
                </button>
                <button
                  type="button"
                  onClick={() => setVacancyStatusFilter("active")}
                  className={`px-3 py-1 rounded-md font-medium transition-colors ${
                    vacancyStatusFilter === "active" ? "bg-background text-emerald-600 dark:text-emerald-400 shadow-2xs" : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  Active ({vacanciesStats.active ?? 0})
                </button>
                <button
                  type="button"
                  onClick={() => setVacancyStatusFilter("draft")}
                  className={`px-3 py-1 rounded-md font-medium transition-colors ${
                    vacancyStatusFilter === "draft" ? "bg-background text-amber-600 dark:text-amber-400 shadow-2xs" : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  Drafts ({vacanciesStats.draft ?? 0})
                </button>
                <button
                  type="button"
                  onClick={() => setVacancyStatusFilter("closed")}
                  className={`px-3 py-1 rounded-md font-medium transition-colors ${
                    vacancyStatusFilter === "closed" ? "bg-background text-muted-foreground shadow-2xs" : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  Closed ({vacanciesStats.closed ?? 0})
                </button>
              </div>
            </div>
          </Card>

          {/* LocalStorage Draft Alert */}
          {hasLocalDraft && !drawerOpen && (
            <div className="flex items-center justify-between p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-800 dark:text-amber-300 text-xs">
              <div className="flex items-center gap-2">
                <AlertCircle className="size-4 shrink-0 text-amber-500" />
                <span>
                  You have an unsaved vacancy draft auto-saved at <strong>{draftSavedAt}</strong>.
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

          {/* Vacancies Grid */}
          {vacanciesLoading ? (
            <div className="py-20 flex flex-col items-center justify-center gap-2 text-muted-foreground">
              <Loader2 className="size-7 animate-spin text-primary" />
              <p className="text-xs">Loading hospital job vacancies...</p>
            </div>
          ) : filteredVacancies.length === 0 ? (
            <Card className="py-16 text-center border-dashed border-border">
              <Briefcase className="size-10 mx-auto text-muted-foreground/40 mb-3" />
              <h3 className="text-sm font-semibold text-foreground">No job vacancies found</h3>
              <p className="text-xs text-muted-foreground mt-1 max-w-sm mx-auto">
                No vacancies match your current filter. Post a new opening or adjust your search filter.
              </p>
              <div className="mt-4">
                <Button size="sm" onClick={openCreateDrawer} className="text-xs">
                  <Plus className="size-3.5 mr-1.5" /> Post Job Vacancy
                </Button>
              </div>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredVacancies.map((v) => {
                const isDraft = v.status === "draft";
                const isClosed = v.status === "closed";

                return (
                  <Card
                    key={v._id}
                    className={`relative flex flex-col justify-between overflow-hidden border transition-all duration-200 hover:border-primary/40 hover:shadow-md ${
                      isDraft
                        ? "border-amber-500/30 bg-amber-500/[0.02]"
                        : isClosed
                        ? "border-border/60 bg-muted/20 opacity-75"
                        : "border-border bg-card"
                    }`}
                  >
                    <CardHeader className="p-4 pb-2">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <h4 className="font-bold text-sm text-foreground hover:text-primary transition-colors">
                              {v.title}
                            </h4>
                            {v.isFeatured && (
                              <Badge variant="outline" className="text-[10px] bg-primary/10 text-primary border-primary/20 px-1.5 py-0">
                                Featured
                              </Badge>
                            )}
                          </div>
                          <Badge variant="secondary" className="mt-1.5 text-[10px] font-medium px-2 py-0">
                            {v.department}
                          </Badge>
                        </div>

                        {/* Status Toggle Badge & Menu */}
                        <div className="flex items-center gap-1">
                          <Badge
                            variant="outline"
                            className={`text-[10px] px-2 py-0.5 cursor-pointer select-none font-semibold ${
                              isDraft
                                ? "bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30 hover:bg-amber-500/25"
                                : isClosed
                                ? "bg-muted text-muted-foreground border-border hover:bg-muted/80"
                                : "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30 hover:bg-emerald-500/25"
                            }`}
                            onClick={() => toggleQuickVacancyStatus(v)}
                            title="Click to toggle status"
                          >
                            {isDraft ? "Draft" : isClosed ? "Closed" : "Active"}
                          </Badge>

                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon" className="size-7 text-muted-foreground hover:text-foreground">
                                <MoreVertical className="size-3.5" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="text-xs">
                              <DropdownMenuLabel>Actions</DropdownMenuLabel>
                              <DropdownMenuItem onClick={() => openEditDrawer(v)} className="gap-2 cursor-pointer">
                                <Pencil className="size-3.5 text-primary" /> Edit Vacancy
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => toggleQuickVacancyStatus(v)} className="gap-2 cursor-pointer">
                                {isDraft ? (
                                  <>
                                    <Send className="size-3.5 text-emerald-500" /> Publish Vacancy
                                  </>
                                ) : (
                                  <>
                                    <FileText className="size-3.5 text-amber-500" /> Move to Draft
                                  </>
                                )}
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem
                                onClick={() => setDeleteConfirmId(v._id)}
                                className="gap-2 text-destructive focus:text-destructive cursor-pointer"
                              >
                                <Trash2 className="size-3.5" /> Delete Vacancy
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </div>
                    </CardHeader>

                    <CardContent className="p-4 pt-1 space-y-2.5 text-xs text-muted-foreground">
                      <p className="line-clamp-2 text-[11px] leading-relaxed text-foreground/80">
                        {v.overview}
                      </p>

                      <div className="grid grid-cols-2 gap-2 text-[11px] pt-2 border-t border-border/60">
                        <div className="flex items-center gap-1.5 text-muted-foreground">
                          <Clock className="size-3 text-muted-foreground shrink-0" />
                          <span>{v.type} ({v.openings} opening{v.openings > 1 ? "s" : ""})</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-muted-foreground">
                          <MapPin className="size-3 text-muted-foreground shrink-0" />
                          <span className="truncate">{v.location}</span>
                        </div>
                      </div>

                      <div className="flex items-center justify-between text-[11px] pt-1">
                        <span>Exp: <strong className="text-foreground">{v.experience}</strong></span>
                        <span className="text-muted-foreground truncate">{v.salary}</span>
                      </div>
                    </CardContent>

                    <div className="p-3 border-t border-border bg-muted/20 flex items-center justify-between">
                      <span className="text-[10px] text-muted-foreground">
                        {v.responsibilities?.length || 0} responsibilities listed
                      </span>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => openEditDrawer(v)}
                        className="h-7 text-[11px] px-2.5 gap-1"
                      >
                        <Pencil className="size-3" /> Edit
                      </Button>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </TabsContent>

        {/* ===================== TAB 2: APPLICATIONS ===================== */}
        <TabsContent value="applications" className="space-y-4 m-0">
          {/* Applications Filter Toolbar */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-card p-3 rounded-xl border border-border shadow-xs">
            <div className="flex items-center gap-1.5 flex-wrap">
              {["all", "new", "reviewed", "shortlisted", "hired", "rejected"].map((st) => (
                <Button
                  key={st}
                  size="sm"
                  variant={appStatusFilter === st ? "default" : "outline"}
                  onClick={() => setAppStatusFilter(st)}
                  className="h-8 text-xs capitalize"
                >
                  {st} {appStats[st] !== undefined ? `(${appStats[st]})` : ""}
                </Button>
              ))}
            </div>

            <div className="flex items-center gap-2 self-end sm:self-auto">
              <DateRangeFilter value={appDateFilter} onChange={setAppDateFilter} />
              <Button
                variant="outline"
                size="icon"
                onClick={fetchApplications}
                disabled={appLoading}
                className="h-9 w-9 text-muted-foreground hover:text-foreground"
                title="Refresh applications"
              >
                <RefreshCw className={`size-3.5 ${appLoading ? "animate-spin" : ""}`} />
              </Button>
            </div>
          </div>

          <Card className="border-border bg-card shadow-xs overflow-hidden">
            <CardContent className="p-0">
              {appLoading ? (
                <div className="p-12 text-center text-xs text-muted-foreground flex flex-col items-center gap-2">
                  <Loader2 className="size-6 animate-spin text-primary" />
                  Loading candidate applications...
                </div>
              ) : applications.length === 0 ? (
                <div className="p-12 text-center text-xs text-muted-foreground">
                  No job applications found matching this status filter.
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow className="border-border hover:bg-transparent">
                      <TableHead className="py-3 px-4 text-xs font-semibold">Candidate</TableHead>
                      <TableHead className="py-3 px-4 text-xs font-semibold">Applied Role / Dept</TableHead>
                      <TableHead className="py-3 px-4 text-xs font-semibold">Contact Info</TableHead>
                      <TableHead className="py-3 px-4 text-xs font-semibold">Resume / CV</TableHead>
                      <TableHead className="py-3 px-4 text-xs font-semibold">Status</TableHead>
                      <TableHead className="py-3 px-4 text-xs font-semibold text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {applications.map((app) => (
                      <TableRow key={app._id} className="border-border hover:bg-muted/40 transition-colors">
                        <TableCell className="py-3 px-4">
                          <div className="font-semibold text-foreground text-xs">{app.name}</div>
                          {app.sex && <div className="text-[10px] text-muted-foreground capitalize">Gender: {app.sex}</div>}
                        </TableCell>
                        <TableCell className="py-3 px-4">
                          <span className="font-medium text-foreground text-xs">{app.jobTitle || "Direct Application"}</span>
                          <div className="text-[10px] text-muted-foreground">{app.department}</div>
                        </TableCell>
                        <TableCell className="py-3 px-4 space-y-0.5 text-xs">
                          <div className="flex items-center gap-1.5 text-muted-foreground">
                            <Phone className="size-3 text-muted-foreground" />
                            <a href={`tel:${app.number}`} className="hover:underline">{app.number}</a>
                          </div>
                          <div className="flex items-center gap-1.5 text-muted-foreground">
                            <Mail className="size-3 text-muted-foreground" />
                            <a href={`mailto:${app.email}`} className="hover:underline">{app.email}</a>
                          </div>
                        </TableCell>
                        <TableCell className="py-3 px-4">
                          {app.resumeUrl ? (
                            <a
                              href={app.resumeUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1.5 text-primary hover:underline font-medium text-xs bg-primary/10 hover:bg-primary/20 px-2.5 py-1 rounded-md transition-colors"
                            >
                              <FileText className="size-3.5" /> View CV
                            </a>
                          ) : app.resumeFileName ? (
                            <span
                              className="inline-flex items-center gap-1 text-xs text-muted-foreground bg-muted/40 px-2.5 py-1 rounded-md border border-border/50 max-w-[160px] truncate"
                              title={app.resumeFileName}
                            >
                              <FileText className="size-3 shrink-0" />
                              <span className="truncate">{app.resumeFileName}</span>
                            </span>
                          ) : (
                            <span className="text-muted-foreground/60 italic text-xs">No file</span>
                          )}
                        </TableCell>
                        <TableCell className="py-3 px-4">
                          <Select
                            value={app.status}
                            onValueChange={(val) => updateAppStatus(app._id, val)}
                          >
                            <SelectTrigger className="h-7 text-xs w-32 border-border bg-background">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent className="border-border bg-popover text-xs">
                              <SelectItem value="new">New</SelectItem>
                              <SelectItem value="reviewed">Reviewed</SelectItem>
                              <SelectItem value="shortlisted">Shortlisted</SelectItem>
                              <SelectItem value="rejected">Rejected</SelectItem>
                              <SelectItem value="hired">Hired</SelectItem>
                            </SelectContent>
                          </Select>
                        </TableCell>
                        <TableCell className="py-3 px-4 text-right">
                          <Button
                            size="sm"
                            variant="ghost"
                            type="button"
                            aria-label={`Delete application for ${app.name}`}
                            onClick={() => setDeleteTargetApp({ id: app._id, name: app.name })}
                            className="size-7 p-0 text-destructive hover:bg-destructive/10"
                          >
                            <Trash2 className="size-3.5" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* ===================== VACANCY SHEET DRAWER (60vw WIDTH) ===================== */}
      <Sheet open={drawerOpen} onOpenChange={setDrawerOpen}>
        <SheetContent className="w-full sm:w-[60vw] sm:max-w-[60vw] max-w-[60vw] overflow-y-auto p-0 flex flex-col">
          <SheetHeader className="p-6 border-b border-border bg-muted/20">
            <div className="flex items-center justify-between">
              <div>
                <SheetTitle className="text-lg font-bold text-foreground">
                  {editingVacancy ? `Edit Vacancy: ${editingVacancy.title}` : "Post New Job Vacancy"}
                </SheetTitle>
                <SheetDescription className="text-xs text-muted-foreground mt-0.5">
                  Configure job specifications, dynamic responsibilities, ImageKit flyers, and publishing status.
                </SheetDescription>
              </div>

              {hasLocalDraft && (
                <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-[11px] text-amber-600 dark:text-amber-300">
                  <span className="size-1.5 rounded-full bg-amber-500 animate-pulse" />
                  Auto-saved draft ({draftSavedAt})
                </div>
              )}
            </div>

            {/* Tabs */}
            <Tabs value={formTab} onValueChange={setFormTab} className="mt-4">
              <TabsList className="grid grid-cols-4 h-9 p-1 bg-muted/60">
                <TabsTrigger value="details" className="text-xs">Job Details</TabsTrigger>
                <TabsTrigger value="responsibilities" className="text-xs">Responsibilities</TabsTrigger>
                <TabsTrigger value="qualifications" className="text-xs">Qualifications &amp; Benefits</TabsTrigger>
                <TabsTrigger value="media" className="text-xs">ImageKit Flyer</TabsTrigger>
              </TabsList>
            </Tabs>
          </SheetHeader>

          <div className="flex-1 p-6 space-y-5">
            {/* TAB 1: Job Details */}
            {formTab === "details" && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold">Job Title *</Label>
                    <Input
                      placeholder="e.g. Senior Medical Oncologist / Staff Nurse"
                      value={formData.title}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                      className="text-xs h-9"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold">Hospital Department *</Label>
                    <select
                      value={formData.department}
                      onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                      className="w-full h-9 rounded-lg border border-border bg-background px-3 text-xs text-foreground focus:outline-hidden focus:ring-1 focus:ring-primary"
                    >
                      {HOSPITAL_DEPARTMENTS.map((dept) => (
                        <option key={dept} value={dept}>{dept}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold">Employment Type</Label>
                    <select
                      value={formData.type}
                      onChange={(e) => setFormData({ ...formData, type: e.target.value as any })}
                      className="w-full h-9 rounded-lg border border-border bg-background px-3 text-xs text-foreground focus:outline-hidden focus:ring-1 focus:ring-primary"
                    >
                      <option value="Full-time">Full-time</option>
                      <option value="Part-time">Part-time</option>
                      <option value="Contract">Contract</option>
                      <option value="Locum">Locum</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold">Experience Required *</Label>
                    <Input
                      placeholder="e.g. 2+ Years Post DM/DNB"
                      value={formData.experience}
                      onChange={(e) => setFormData({ ...formData, experience: e.target.value })}
                      className="text-xs h-9"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold">Open Positions (Count)</Label>
                    <Input
                      type="number"
                      min={1}
                      value={formData.openings}
                      onChange={(e) => setFormData({ ...formData, openings: Number(e.target.value) || 1 })}
                      className="text-xs h-9"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold">Job Location</Label>
                    <Input
                      placeholder="e.g. Gorakhpur (Main Hospital)"
                      value={formData.location}
                      onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                      className="text-xs h-9"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold">Salary / Compensation</Label>
                    <Input
                      placeholder="e.g. Best in Industry / Negotiable"
                      value={formData.salary}
                      onChange={(e) => setFormData({ ...formData, salary: e.target.value })}
                      className="text-xs h-9"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold">Job Role Overview *</Label>
                  <Textarea
                    placeholder="Provide a compelling summary of the medical position, key objectives, and why candidates should apply..."
                    value={formData.overview}
                    onChange={(e) => setFormData({ ...formData, overview: e.target.value })}
                    className="text-xs min-h-[90px]"
                  />
                </div>

                <div className="flex items-center gap-6 pt-2">
                  <label className="flex items-center gap-2 cursor-pointer text-xs font-medium text-foreground">
                    <input
                      type="checkbox"
                      checked={formData.isFeatured}
                      onChange={(e) => setFormData({ ...formData, isFeatured: e.target.checked })}
                      className="rounded border-border text-primary focus:ring-primary size-4"
                    />
                    Featured Vacancy (Highlighted on Careers Page)
                  </label>
                </div>
              </div>
            )}

            {/* TAB 2: Responsibilities Dynamic List */}
            {formTab === "responsibilities" && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <Label className="text-xs font-semibold">Key Job Responsibilities</Label>
                  <span className="text-[11px] text-muted-foreground">{formData.responsibilities.length} items</span>
                </div>

                {/* Add new item input */}
                <div className="flex items-center gap-2">
                  <Input
                    placeholder="Add a new responsibility item..."
                    value={newRespItem}
                    onChange={(e) => setNewRespItem(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && newRespItem.trim()) {
                        e.preventDefault();
                        setFormData({
                          ...formData,
                          responsibilities: [...formData.responsibilities, newRespItem.trim()],
                        });
                        setNewRespItem("");
                      }
                    }}
                    className="text-xs h-9 flex-1"
                  />
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => {
                      if (newRespItem.trim()) {
                        setFormData({
                          ...formData,
                          responsibilities: [...formData.responsibilities, newRespItem.trim()],
                        });
                        setNewRespItem("");
                      }
                    }}
                    className="text-xs h-9 gap-1"
                  >
                    <Plus className="size-3.5" /> Add
                  </Button>
                </div>

                {/* List items */}
                <div className="space-y-2 max-h-[360px] overflow-y-auto pr-1">
                  {formData.responsibilities.map((item, idx) => (
                    <div key={idx} className="flex items-center justify-between p-2.5 rounded-xl border border-border bg-card/60 text-xs">
                      <span className="flex-1 mr-2 leading-relaxed">{item}</span>
                      <Button
                        type="button"
                        size="icon"
                        variant="ghost"
                        onClick={() => {
                          setFormData({
                            ...formData,
                            responsibilities: formData.responsibilities.filter((_, i) => i !== idx),
                          });
                        }}
                        className="size-6 text-muted-foreground hover:text-destructive shrink-0"
                      >
                        <X className="size-3.5" />
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 3: Qualifications & Benefits */}
            {formTab === "qualifications" && (
              <div className="space-y-5">
                {/* Qualifications Section */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Label className="text-xs font-semibold">Educational Qualifications &amp; Certifications</Label>
                    <span className="text-[11px] text-muted-foreground">{formData.qualifications.length} items</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <Input
                      placeholder="Add degree / council registration requirement..."
                      value={newQualItem}
                      onChange={(e) => setNewQualItem(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && newQualItem.trim()) {
                          e.preventDefault();
                          setFormData({
                            ...formData,
                            qualifications: [...formData.qualifications, newQualItem.trim()],
                          });
                          setNewQualItem("");
                        }
                      }}
                      className="text-xs h-9 flex-1"
                    />
                    <Button
                      type="button"
                      size="sm"
                      onClick={() => {
                        if (newQualItem.trim()) {
                          setFormData({
                            ...formData,
                            qualifications: [...formData.qualifications, newQualItem.trim()],
                          });
                          setNewQualItem("");
                        }
                      }}
                      className="text-xs h-9 gap-1"
                    >
                      <Plus className="size-3.5" /> Add
                    </Button>
                  </div>

                  <div className="space-y-1.5 max-h-[160px] overflow-y-auto pr-1">
                    {formData.qualifications.map((item, idx) => (
                      <div key={idx} className="flex items-center justify-between p-2 rounded-lg border border-border bg-card/60 text-xs">
                        <span className="flex-1 mr-2">{item}</span>
                        <Button
                          type="button"
                          size="icon"
                          variant="ghost"
                          onClick={() => {
                            setFormData({
                              ...formData,
                              qualifications: formData.qualifications.filter((_, i) => i !== idx),
                            });
                          }}
                          className="size-6 text-muted-foreground hover:text-destructive shrink-0"
                        >
                          <X className="size-3.5" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Benefits Section */}
                <div className="space-y-3 pt-3 border-t border-border">
                  <div className="flex items-center justify-between">
                    <Label className="text-xs font-semibold">Perks, Benefits &amp; Insurance</Label>
                    <span className="text-[11px] text-muted-foreground">{formData.benefits.length} items</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <Input
                      placeholder="Add benefit / perk item..."
                      value={newBenItem}
                      onChange={(e) => setNewBenItem(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && newBenItem.trim()) {
                          e.preventDefault();
                          setFormData({
                            ...formData,
                            benefits: [...formData.benefits, newBenItem.trim()],
                          });
                          setNewBenItem("");
                        }
                      }}
                      className="text-xs h-9 flex-1"
                    />
                    <Button
                      type="button"
                      size="sm"
                      onClick={() => {
                        if (newBenItem.trim()) {
                          setFormData({
                            ...formData,
                            benefits: [...formData.benefits, newBenItem.trim()],
                          });
                          setNewBenItem("");
                        }
                      }}
                      className="text-xs h-9 gap-1"
                    >
                      <Plus className="size-3.5" /> Add
                    </Button>
                  </div>

                  <div className="space-y-1.5 max-h-[160px] overflow-y-auto pr-1">
                    {formData.benefits.map((item, idx) => (
                      <div key={idx} className="flex items-center justify-between p-2 rounded-lg border border-border bg-card/60 text-xs">
                        <span className="flex-1 mr-2">{item}</span>
                        <Button
                          type="button"
                          size="icon"
                          variant="ghost"
                          onClick={() => {
                            setFormData({
                              ...formData,
                              benefits: formData.benefits.filter((_, i) => i !== idx),
                            });
                          }}
                          className="size-6 text-muted-foreground hover:text-destructive shrink-0"
                        >
                          <X className="size-3.5" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 4: ImageKit Media Flyer */}
            {formTab === "media" && (
              <div className="space-y-4">
                <div className="p-4 rounded-xl border border-border bg-muted/20">
                  <div className="flex items-center gap-2 mb-2">
                    <Sparkles className="size-4 text-primary" />
                    <h4 className="text-xs font-bold text-foreground">ImageKit Recruitment Flyer Upload</h4>
                  </div>
                  <p className="text-[11px] text-muted-foreground leading-relaxed">
                    Optional banner or walk-in flyer for this vacancy. Uploaded directly to ImageKit CDN (`/hospital-cms/careers`).
                  </p>
                </div>

                <ImageKitUploader
                  value={formData.flyerImage}
                  onChange={(val) => {
                    const url = typeof val === "string" ? val : val?.url || "";
                    setFormData({ ...formData, flyerImage: url });
                  }}
                  folder="/hospital-cms/careers"
                  label="Recruitment Flyer / Walk-in Banner"
                  helperText="Recommended: 1200x630px or square flyer. WebP / PNG / JPG supported."
                />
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
                onClick={() => handleSaveVacancy("draft")}
                disabled={savingVacancy}
                className="text-xs gap-1.5 border-amber-500/40 text-amber-700 dark:text-amber-300 hover:bg-amber-500/10 font-medium"
              >
                <Save className="size-3.5" />
                Save as Draft
              </Button>

              <Button
                type="button"
                size="sm"
                onClick={() => handleSaveVacancy("active")}
                disabled={savingVacancy}
                className="text-xs gap-1.5 font-semibold shadow-xs"
              >
                {savingVacancy ? (
                  <>
                    <Loader2 className="size-3.5 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Send className="size-3.5" />
                    Publish Vacancy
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
              Confirm Delete Vacancy
            </DialogTitle>
            <DialogDescription className="text-xs">
              Are you sure you want to permanently delete this job vacancy? This action cannot be undone and will remove it from the public careers page.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button variant="outline" size="sm" onClick={() => setDeleteConfirmId(null)} className="text-xs">
              Cancel
            </Button>
            <Button
              variant="destructive"
              size="sm"
              onClick={() => deleteConfirmId && handleDeleteVacancy(deleteConfirmId)}
              className="text-xs"
            >
              Confirm Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Application Confirmation Dialog */}
      <ConfirmDialog
        open={Boolean(deleteTargetApp)}
        onOpenChange={(open) => !open && setDeleteTargetApp(null)}
        title="Delete Job Application"
        description={`Are you sure you want to permanently delete the application record for "${deleteTargetApp?.name}"? This action cannot be undone.`}
        confirmText="Delete Application"
        variant="destructive"
        onConfirm={async () => {
          if (deleteTargetApp) {
            await handleDeleteApp(deleteTargetApp.id);
          }
        }}
      />
    </div>
  );
}
