"use client";

import { useState, useEffect, useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Award,
  Plus,
  Search,
  Edit3,
  Trash2,
  CheckCircle2,
  ExternalLink,
  Loader2,
  X,
  Save,
  Eye,
  Stethoscope,
  MoveUp,
  MoveDown,
  FileText,
  MessageSquare,
  Sparkles,
  Camera,
  Send,
  RotateCcw,
  AlertCircle,
  HelpCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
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
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { ImageKitUploader } from "@features/media/components/admin/ImageKitUploader";
import { toast } from "sonner";

export interface LeaderItem {
  _id?: string;
  slug: string;
  nameEn: string;
  nameHi: string;
  roleEn: string;
  roleHi: string;
  qualificationEn: string;
  qualificationHi: string;
  shortBioEn: string;
  shortBioHi: string;
  image: string;
  fullImage?: string;
  greetingEn?: string;
  greetingHi?: string;
  messageEn: string[];
  messageHi: string[];
  visionTitleEn?: string;
  visionTitleHi?: string;
  visionTextEn?: string;
  visionTextHi?: string;
  supportingMessageEn?: string;
  supportingMessageHi?: string;
  commitmentEn: string[];
  commitmentHi: string[];
  closingEn?: string;
  closingHi?: string;
  organizationEn?: string;
  organizationHi?: string;
  order: number;
  isActive: boolean;
  isDraft?: boolean;
}

const EMPTY_LEADER: LeaderItem = {
  slug: "",
  nameEn: "",
  nameHi: "",
  roleEn: "",
  roleHi: "",
  qualificationEn: "",
  qualificationHi: "",
  shortBioEn: "",
  shortBioHi: "",
  image: "/leaders/doc-alok-tiwari-card.webp",
  fullImage: "/leaders/doc-alok-tiwari.webp",
  greetingEn: "Namaste and Warm Greetings,",
  greetingHi: "नमस्ते एवं सादर अभिवादन,",
  messageEn: [""],
  messageHi: [""],
  visionTitleEn: "Our Vision for Care",
  visionTitleHi: "स्वास्थ्य सेवा के लिए हमारा दृष्टिकोण",
  visionTextEn: "",
  visionTextHi: "",
  supportingMessageEn: "",
  supportingMessageHi: "",
  commitmentEn: [""],
  commitmentHi: [""],
  closingEn: "With Warm Regards,",
  closingHi: "सादर शुभकामनाओं सहित,",
  organizationEn: "Synergy Super Speciality Hospital & Cancer Institute",
  organizationHi: "सिनर्जी सुपर-स्पेशलिटी हॉस्पिटल एवं कैंसर संस्थान",
  order: 1,
  isActive: true,
  isDraft: false,
};

const DRAFT_STORAGE_KEY = "synergy_leadership_form_draft_v1";

export default function LeadershipAdminPage() {
  const [leaders, setLeaders] = useState<LeaderItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "published" | "draft">("all");

  // Sheet / Drawer state
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [formData, setFormData] = useState<LeaderItem>(EMPTY_LEADER);
  const [activeTab, setActiveTab] = useState<"profile" | "message" | "vision" | "media">("profile");

  // Draft management state
  const [hasLocalDraft, setHasLocalDraft] = useState(false);
  const [draftSavedAt, setDraftSavedAt] = useState<string>("");
  const [showRestorePrompt, setShowRestorePrompt] = useState(false);

  // Delete confirmation dialog
  const [deleteConfirmTarget, setDeleteConfirmTarget] = useState<LeaderItem | null>(null);

  const loadLeaders = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/admin/leadership");
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setLeaders(data.leaders || []);
    } catch (err: any) {
      toast.error(err.message || "Failed to load leaders");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLeaders();
  }, []);

  // Check for local storage draft on initial load
  useEffect(() => {
    try {
      const saved = localStorage.getItem(DRAFT_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed?.data) {
          setHasLocalDraft(true);
          setDraftSavedAt(
            parsed.timestamp
              ? new Date(parsed.timestamp).toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                })
              : "recently"
          );
        }
      }
    } catch {
      // LocalStorage unavailable
    }
  }, []);

  // Auto-save form changes to localStorage
  useEffect(() => {
    if (!isDrawerOpen || !formData.nameEn) return;

    const timer = setTimeout(() => {
      try {
        localStorage.setItem(
          DRAFT_STORAGE_KEY,
          JSON.stringify({
            data: formData,
            timestamp: new Date().toISOString(),
          })
        );
        setHasLocalDraft(true);
        setDraftSavedAt(
          new Date().toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          })
        );
      } catch {
        // quota exceeded or private mode
      }
    }, 1000);

    return () => clearTimeout(timer);
  }, [formData, isDrawerOpen]);

  const restoreDraft = () => {
    try {
      const saved = localStorage.getItem(DRAFT_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed?.data) {
          setFormData(parsed.data);
          setShowRestorePrompt(false);
          toast.success("Draft restored successfully!");
        }
      }
    } catch {
      toast.error("Could not restore draft");
    }
  };

  const discardDraft = () => {
    try {
      localStorage.removeItem(DRAFT_STORAGE_KEY);
      setHasLocalDraft(false);
      setDraftSavedAt("");
      setShowRestorePrompt(false);
      toast.info("Draft discarded");
    } catch {
      // ignore
    }
  };

  const handleOpenAdd = () => {
    const newLeader: LeaderItem = {
      ...EMPTY_LEADER,
      slug: `Dr-New-Leader-${Date.now().toString().slice(-4)}`,
      order: leaders.length + 1,
    };
    setFormData(newLeader);
    setActiveTab("profile");
    setIsDrawerOpen(true);

    // Check if there is an existing unsaved draft
    try {
      const saved = localStorage.getItem(DRAFT_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed?.data && parsed.data.nameEn) {
          setShowRestorePrompt(true);
        }
      }
    } catch {}
  };

  const handleOpenEdit = (item: LeaderItem) => {
    const maxMsgLen = Math.max(
      Array.isArray(item.messageEn) && item.messageEn.length ? item.messageEn.length : 1,
      Array.isArray(item.messageHi) && item.messageHi.length ? item.messageHi.length : 1,
      1
    );
    const msgEn = Array.from({ length: maxMsgLen }, (_, i) => item.messageEn?.[i] || "");
    const msgHi = Array.from({ length: maxMsgLen }, (_, i) => item.messageHi?.[i] || "");

    const maxCommLen = Math.max(
      Array.isArray(item.commitmentEn) && item.commitmentEn.length ? item.commitmentEn.length : 1,
      Array.isArray(item.commitmentHi) && item.commitmentHi.length ? item.commitmentHi.length : 1,
      1
    );
    const commEn = Array.from({ length: maxCommLen }, (_, i) => item.commitmentEn?.[i] || "");
    const commHi = Array.from({ length: maxCommLen }, (_, i) => item.commitmentHi?.[i] || "");

    setFormData({
      ...item,
      organizationEn: item.organizationEn || EMPTY_LEADER.organizationEn,
      organizationHi: item.organizationHi || EMPTY_LEADER.organizationHi,
      messageEn: msgEn,
      messageHi: msgHi,
      commitmentEn: commEn,
      commitmentHi: commHi,
      isDraft: item.isDraft || false,
    });
    setActiveTab("profile");
    setIsDrawerOpen(true);
    setShowRestorePrompt(false);
  };

  const handleAddParagraph = () => {
    setFormData((prev) => ({
      ...prev,
      messageEn: [...prev.messageEn, ""],
      messageHi: [...prev.messageHi, ""],
    }));
  };

  const handleRemoveParagraph = (index: number) => {
    if (formData.messageEn.length <= 1) {
      toast.error("At least one speech paragraph is required.");
      return;
    }
    setFormData((prev) => {
      const updatedEn = [...prev.messageEn];
      const updatedHi = [...prev.messageHi];
      updatedEn.splice(index, 1);
      updatedHi.splice(index, 1);
      return {
        ...prev,
        messageEn: updatedEn,
        messageHi: updatedHi,
      };
    });
  };

  const handleAddCommitment = () => {
    setFormData((prev) => ({
      ...prev,
      commitmentEn: [...prev.commitmentEn, ""],
      commitmentHi: [...prev.commitmentHi, ""],
    }));
  };

  const handleRemoveCommitment = (index: number) => {
    if (formData.commitmentEn.length <= 1) {
      toast.error("At least one commitment point is required.");
      return;
    }
    setFormData((prev) => {
      const updatedEn = [...prev.commitmentEn];
      const updatedHi = [...prev.commitmentHi];
      updatedEn.splice(index, 1);
      updatedHi.splice(index, 1);
      return {
        ...prev,
        commitmentEn: updatedEn,
        commitmentHi: updatedHi,
      };
    });
  };

  const handleSave = async (asDraft: boolean = false) => {
    if (!formData.nameEn.trim() || !formData.nameHi.trim() || !formData.slug.trim()) {
      toast.error("Doctor Slug, English Name, and Hindi Name are required.");
      return;
    }

    const payload: LeaderItem = {
      ...formData,
      isDraft: asDraft,
      isActive: asDraft ? false : formData.isActive,
    };

    try {
      setSaving(true);
      const res = await fetch("/api/admin/leadership", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      // Clear local draft on success
      try {
        localStorage.removeItem(DRAFT_STORAGE_KEY);
        setHasLocalDraft(false);
      } catch {}

      toast.success(
        asDraft
          ? "Leader saved as Draft successfully!"
          : "Leadership profile published successfully!"
      );
      setIsDrawerOpen(false);
      loadLeaders();
    } catch (err: any) {
      toast.error(err.message || "Failed to save leader");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteConfirmTarget?._id) return;

    try {
      const res = await fetch(`/api/admin/leadership?id=${deleteConfirmTarget._id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      toast.success(`Removed "${deleteConfirmTarget.nameEn}" from Leadership.`);
      setDeleteConfirmTarget(null);
      loadLeaders();
    } catch (err: any) {
      toast.error(err.message || "Failed to delete leader");
    }
  };

  // Filtered leaders
  const filteredLeaders = useMemo(() => {
    return leaders.filter((leader) => {
      const matchesSearch =
        leader.nameEn.toLowerCase().includes(search.toLowerCase()) ||
        leader.nameHi.toLowerCase().includes(search.toLowerCase()) ||
        leader.roleEn.toLowerCase().includes(search.toLowerCase()) ||
        leader.slug.toLowerCase().includes(search.toLowerCase());

      if (!matchesSearch) return false;

      if (statusFilter === "published") {
        return leader.isActive !== false && !leader.isDraft;
      }
      if (statusFilter === "draft") {
        return leader.isDraft === true || leader.isActive === false;
      }
      return true;
    });
  }, [leaders, search, statusFilter]);

  return (
    <div className="space-y-6">
      {/* Top Banner / Breadcrumb Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100 font-heading">
              Leadership Management
            </h1>
            <Badge variant="outline" className="text-xs bg-indigo-50/50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800">
              {leaders.length} Profiles
            </Badge>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Manage hospital founders, directors, bilingual bio profiles, speech messages, and ImageKit high-res portraits.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {hasLocalDraft && (
            <Button
              variant="outline"
              size="sm"
              onClick={restoreDraft}
              className="text-xs gap-1.5 border-amber-400/50 text-amber-700 dark:text-amber-300 hover:bg-amber-50 dark:hover:bg-amber-950/40"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Restore Draft ({draftSavedAt})
            </Button>
          )}

          <Button
            size="sm"
            onClick={handleOpenAdd}
            className="text-xs bg-indigo-600 hover:bg-indigo-700 text-white font-medium gap-1.5 shadow-sm"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Leader Profile
          </Button>
        </div>
      </div>

      {/* Search and Filters Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800">
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <Input
            placeholder="Search by name, role or slug..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 text-xs h-9 bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800"
          />
        </div>

        <div className="flex items-center gap-1.5 w-full sm:w-auto">
          <Button
            variant={statusFilter === "all" ? "secondary" : "ghost"}
            size="sm"
            onClick={() => setStatusFilter("all")}
            className="text-xs h-8"
          >
            All ({leaders.length})
          </Button>
          <Button
            variant={statusFilter === "published" ? "secondary" : "ghost"}
            size="sm"
            onClick={() => setStatusFilter("published")}
            className="text-xs h-8 text-emerald-600 dark:text-emerald-400"
          >
            Published ({leaders.filter((l) => l.isActive !== false && !l.isDraft).length})
          </Button>
          <Button
            variant={statusFilter === "draft" ? "secondary" : "ghost"}
            size="sm"
            onClick={() => setStatusFilter("draft")}
            className="text-xs h-8 text-amber-600 dark:text-amber-400"
          >
            Drafts ({leaders.filter((l) => l.isDraft === true || l.isActive === false).length})
          </Button>
        </div>
      </div>

      {/* Leaders Grid */}
      {loading ? (
        <div className="min-h-[40vh] flex flex-col items-center justify-center gap-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-8">
          <Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />
          <p className="text-xs text-slate-500 dark:text-slate-400">Loading leadership profiles...</p>
        </div>
      ) : filteredLeaders.length === 0 ? (
        <div className="text-center py-16 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-8 space-y-3">
          <Award className="w-10 h-10 text-slate-300 dark:text-slate-600 mx-auto" />
          <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-200">No Leaders Found</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            {search ? `No profiles match "${search}". Try clearing the search query.` : "Start by adding the hospital leadership."}
          </p>
          <Button size="sm" onClick={handleOpenAdd} className="text-xs bg-indigo-600 hover:bg-indigo-700 text-white mt-2">
            <Plus className="w-3.5 h-3.5 mr-1" /> Add Leader
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredLeaders.map((leader) => (
            <Card
              key={leader.slug || leader._id}
              className="group overflow-hidden border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:shadow-md transition-all flex flex-col justify-between"
            >
              <div>
                {/* Header portrait preview + Order & Status badges */}
                <div className="relative h-48 w-full bg-slate-100 dark:bg-slate-950 overflow-hidden">
                  <Image
                    src={leader.image || "/fallback-image.webp"}
                    alt={leader.nameEn}
                    fill
                    className="object-cover object-top group-hover:scale-105 transition-transform duration-300"
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

                  {/* Top Badges */}
                  <div className="absolute top-3 left-3 flex items-center gap-1.5">
                    <Badge className="bg-white/90 dark:bg-slate-900/90 text-slate-900 dark:text-slate-100 text-[10px] font-mono border-0 backdrop-blur-xs">
                      Order #{leader.order}
                    </Badge>
                  </div>

                  <div className="absolute top-3 right-3 flex items-center gap-1.5">
                    {leader.isDraft ? (
                      <Badge className="bg-amber-500/90 text-white text-[10px] border-0 backdrop-blur-xs">
                        Draft
                      </Badge>
                    ) : leader.isActive ? (
                      <Badge className="bg-emerald-600/90 text-white text-[10px] border-0 backdrop-blur-xs flex items-center gap-1">
                        <CheckCircle2 className="w-2.5 h-2.5" /> Published
                      </Badge>
                    ) : (
                      <Badge className="bg-slate-600/90 text-white text-[10px] border-0 backdrop-blur-xs">
                        Inactive
                      </Badge>
                    )}
                  </div>

                  {/* Name and Designation Overlay */}
                  <div className="absolute bottom-3 left-3 right-3 text-white">
                    <h3 className="font-bold text-sm leading-tight text-white drop-shadow-xs">
                      {leader.nameEn}
                    </h3>
                    <p className="text-xs text-indigo-200 line-clamp-1 mt-0.5">
                      {leader.roleEn}
                    </p>
                    <p className="text-[11px] text-slate-300 font-hindi mt-0.5">
                      {leader.nameHi} • {leader.roleHi}
                    </p>
                  </div>
                </div>

                {/* Card Content Snippet */}
                <CardContent className="p-4 space-y-3">
                  <div className="space-y-1">
                    <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
                      Qualifications
                    </span>
                    <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2 leading-relaxed">
                      {leader.qualificationEn || "No qualifications specified."}
                    </p>
                  </div>

                  <div className="space-y-1 pt-1 border-t border-slate-100 dark:border-slate-800">
                    <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
                      Vision Highlight
                    </span>
                    <p className="text-xs text-slate-600 dark:text-slate-400 italic line-clamp-2">
                      &quot;{leader.visionTextEn || leader.shortBioEn || "Leading healthcare with compassion."}&quot;
                    </p>
                  </div>
                </CardContent>
              </div>

              {/* Card Actions Footer */}
              <div className="p-4 pt-0 border-t border-slate-100 dark:border-slate-800 mt-2 flex items-center justify-between gap-2">
                <Link
                  href={`/leadership/${leader.slug}`}
                  target="_blank"
                  className="text-xs text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1"
                >
                  <ExternalLink className="w-3 h-3" /> Live Page
                </Link>

                <div className="flex items-center gap-1.5">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleOpenEdit(leader)}
                    className="text-xs h-8 gap-1.5 border-slate-300 dark:border-slate-700 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 hover:text-indigo-700 dark:hover:text-indigo-300 font-medium"
                  >
                    <Edit3 className="w-3.5 h-3.5" /> Edit
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setDeleteConfirmTarget(leader)}
                    className="text-xs h-8 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 p-2"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* SHADCN SHEET DRAWER (60% OF SCREEN WIDTH) */}
      <Sheet open={isDrawerOpen} onOpenChange={setIsDrawerOpen}>
        <SheetContent className="w-full sm:w-[60vw] sm:max-w-[60vw] max-w-[60vw] overflow-y-auto p-0 flex flex-col">
          {/* Sheet Header */}
          <SheetHeader className="p-5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60 sticky top-0 z-20 backdrop-blur-xs">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="p-2 rounded-xl bg-indigo-100 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-400">
                  <Stethoscope className="w-5 h-5" />
                </span>
                <div>
                  <SheetTitle className="text-base font-bold text-slate-900 dark:text-slate-100 font-heading">
                    {formData._id ? `Edit: ${formData.nameEn}` : "Add Leader Profile"}
                  </SheetTitle>
                  <SheetDescription className="text-xs text-slate-500 dark:text-slate-400">
                    Bilingual leadership profile, full message speech, vision, and ImageKit portraits.
                  </SheetDescription>
                </div>
              </div>

              {/* Pulsing Auto-saved Draft Indicator */}
              {hasLocalDraft && (
                <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-[11px] text-amber-700 dark:text-amber-300 font-medium">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                  Auto-saved draft ({draftSavedAt})
                </div>
              )}
            </div>

            {/* Restore Prompt Banner */}
            {showRestorePrompt && (
              <div className="mt-3 p-3 rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs text-amber-800 dark:text-amber-200">
                  <AlertCircle className="w-4 h-4 shrink-0 text-amber-600" />
                  <span>Unsaved draft found in local storage. Would you like to restore it?</span>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={discardDraft}
                    className="text-[11px] h-7 border-amber-300 dark:border-amber-700 text-amber-700 dark:text-amber-300"
                  >
                    Discard
                  </Button>
                  <Button
                    size="sm"
                    onClick={restoreDraft}
                    className="text-[11px] h-7 bg-amber-600 hover:bg-amber-700 text-white"
                  >
                    Restore
                  </Button>
                </div>
              </div>
            )}

            {/* Navigation Tabs Bar */}
            <Tabs
              value={activeTab}
              onValueChange={(val) => setActiveTab(val as any)}
              className="mt-3"
            >
              <TabsList className="grid grid-cols-4 h-9 p-1 bg-slate-200/60 dark:bg-slate-800">
                <TabsTrigger value="profile" className="text-xs gap-1.5">
                  <FileText className="w-3.5 h-3.5" /> Profile & Titles
                </TabsTrigger>
                <TabsTrigger value="message" className="text-xs gap-1.5">
                  <MessageSquare className="w-3.5 h-3.5" /> Speech Message
                </TabsTrigger>
                <TabsTrigger value="vision" className="text-xs gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" /> Vision & Goals
                </TabsTrigger>
                <TabsTrigger value="media" className="text-xs gap-1.5">
                  <Camera className="w-3.5 h-3.5" /> ImageKit Photos
                </TabsTrigger>
              </TabsList>
            </Tabs>
          </SheetHeader>

          {/* Form Tab Contents */}
          <div className="flex-1 p-6 space-y-6">
            {/* TAB 1: Profile & Titles */}
            {activeTab === "profile" && (
              <div className="space-y-5">
                {/* Slugs and Orders Row */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700/60">
                  <div className="space-y-1 sm:col-span-2">
                    <Label className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                      Profile URL Slug (Identifier) *
                    </Label>
                    <Input
                      value={formData.slug}
                      onChange={(e) =>
                        setFormData({ ...formData, slug: e.target.value.replace(/\s+/g, "-") })
                      }
                      placeholder="e.g. Dr-Alok-Tiwari"
                      className="text-xs h-8 bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-700 font-mono"
                    />
                    <span className="text-[10px] text-slate-400">
                      Live URL: /leadership/{formData.slug || "slug"}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1">
                      <Label className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                        Display Order
                      </Label>
                      <Input
                        type="number"
                        value={formData.order}
                        onChange={(e) =>
                          setFormData({ ...formData, order: parseInt(e.target.value) || 0 })
                        }
                        className="text-xs h-8 bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-700"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                        Visibility
                      </Label>
                      <select
                        value={formData.isActive ? "true" : "false"}
                        onChange={(e) =>
                          setFormData({ ...formData, isActive: e.target.value === "true" })
                        }
                        className="w-full text-xs h-8 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 px-2"
                      >
                        <option value="true">Active (Live)</option>
                        <option value="false">Hidden (Inactive)</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Doctor Names Row */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                      <span>🇬🇧</span> Doctor Full Name (English) *
                    </Label>
                    <Input
                      value={formData.nameEn}
                      onChange={(e) => setFormData({ ...formData, nameEn: e.target.value })}
                      placeholder="e.g. Dr. Alok Tiwari"
                      className="text-xs h-9 bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-700"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                      <span>🇮🇳</span> Doctor Full Name (Hindi - हिन्दी) *
                    </Label>
                    <Input
                      value={formData.nameHi}
                      onChange={(e) => setFormData({ ...formData, nameHi: e.target.value })}
                      placeholder="उदा. डॉ. आलोक तिवारी"
                      className="text-xs h-9 bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-700"
                    />
                  </div>
                </div>

                {/* Designation / Official Role */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                      <span>🇬🇧</span> Official Designation / Role (English) *
                    </Label>
                    <Input
                      value={formData.roleEn}
                      onChange={(e) => setFormData({ ...formData, roleEn: e.target.value })}
                      placeholder="e.g. Managing Director & Senior Surgical Oncologist"
                      className="text-xs h-9 bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-700"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                      <span>🇮🇳</span> Official Designation / Role (Hindi - हिन्दी) *
                    </Label>
                    <Input
                      value={formData.roleHi}
                      onChange={(e) => setFormData({ ...formData, roleHi: e.target.value })}
                      placeholder="उदा. प्रबंध निदेशक एवं वरिष्ठ सर्जिकल ऑन्कोलॉजिस्ट"
                      className="text-xs h-9 bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-700"
                    />
                  </div>
                </div>

                {/* Qualifications & Degrees */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                      <span>🇬🇧</span> Degrees &amp; Qualifications (English)
                    </Label>
                    <Textarea
                      rows={2}
                      value={formData.qualificationEn}
                      onChange={(e) =>
                        setFormData({ ...formData, qualificationEn: e.target.value })
                      }
                      placeholder="e.g. Chief Surgical Oncologist, MBBS, MS, DNB, Dip MAS, daVinciXi Certified..."
                      className="text-xs bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-700"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                      <span>🇮🇳</span> Degrees &amp; Qualifications (Hindi - हिन्दी)
                    </Label>
                    <Textarea
                      rows={2}
                      value={formData.qualificationHi}
                      onChange={(e) =>
                        setFormData({ ...formData, qualificationHi: e.target.value })
                      }
                      placeholder="उदा. चीफ सर्जिकल ऑन्कोलॉजिस्ट, एमबीबीएस, एमएस, डीएनबी, दाविंची एक्सआई..."
                      className="text-xs bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-700"
                    />
                  </div>
                </div>

                {/* Homepage Card Short Bio */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                      <span>🇬🇧</span> Homepage Card Short Bio (English)
                    </Label>
                    <Textarea
                      rows={2}
                      value={formData.shortBioEn}
                      onChange={(e) =>
                        setFormData({ ...formData, shortBioEn: e.target.value })
                      }
                      placeholder="Concise bio rendered on the Homepage Leaders grid..."
                      className="text-xs bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-700"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                      <span>🇮🇳</span> Homepage Card Short Bio (Hindi - हिन्दी)
                    </Label>
                    <Textarea
                      rows={2}
                      value={formData.shortBioHi}
                      onChange={(e) =>
                        setFormData({ ...formData, shortBioHi: e.target.value })
                      }
                      placeholder="होमपेज कार्ड पर प्रदर्शित होने वाला संक्षिप्त विवरण..."
                      className="text-xs bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-700"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: Speech Message */}
            {activeTab === "message" && (
              <div className="space-y-6">
                {/* Salutation Greeting */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                      <span>🇬🇧</span> Salutation Greeting (English)
                    </Label>
                    <Input
                      value={formData.greetingEn || ""}
                      onChange={(e) => setFormData({ ...formData, greetingEn: e.target.value })}
                      placeholder="e.g. Welcome to Synergy Super Speciality Hospital & Cancer Institute."
                      className="text-xs h-9 bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-700"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                      <span>🇮🇳</span> Salutation Greeting (Hindi - हिन्दी)
                    </Label>
                    <Input
                      value={formData.greetingHi || ""}
                      onChange={(e) => setFormData({ ...formData, greetingHi: e.target.value })}
                      placeholder="उदा. सिनर्जी सुपर स्पेशलिटी अस्पताल और कैंसर संस्थान में आपका स्वागत है।"
                      className="text-xs h-9 bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-700"
                    />
                  </div>
                </div>

                {/* Speech Paragraphs List */}
                <div className="space-y-3 p-4 rounded-xl border border-slate-200 dark:border-slate-700/60 bg-slate-50/50 dark:bg-slate-800/20">
                  <div className="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-slate-700">
                    <div>
                      <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                        <MessageSquare className="w-3.5 h-3.5 text-indigo-600" /> Speech Paragraphs ({formData.messageEn.length})
                      </h4>
                      <p className="text-[11px] text-slate-500">
                        Rendered on the full leadership message page in bilingual side-by-side format.
                      </p>
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={handleAddParagraph}
                      className="text-xs h-7 border-indigo-200 dark:border-indigo-800 text-indigo-600 dark:text-indigo-400 gap-1"
                    >
                      <Plus className="w-3 h-3" /> Add Paragraph
                    </Button>
                  </div>

                  <div className="space-y-4 pt-1">
                    {formData.messageEn.map((_, pIdx) => (
                      <div
                        key={pIdx}
                        className="p-3.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 space-y-2.5 shadow-2xs"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-bold text-slate-600 dark:text-slate-300">
                            Paragraph #{pIdx + 1}
                          </span>
                          {formData.messageEn.length > 1 && (
                            <button
                              type="button"
                              onClick={() => handleRemoveParagraph(pIdx)}
                              className="text-rose-500 hover:text-rose-700 text-xs flex items-center gap-1"
                            >
                              <Trash2 className="w-3 h-3" /> Remove
                            </button>
                          )}
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          <div className="space-y-1">
                            <Label className="text-[11px] text-slate-600 dark:text-slate-400">
                              English Text
                            </Label>
                            <Textarea
                              rows={3}
                              value={formData.messageEn[pIdx] || ""}
                              onChange={(e) => {
                                const updated = [...formData.messageEn];
                                updated[pIdx] = e.target.value;
                                setFormData({ ...formData, messageEn: updated });
                              }}
                              placeholder="English paragraph body..."
                              className="text-xs bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-700"
                            />
                          </div>

                          <div className="space-y-1">
                            <Label className="text-[11px] text-slate-600 dark:text-slate-400">
                              Hindi Text (हिन्दी)
                            </Label>
                            <Textarea
                              rows={3}
                              value={formData.messageHi[pIdx] || ""}
                              onChange={(e) => {
                                const updated = [...formData.messageHi];
                                updated[pIdx] = e.target.value;
                                setFormData({ ...formData, messageHi: updated });
                              }}
                              placeholder="हिन्दी पैराग्राफ सामग्री..."
                              className="text-xs bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-700"
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Closing Valediction and Organization Signature */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                      <span>🇬🇧</span> Closing Valediction (English)
                    </Label>
                    <Input
                      value={formData.closingEn || ""}
                      onChange={(e) => setFormData({ ...formData, closingEn: e.target.value })}
                      placeholder="e.g. With warm regards,"
                      className="text-xs h-9 bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-700"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                      <span>🇮🇳</span> Closing Valediction (Hindi - हिन्दी)
                    </Label>
                    <Input
                      value={formData.closingHi || ""}
                      onChange={(e) => setFormData({ ...formData, closingHi: e.target.value })}
                      placeholder="उदा. सस्नेह अभिवादन सहित,"
                      className="text-xs h-9 bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-700"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                      <span>🇬🇧</span> Organization Signature (English)
                    </Label>
                    <Input
                      value={formData.organizationEn || ""}
                      onChange={(e) => setFormData({ ...formData, organizationEn: e.target.value })}
                      placeholder="e.g. Synergy Super Speciality Hospital & Cancer Institute"
                      className="text-xs h-9 bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-700"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                      <span>🇮🇳</span> Organization Signature (Hindi - हिन्दी)
                    </Label>
                    <Input
                      value={formData.organizationHi || ""}
                      onChange={(e) => setFormData({ ...formData, organizationHi: e.target.value })}
                      placeholder="उदा. सिनर्जी सुपर-स्पेशलिटी हॉस्पिटल एवं कैंसर संस्थान"
                      className="text-xs h-9 bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-700"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* TAB 3: Vision & Commitments */}
            {activeTab === "vision" && (
              <div className="space-y-6">
                {/* Vision Box */}
                <div className="p-4 rounded-xl bg-indigo-50/40 dark:bg-indigo-950/20 border border-indigo-100 dark:border-indigo-900/60 space-y-4">
                  <div className="flex items-center gap-2 pb-2 border-b border-indigo-100 dark:border-indigo-900/60">
                    <Badge className="bg-indigo-700 text-white text-[10px]">Doctor Vision &amp; Dream</Badge>
                    <span className="text-xs text-indigo-950 dark:text-indigo-300 font-medium">
                      Rendered as prominent highlight blockquote on the leadership message page.
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <Label className="text-xs font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                        <span>🇬🇧</span> Vision Title (English)
                      </Label>
                      <Input
                        value={formData.visionTitleEn || ""}
                        onChange={(e) =>
                          setFormData({ ...formData, visionTitleEn: e.target.value })
                        }
                        placeholder="e.g. My Dream / Our Vision for Care"
                        className="text-xs h-9 bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-700"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-xs font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                        <span>🇮🇳</span> Vision Title (Hindi - हिन्दी)
                      </Label>
                      <Input
                        value={formData.visionTitleHi || ""}
                        onChange={(e) =>
                          setFormData({ ...formData, visionTitleHi: e.target.value })
                        }
                        placeholder="उदा. मेरा सपना / स्वास्थ्य सेवा के लिए हमारा दृष्टिकोण"
                        className="text-xs h-9 bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-700"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <Label className="text-xs font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                        <span>🇬🇧</span> Vision Statement / Big Quote (English)
                      </Label>
                      <Textarea
                        rows={3}
                        value={formData.visionTextEn || ""}
                        onChange={(e) =>
                          setFormData({ ...formData, visionTextEn: e.target.value })
                        }
                        placeholder="Core mission and inspiring quote for patients..."
                        className="text-xs bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-700"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-xs font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                        <span>🇮🇳</span> Vision Statement / Big Quote (Hindi - हिन्दी)
                      </Label>
                      <Textarea
                        rows={3}
                        value={formData.visionTextHi || ""}
                        onChange={(e) =>
                          setFormData({ ...formData, visionTextHi: e.target.value })
                        }
                        placeholder="मरीजों एवं समाज के लिए प्रेरणादायी दृष्टिकोण..."
                        className="text-xs bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-700"
                      />
                    </div>
                  </div>
                </div>

                {/* Supporting Leadership Message Box */}
                <div className="p-4 rounded-xl bg-slate-50/70 dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 space-y-4">
                  <div className="flex items-center gap-2 pb-2 border-b border-border">
                    <Badge variant="outline" className="text-[10px]">Secondary / Supporting Message</Badge>
                    <span className="text-xs text-muted-foreground">
                      Additional secondary message shown on leader profile and public pages.
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <Label className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                        Supporting Message (English)
                      </Label>
                      <Textarea
                        rows={2}
                        value={formData.supportingMessageEn || ""}
                        onChange={(e) =>
                          setFormData({ ...formData, supportingMessageEn: e.target.value })
                        }
                        placeholder="Secondary message or philosophy in English..."
                        className="text-xs bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-700"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                        Supporting Message (Hindi - हिन्दी)
                      </Label>
                      <Textarea
                        rows={2}
                        value={formData.supportingMessageHi || ""}
                        onChange={(e) =>
                          setFormData({ ...formData, supportingMessageHi: e.target.value })
                        }
                        placeholder="हिन्दी में द्वितीयक संदेश या विचार..."
                        className="text-xs bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-700"
                      />
                    </div>
                  </div>
                </div>

                {/* Commitments List */}
                <div className="space-y-3 p-4 rounded-xl border border-slate-200 dark:border-slate-700/60 bg-slate-50/50 dark:bg-slate-800/20">
                  <div className="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-slate-700">
                    <div>
                      <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-indigo-600" /> Key Commitments &amp; Mission Points ({formData.commitmentEn.length})
                      </h4>
                      <p className="text-[11px] text-slate-500">
                        Rendered as checked pledge points on the message page.
                      </p>
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={handleAddCommitment}
                      className="text-xs h-7 border-indigo-200 dark:border-indigo-800 text-indigo-600 dark:text-indigo-400 gap-1"
                    >
                      <Plus className="w-3 h-3" /> Add Commitment
                    </Button>
                  </div>

                  <div className="space-y-3 pt-1">
                    {formData.commitmentEn.map((_, cIdx) => (
                      <div
                        key={cIdx}
                        className="p-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 space-y-2 shadow-2xs"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-bold text-slate-600 dark:text-slate-300">
                            Commitment #{cIdx + 1}
                          </span>
                          {formData.commitmentEn.length > 1 && (
                            <button
                              type="button"
                              onClick={() => handleRemoveCommitment(cIdx)}
                              className="text-rose-500 hover:text-rose-700 text-xs flex items-center gap-1"
                            >
                              <Trash2 className="w-3 h-3" /> Remove
                            </button>
                          )}
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          <div className="space-y-1">
                            <Label className="text-[11px] text-slate-600 dark:text-slate-400">
                              English Point
                            </Label>
                            <Textarea
                              rows={2}
                              value={formData.commitmentEn[cIdx] || ""}
                              onChange={(e) => {
                                const updated = [...formData.commitmentEn];
                                updated[cIdx] = e.target.value;
                                setFormData({ ...formData, commitmentEn: updated });
                              }}
                              placeholder={`Commitment point ${cIdx + 1}...`}
                              className="text-xs bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-700"
                            />
                          </div>
                          <div className="space-y-1">
                            <Label className="text-[11px] text-slate-600 dark:text-slate-400">
                              Hindi Point (हिन्दी)
                            </Label>
                            <Textarea
                              rows={2}
                              value={formData.commitmentHi[cIdx] || ""}
                              onChange={(e) => {
                                const updated = [...formData.commitmentHi];
                                updated[cIdx] = e.target.value;
                                setFormData({ ...formData, commitmentHi: updated });
                              }}
                              placeholder={`संकल्प बिंदु ${cIdx + 1}...`}
                              className="text-xs bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-700"
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 4: ImageKit Photos */}
            {activeTab === "media" && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {/* Card Portrait */}
                  <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3">
                    <div className="space-y-1">
                      <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                        <Camera className="w-3.5 h-3.5 text-indigo-600" /> Homepage Card Portrait (4:3)
                      </h4>
                      <p className="text-[11px] text-slate-500">
                        Portrait shown on the Homepage &quot;Our Leaders&quot; card grid.
                      </p>
                    </div>

                    <ImageKitUploader
                      label="Card Image"
                      value={formData.image}
                      onChange={(val) => {
                        const url = typeof val === "string" ? val : val?.url || "";
                        setFormData({ ...formData, image: url });
                      }}
                      folder="/hospital-cms/leadership"
                      accept="image/*"
                      helperText="Ideal resolution: 600x800px or 3:4 portrait."
                      compact={true}
                    />
                  </div>

                  {/* Full Portrait */}
                  <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3">
                    <div className="space-y-1">
                      <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                        <Camera className="w-3.5 h-3.5 text-indigo-600" /> Full High-Res Portrait (4:5)
                      </h4>
                      <p className="text-[11px] text-slate-500">
                        High-definition portrait displayed on the executive message page.
                      </p>
                    </div>

                    <ImageKitUploader
                      label="Full Portrait"
                      value={formData.fullImage || formData.image}
                      onChange={(val) => {
                        const url = typeof val === "string" ? val : val?.url || "";
                        setFormData({ ...formData, fullImage: url });
                      }}
                      folder="/hospital-cms/leadership"
                      accept="image/*"
                      helperText="High-res portrait for /leadership/[slug] message hero banner."
                      compact={true}
                    />
                  </div>
                </div>

                {/* Previews Row */}
                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/30 border border-slate-200 dark:border-slate-700/60 space-y-2">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Image Previews
                  </span>
                  <div className="flex items-center gap-4">
                    {formData.image && (
                      <div className="relative w-24 h-32 rounded-lg overflow-hidden border border-slate-200 dark:border-slate-700">
                        <Image
                          src={formData.image}
                          alt="Card preview"
                          fill
                          className="object-cover"
                        />
                      </div>
                    )}
                    {formData.fullImage && (
                      <div className="relative w-28 h-36 rounded-lg overflow-hidden border border-indigo-200 dark:border-indigo-800">
                        <Image
                          src={formData.fullImage}
                          alt="Full portrait preview"
                          fill
                          className="object-cover"
                        />
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Sheet Footer */}
          <SheetFooter className="p-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 flex flex-row items-center justify-between gap-3 sticky bottom-0 z-20 backdrop-blur-xs">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsDrawerOpen(false)}
              className="text-xs border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300"
            >
              Cancel
            </Button>

            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => handleSave(true)}
                disabled={saving}
                className="text-xs gap-1.5 border-amber-500/40 text-amber-700 dark:text-amber-300 hover:bg-amber-500/10 font-medium"
              >
                <Save className="w-3.5 h-3.5" />
                Save as Draft
              </Button>

              <Button
                type="button"
                size="sm"
                onClick={() => handleSave(false)}
                disabled={saving}
                className="text-xs gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold shadow-xs"
              >
                {saving ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Send className="w-3.5 h-3.5" />
                    Publish Leader
                  </>
                )}
              </Button>
            </div>
          </SheetFooter>
        </SheetContent>
      </Sheet>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={Boolean(deleteConfirmTarget)}
        onOpenChange={(open) => !open && setDeleteConfirmTarget(null)}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-base font-bold text-slate-900 dark:text-slate-100">
              Confirm Leader Deletion
            </DialogTitle>
            <DialogDescription className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Are you sure you want to remove &quot;{deleteConfirmTarget?.nameEn}&quot; from the leadership roster? This will also remove their entry from the homepage cards and public leadership profile page.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="flex items-center justify-end gap-2 mt-4">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setDeleteConfirmTarget(null)}
              className="text-xs"
            >
              Cancel
            </Button>
            <Button
              size="sm"
              onClick={handleDelete}
              className="text-xs bg-rose-600 hover:bg-rose-700 text-white"
            >
              Delete Leader
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
