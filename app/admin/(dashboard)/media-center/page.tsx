"use client";

import { useState, useEffect, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import {
  Tv,
  Newspaper,
  Image as ImageIcon,
  Plus,
  Search,
  ExternalLink,
  Edit2,
  Trash2,
  Star,
  Clock,
  Calendar,
  Layers,
  Sparkles,
  Loader2,
  AlertCircle,
  RotateCcw,
  Save,
  CheckCircle2,
  Tag,
  Building,
  Video,
  FileText,
  User,
  MapPin,
} from "lucide-react";
import ImageKitUploader from "@/components/admin/ImageKitUploader";

const DRAFT_STORAGE_KEY = "admin_media_center_draft_v1";

const GALLERY_CATEGORIES = [
  "Facilities & Infrastructure",
  "Advanced Medical Tech",
  "Events & Camps",
  "Doctors & Surgeries",
  "Community Outreach",
  "Patient Care",
];

const PRESS_TYPES = [
  { value: "innovation", label: "Innovation & Technology" },
  { value: "partnership", label: "Partnership & Collaboration" },
  { value: "award", label: "Awards & Accreditations" },
  { value: "research", label: "Clinical Research & Breakthrough" },
  { value: "community", label: "Community & Rural Outreach" },
];

export default function MediaCenterAdminPage() {
  const [activeTab, setActiveTab] = useState<"news" | "press" | "gallery">("news");
  const [items, setItems] = useState<any[]>([]);
  const [stats, setStats] = useState({
    totalNews: 0,
    totalPress: 0,
    totalGallery: 0,
    totalFeatured: 0,
  });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");

  // Drawer / Form state
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<any>(null);
  const [langTab, setLangTab] = useState<"en" | "hi">("en");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form fields
  const [formData, setFormData] = useState<any>({
    section: "news",
    itemId: "",
    titleEn: "",
    titleHi: "",
    date: new Date().toISOString().split("T")[0],
    order: 1,
    featured: false,
    isActive: true,
    // News
    channelEn: "",
    channelHi: "",
    thumbnail: "",
    videoUrl: "",
    duration: "",
    summaryEn: "",
    summaryHi: "",
    tagEn: "",
    tagHi: "",
    // Press
    pressType: "innovation",
    contentEn: "",
    contentHi: "",
    image: "",
    authorEn: "Synergy Media & Communications Desk",
    authorHi: "सिनर्जी मीडिया एवं संचार डेस्क",
    locationEn: "Gorakhpur, Uttar Pradesh",
    locationHi: "गोरखपुर, उत्तर प्रदेश",
    pdfUrl: "",
    keyHighlightsEn: "",
    keyHighlightsHi: "",
    // Gallery
    category: "Facilities & Infrastructure",
    mediaType: "image",
    src: "",
    descriptionEn: "",
    descriptionHi: "",
  });

  // Draft banner
  const [hasDraft, setHasDraft] = useState(false);

  // Delete modal
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<any>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchItems = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/admin/media-center?section=all");
      const data = await res.json();
      if (data.success) {
        setItems(data.items || []);
        if (data.stats) setStats(data.stats);
      } else {
        toast.error(data.error || "Failed to load media items");
      }
    } catch {
      toast.error("Network error while loading media center data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchItems();
  }, []);

  // Check draft on mount
  useEffect(() => {
    try {
      const savedDraft = localStorage.getItem(DRAFT_STORAGE_KEY);
      if (savedDraft) {
        setHasDraft(true);
      }
    } catch {
      // Ignored
    }
  }, []);

  // Filter items by active tab and search
  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      if (item.section !== activeTab) return false;

      if (categoryFilter !== "all") {
        if (activeTab === "gallery" && item.category !== categoryFilter) return false;
        if (activeTab === "press" && item.pressType !== categoryFilter) return false;
      }

      if (search.trim()) {
        const q = search.toLowerCase();
        const matchTitle =
          item.titleEn?.toLowerCase().includes(q) || item.titleHi?.toLowerCase().includes(q);
        const matchChannel =
          item.channelEn?.toLowerCase().includes(q) || item.channelHi?.toLowerCase().includes(q);
        const matchTag =
          item.tagEn?.toLowerCase().includes(q) || item.tagHi?.toLowerCase().includes(q);
        const matchSummary =
          item.summaryEn?.toLowerCase().includes(q) || item.summaryHi?.toLowerCase().includes(q);
        const matchId = item.itemId?.toLowerCase().includes(q);
        return matchTitle || matchChannel || matchTag || matchSummary || matchId;
      }

      return true;
    });
  }, [items, activeTab, search, categoryFilter]);

  const handleOpenNew = (sectionType = activeTab) => {
    setEditingItem(null);
    setFormData({
      section: sectionType,
      itemId: "",
      titleEn: "",
      titleHi: "",
      date: new Date().toISOString().split("T")[0],
      order: items.filter((x) => x.section === sectionType).length + 1,
      featured: false,
      isActive: true,
      channelEn: "",
      channelHi: "",
      thumbnail: "",
      videoUrl: "",
      duration: "",
      summaryEn: "",
      summaryHi: "",
      tagEn: sectionType === "news" ? "Clinical Excellence" : "",
      tagHi: sectionType === "news" ? "चिकित्सा उत्कृष्टता" : "",
      pressType: "innovation",
      contentEn: "",
      contentHi: "",
      image: "",
      authorEn: "Synergy Media & Communications Desk",
      authorHi: "सिनर्जी मीडिया एवं संचार डेस्क",
      locationEn: "Gorakhpur, Uttar Pradesh",
      locationHi: "गोरखपुर, उत्तर प्रदेश",
      pdfUrl: "",
      keyHighlightsEn: "",
      keyHighlightsHi: "",
      category: "Facilities & Infrastructure",
      mediaType: "image",
      src: "",
      descriptionEn: "",
      descriptionHi: "",
    });
    setLangTab("en");
    setIsDrawerOpen(true);
  };

  const handleOpenEdit = (item: any) => {
    setEditingItem(item);
    setFormData({
      ...item,
      keyHighlightsEn: Array.isArray(item.keyHighlightsEn)
        ? item.keyHighlightsEn.join("\n")
        : item.keyHighlightsEn || "",
      keyHighlightsHi: Array.isArray(item.keyHighlightsHi)
        ? item.keyHighlightsHi.join("\n")
        : item.keyHighlightsHi || "",
    });
    setLangTab("en");
    setIsDrawerOpen(true);
  };

  // Auto-save form draft
  const handleSaveAsDraft = () => {
    try {
      localStorage.setItem(
        DRAFT_STORAGE_KEY,
        JSON.stringify({
          data: formData,
          editingId: editingItem?._id || null,
          timestamp: new Date().toISOString(),
        })
      );
      setHasDraft(true);
      toast.success("Draft saved to browser local storage");
    } catch {
      toast.error("Failed to save draft");
    }
  };

  const handleRestoreDraft = () => {
    try {
      const saved = localStorage.getItem(DRAFT_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        setFormData(parsed.data);
        if (parsed.editingId) {
          const orig = items.find((x) => x._id === parsed.editingId);
          setEditingItem(orig || null);
        }
        setIsDrawerOpen(true);
        toast.info("Draft restored into editor drawer");
      }
    } catch {
      toast.error("Could not parse saved draft");
    }
  };

  const handleDiscardDraft = () => {
    localStorage.removeItem(DRAFT_STORAGE_KEY);
    setHasDraft(false);
    toast.info("Draft discarded");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.titleEn.trim() || !formData.titleHi.trim()) {
      toast.error("Title in both English and Hindi is required.");
      return;
    }

    if (formData.section === "news" && !formData.thumbnail) {
      toast.error("Video thumbnail image is required.");
      return;
    }

    if (formData.section === "press" && !formData.image) {
      toast.error("Press release banner image is required.");
      return;
    }

    if (formData.section === "gallery" && !formData.src) {
      toast.error("Media source image/video is required.");
      return;
    }

    try {
      setIsSubmitting(true);

      const payload = {
        ...formData,
        _id: editingItem?._id,
        keyHighlightsEn: formData.keyHighlightsEn
          ? formData.keyHighlightsEn.split("\n").map((s: string) => s.trim()).filter(Boolean)
          : [],
        keyHighlightsHi: formData.keyHighlightsHi
          ? formData.keyHighlightsHi.split("\n").map((s: string) => s.trim()).filter(Boolean)
          : [],
      };

      const res = await fetch("/api/admin/media-center", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Save failed");

      toast.success(
        editingItem ? "Media Center item updated & synchronized" : "New item published & synchronized!"
      );

      // Clear draft on successful save
      localStorage.removeItem(DRAFT_STORAGE_KEY);
      setHasDraft(false);

      setIsDrawerOpen(false);
      fetchItems();
    } catch (err: any) {
      toast.error(err.message || "Something went wrong while saving");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggleFeatured = async (item: any) => {
    try {
      const nextFeatured = !item.featured;
      const res = await fetch("/api/admin/media-center", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: item._id, featured: nextFeatured }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      toast.success(
        nextFeatured ? `"${item.titleEn}" marked as Featured` : `Removed from Featured`
      );
      fetchItems();
    } catch (err: any) {
      toast.error(err.message || "Could not toggle featured");
    }
  };

  const handleToggleActive = async (item: any) => {
    try {
      const nextActive = !item.isActive;
      const res = await fetch("/api/admin/media-center", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: item._id, isActive: nextActive }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      toast.success(nextActive ? "Item published to site" : "Item moved to draft");
      fetchItems();
    } catch (err: any) {
      toast.error(err.message || "Could not update status");
    }
  };

  const handleDeleteConfirm = async () => {
    if (!itemToDelete) return;
    try {
      setIsDeleting(true);
      const res = await fetch(`/api/admin/media-center?id=${itemToDelete._id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      toast.success("Item permanently removed & JSON synced");
      setDeleteModalOpen(false);
      setItemToDelete(null);
      fetchItems();
    } catch (err: any) {
      toast.error(err.message || "Failed to delete item");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-border/50 pb-5">
        <div>
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-primary/10 text-primary border border-primary/20">
              <Tv className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight">Media Center Management</h1>
              <p className="text-sm text-muted-foreground">
                Manage Broadcasts & News Coverage, Official Press Releases, and Photo/Video Gallery
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <Button variant="outline" size="sm" asChild>
            <a href="/media-center" target="_blank" rel="noreferrer" className="flex items-center gap-1.5">
              <ExternalLink className="w-4 h-4" />
              <span>View Live Media Center</span>
            </a>
          </Button>

          <Button
            size="sm"
            onClick={() => handleOpenNew(activeTab)}
            className="flex items-center gap-1.5 bg-primary text-primary-foreground shadow-sm"
          >
            <Plus className="w-4 h-4" />
            <span>
              {activeTab === "news"
                ? "Add News Broadcast"
                : activeTab === "press"
                ? "Add Press Release"
                : "Add Gallery Media"}
            </span>
          </Button>
        </div>
      </div>

      {/* Draft Recovery Banner */}
      {hasDraft && (
        <div className="bg-amber-500/10 border border-amber-500/30 text-amber-900 dark:text-amber-200 px-4 py-3 rounded-lg flex items-center justify-between text-sm shadow-sm">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0" />
            <span>
              You have an unsaved draft from a previous session. Would you like to restore it?
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={handleRestoreDraft}
              className="h-8 border-amber-500/40 hover:bg-amber-500/20"
            >
              <RotateCcw className="w-3.5 h-3.5 mr-1" />
              Restore Draft
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={handleDiscardDraft}
              className="h-8 text-muted-foreground hover:text-foreground"
            >
              Discard
            </Button>
          </div>
        </div>
      )}

      {/* Metrics Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="bg-card/50 backdrop-blur-sm border-border/60">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-muted-foreground">News Broadcasts</p>
              <h3 className="text-2xl font-bold mt-1">{stats.totalNews}</h3>
            </div>
            <div className="p-2.5 rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400">
              <Tv className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card/50 backdrop-blur-sm border-border/60">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-muted-foreground">Press Releases</p>
              <h3 className="text-2xl font-bold mt-1">{stats.totalPress}</h3>
            </div>
            <div className="p-2.5 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
              <Newspaper className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card/50 backdrop-blur-sm border-border/60">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-muted-foreground">Gallery Items</p>
              <h3 className="text-2xl font-bold mt-1">{stats.totalGallery}</h3>
            </div>
            <div className="p-2.5 rounded-lg bg-purple-500/10 text-purple-600 dark:text-purple-400">
              <ImageIcon className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card/50 backdrop-blur-sm border-border/60">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-muted-foreground">Featured Highlights</p>
              <h3 className="text-2xl font-bold mt-1">{stats.totalFeatured}</h3>
            </div>
            <div className="p-2.5 rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400">
              <Star className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Tabs & Search Toolbar */}
      <Tabs
        value={activeTab}
        onValueChange={(val) => {
          setActiveTab(val as any);
          setCategoryFilter("all");
        }}
        className="w-full"
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <TabsList className="bg-muted/60 p-1">
            <TabsTrigger value="news" className="flex items-center gap-2">
              <Tv className="w-4 h-4" />
              <span>Synergy in the News ({stats.totalNews})</span>
            </TabsTrigger>
            <TabsTrigger value="press" className="flex items-center gap-2">
              <Newspaper className="w-4 h-4" />
              <span>Press Releases ({stats.totalPress})</span>
            </TabsTrigger>
            <TabsTrigger value="gallery" className="flex items-center gap-2">
              <ImageIcon className="w-4 h-4" />
              <span>Media Gallery ({stats.totalGallery})</span>
            </TabsTrigger>
          </TabsList>

          <div className="flex flex-wrap items-center gap-3">
            {/* Category / Type filter */}
            {activeTab === "gallery" && (
              <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                <SelectTrigger className="w-[190px] h-9 text-xs">
                  <SelectValue placeholder="All Categories" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  {GALLERY_CATEGORIES.map((cat) => (
                    <SelectItem key={cat} value={cat}>
                      {cat}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}

            {activeTab === "press" && (
              <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                <SelectTrigger className="w-[180px] h-9 text-xs">
                  <SelectValue placeholder="All Types" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Release Types</SelectItem>
                  {PRESS_TYPES.map((t) => (
                    <SelectItem key={t.value} value={t.value}>
                      {t.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}

            {/* Search */}
            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 absolute left-2.5 top-2.5 text-muted-foreground" />
              <Input
                type="text"
                placeholder="Search headlines, channel, tags..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-8 h-9 text-sm"
              />
            </div>
          </div>
        </div>

        {/* ============================================================== */}
        {/* TAB 1: SYNERGY IN THE NEWS */}
        {/* ============================================================== */}
        <TabsContent value="news" className="mt-4">
          {loading ? (
            <div className="flex items-center justify-center p-16 text-muted-foreground">
              <Loader2 className="w-6 h-6 animate-spin mr-2" />
              Loading news broadcasts...
            </div>
          ) : filteredItems.length === 0 ? (
            <Card className="p-12 text-center text-muted-foreground">
              <Tv className="w-12 h-12 mx-auto mb-3 opacity-30" />
              <p className="text-base font-semibold">No news broadcasts found</p>
              <p className="text-sm mt-1">Try adjusting your search or add a new broadcast highlight.</p>
              <Button onClick={() => handleOpenNew("news")} className="mt-4" size="sm">
                <Plus className="w-4 h-4 mr-1.5" /> Add First News Story
              </Button>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredItems.map((item) => (
                <Card
                  key={item._id}
                  className={`overflow-hidden border transition-all hover:shadow-md flex flex-col justify-between ${
                    item.featured ? "border-amber-500/50 bg-amber-500/[0.02]" : "border-border/60"
                  }`}
                >
                  <div className="relative aspect-video bg-muted/40 overflow-hidden group">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.thumbnail || "/department/radiation-oncology-banner.png"}
                      alt={item.titleEn}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/30" />

                    <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
                      <Badge variant="secondary" className="bg-black/60 text-white backdrop-blur-md text-[11px]">
                        {item.tagEn || "News"}
                      </Badge>
                      {item.featured && (
                        <Badge className="bg-amber-500 text-white font-medium text-[11px] gap-1 shadow-sm">
                          <Star className="w-3 h-3 fill-current" /> Featured
                        </Badge>
                      )}
                    </div>

                    {item.duration && (
                      <div className="absolute bottom-2.5 right-2.5 bg-black/80 text-white text-xs px-2 py-0.5 rounded font-mono flex items-center gap-1">
                        <Clock className="w-3 h-3" /> {item.duration}
                      </div>
                    )}

                    <div className="absolute bottom-2.5 left-2.5 text-white/90 text-xs font-medium flex items-center gap-1.5">
                      <Tv className="w-3.5 h-3.5 text-primary" />
                      <span>{item.channelEn || "National Media"}</span>
                    </div>
                  </div>

                  <CardContent className="p-4 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between text-xs text-muted-foreground mb-1.5">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3 h-3" /> {item.date}
                        </span>
                        <span className="font-mono text-[11px] text-muted-foreground/70">
                          #{item.order}
                        </span>
                      </div>
                      <h4 className="font-semibold text-sm line-clamp-2 leading-snug">{item.titleEn}</h4>
                      <p className="text-xs text-muted-foreground line-clamp-1 mt-0.5 font-hindi text-muted-foreground/80">
                        {item.titleHi}
                      </p>
                      {item.summaryEn && (
                        <p className="text-xs text-muted-foreground/80 line-clamp-2 mt-2 leading-relaxed">
                          {item.summaryEn}
                        </p>
                      )}
                    </div>

                    <div className="pt-4 mt-3 border-t border-border/40 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleToggleFeatured(item)}
                          className={`h-7 px-2 text-xs ${
                            item.featured ? "text-amber-500 hover:text-amber-600" : "text-muted-foreground"
                          }`}
                          title="Toggle featured status"
                        >
                          <Star className={`w-3.5 h-3.5 ${item.featured ? "fill-current" : ""}`} />
                        </Button>
                        <div className="flex items-center gap-1.5">
                          <Switch
                            checked={item.isActive}
                            onCheckedChange={() => handleToggleActive(item)}
                            aria-label={`Toggle publication status for ${item.titleEn}`}
                          />
                          <button
                            type="button"
                            onClick={() => handleToggleActive(item)}
                            className="cursor-pointer"
                          >
                            {item.isActive ? (
                              <Badge className="bg-emerald-600 text-white dark:bg-emerald-500 dark:text-black font-semibold text-[10px] px-2 py-0.5">
                                Published
                              </Badge>
                            ) : (
                              <Badge variant="outline" className="bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/40 font-semibold text-[10px] px-2 py-0.5">
                                Draft
                              </Badge>
                            )}
                          </button>
                        </div>
                      </div>

                      <div className="flex items-center gap-1">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleOpenEdit(item)}
                          className="h-8 w-8 p-0"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => {
                            setItemToDelete(item);
                            setDeleteModalOpen(true);
                          }}
                          className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        {/* ============================================================== */}
        {/* TAB 2: PRESS RELEASES */}
        {/* ============================================================== */}
        <TabsContent value="press" className="mt-4">
          {loading ? (
            <div className="flex items-center justify-center p-16 text-muted-foreground">
              <Loader2 className="w-6 h-6 animate-spin mr-2" />
              Loading press releases...
            </div>
          ) : filteredItems.length === 0 ? (
            <Card className="p-12 text-center text-muted-foreground">
              <Newspaper className="w-12 h-12 mx-auto mb-3 opacity-30" />
              <p className="text-base font-semibold">No press releases found</p>
              <Button onClick={() => handleOpenNew("press")} className="mt-4" size="sm">
                <Plus className="w-4 h-4 mr-1.5" /> Create Press Release
              </Button>
            </Card>
          ) : (
            <div className="space-y-4">
              {filteredItems.map((item) => (
                <Card
                  key={item._id}
                  className={`overflow-hidden border transition-all ${
                    item.featured ? "border-amber-500/50 bg-amber-500/[0.02]" : "border-border/60"
                  }`}
                >
                  <CardContent className="p-4 md:p-5 flex flex-col md:flex-row gap-5 items-start">
                    <div className="w-full md:w-56 aspect-[16/10] bg-muted/40 rounded-lg overflow-hidden shrink-0 relative">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={item.image || "/department/radiation-oncology-banner.png"}
                        alt={item.titleEn}
                        className="w-full h-full object-cover"
                      />
                      {item.featured && (
                        <Badge className="absolute top-2 left-2 bg-amber-500 text-white font-medium text-[11px] gap-1 shadow-sm">
                          <Star className="w-3 h-3 fill-current" /> Top Feature
                        </Badge>
                      )}
                    </div>

                    <div className="flex-1 space-y-2">
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <Badge variant="outline" className="capitalize text-primary border-primary/30">
                          {item.pressType}
                        </Badge>
                        <span className="text-muted-foreground flex items-center gap-1">
                          <Calendar className="w-3 h-3" /> {item.date}
                        </span>
                        <span className="text-muted-foreground flex items-center gap-1">
                          <MapPin className="w-3 h-3" /> {item.locationEn}
                        </span>
                        <span className="text-muted-foreground flex items-center gap-1">
                          <User className="w-3 h-3" /> {item.authorEn}
                        </span>
                      </div>

                      <h3 className="font-semibold text-base leading-snug">{item.titleEn}</h3>
                      <p className="text-xs font-hindi text-muted-foreground/80">{item.titleHi}</p>

                      <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
                        {item.summaryEn}
                      </p>

                      {item.keyHighlightsEn?.length > 0 && (
                        <div className="pt-2 flex flex-wrap gap-1.5">
                          {item.keyHighlightsEn.slice(0, 3).map((hl: string, idx: number) => (
                            <span
                              key={idx}
                              className="text-[11px] bg-muted px-2 py-0.5 rounded text-muted-foreground flex items-center gap-1"
                            >
                              <CheckCircle2 className="w-3 h-3 text-emerald-500" />
                              {hl}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="flex md:flex-col items-center gap-2 w-full md:w-auto justify-end pt-3 md:pt-0 border-t md:border-t-0 border-border/40">
                      <div className="flex items-center gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleToggleFeatured(item)}
                          className={`h-8 text-xs ${
                            item.featured
                              ? "bg-amber-500/10 text-amber-600 border-amber-500/40"
                              : "text-muted-foreground"
                          }`}
                        >
                          <Star className={`w-3.5 h-3.5 mr-1 ${item.featured ? "fill-current" : ""}`} />
                          {item.featured ? "Featured" : "Set Featured"}
                        </Button>
                        <button
                          type="button"
                          onClick={() => handleToggleActive(item)}
                          className="cursor-pointer"
                        >
                          {item.isActive ? (
                            <Badge className="bg-emerald-600 text-white dark:bg-emerald-500 dark:text-black font-semibold text-[10px] px-2 py-0.5">
                              Published
                            </Badge>
                          ) : (
                            <Badge variant="outline" className="bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/40 font-semibold text-[10px] px-2 py-0.5">
                              Draft
                            </Badge>
                          )}
                        </button>
                      </div>

                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => handleOpenEdit(item)}
                        className="h-8 text-xs flex items-center gap-1"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                        Edit
                      </Button>

                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => {
                          setItemToDelete(item);
                          setDeleteModalOpen(true);
                        }}
                        className="h-8 text-xs text-destructive hover:text-destructive"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        {/* ============================================================== */}
        {/* TAB 3: MEDIA & EVENTS GALLERY */}
        {/* ============================================================== */}
        <TabsContent value="gallery" className="mt-4">
          {loading ? (
            <div className="flex items-center justify-center p-16 text-muted-foreground">
              <Loader2 className="w-6 h-6 animate-spin mr-2" />
              Loading media gallery...
            </div>
          ) : filteredItems.length === 0 ? (
            <Card className="p-12 text-center text-muted-foreground">
              <ImageIcon className="w-12 h-12 mx-auto mb-3 opacity-30" />
              <p className="text-base font-semibold">No gallery media found</p>
              <Button onClick={() => handleOpenNew("gallery")} className="mt-4" size="sm">
                <Plus className="w-4 h-4 mr-1.5" /> Upload Media to Gallery
              </Button>
            </Card>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {filteredItems.map((item) => (
                <Card
                  key={item._id}
                  className="overflow-hidden border border-border/60 hover:shadow-md transition-all group flex flex-col justify-between"
                >
                  <div className="relative aspect-square bg-muted/40 overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.src || "/department/radiation-oncology-banner.png"}
                      alt={item.titleEn}
                      className="w-full h-full object-cover transition-transform group-hover:scale-105"
                    />
                    <div className="absolute top-1.5 left-1.5 flex items-center gap-1">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleToggleActive(item);
                        }}
                        className="cursor-pointer"
                        title="Click to toggle publication"
                      >
                        {item.isActive ? (
                          <Badge className="bg-emerald-600 text-white dark:bg-emerald-500 dark:text-black font-semibold text-[9px] px-1.5 py-0 shadow-xs">
                            Published
                          </Badge>
                        ) : (
                          <Badge variant="outline" className="bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/40 font-semibold text-[9px] px-1.5 py-0 shadow-xs">
                            Draft
                          </Badge>
                        )}
                      </button>
                    </div>

                    <div className="absolute top-1.5 right-1.5 flex items-center gap-1">
                      <Badge variant="secondary" className="bg-black/70 text-white text-[10px] px-1.5 py-0">
                        {item.mediaType === "video" ? <Video className="w-3 h-3" /> : <ImageIcon className="w-3 h-3" />}
                      </Badge>
                    </div>
                  </div>

                  <div className="p-2.5 flex-1 flex flex-col justify-between">
                    <div>
                      <p className="text-[10px] text-primary font-medium truncate">{item.category}</p>
                      <h5 className="font-semibold text-xs line-clamp-2 leading-tight mt-0.5" title={item.titleEn}>
                        {item.titleEn}
                      </h5>
                    </div>

                    <div className="pt-2 mt-2 border-t border-border/40 flex items-center justify-between text-muted-foreground">
                      <span className="text-[10px]">{item.date}</span>
                      <div className="flex items-center gap-1">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleOpenEdit(item)}
                          className="h-6 w-6 p-0"
                        >
                          <Edit2 className="w-3 h-3" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => {
                            setItemToDelete(item);
                            setDeleteModalOpen(true);
                          }}
                          className="h-6 w-6 p-0 text-destructive hover:text-destructive"
                        >
                          <Trash2 className="w-3 h-3" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* ========================================================================= */}
      {/* 60% VIEWPORT WIDTH SHEET DRAWER - CREATE / EDIT FORM */}
      {/* ========================================================================= */}
      <Sheet open={isDrawerOpen} onOpenChange={setIsDrawerOpen}>
        <SheetContent className="w-full sm:w-[60vw] sm:max-w-[60vw] max-w-[60vw] overflow-y-auto p-0 flex flex-col">
          <form onSubmit={handleSubmit} className="flex flex-col h-full">
            {/* Drawer Header */}
            <SheetHeader className="p-6 border-b border-border/50 sticky top-0 bg-background/95 backdrop-blur z-10">
              <div className="flex items-center justify-between">
                <div>
                  <SheetTitle className="text-xl font-bold flex items-center gap-2">
                    {formData.section === "news" ? (
                      <Tv className="w-5 h-5 text-primary" />
                    ) : formData.section === "press" ? (
                      <Newspaper className="w-5 h-5 text-primary" />
                    ) : (
                      <ImageIcon className="w-5 h-5 text-primary" />
                    )}
                    <span>
                      {editingItem
                        ? `Edit ${
                            formData.section === "news"
                              ? "News Broadcast"
                              : formData.section === "press"
                              ? "Press Release"
                              : "Gallery Media"
                          }`
                        : `Add New ${
                            formData.section === "news"
                              ? "News Broadcast"
                              : formData.section === "press"
                              ? "Press Release"
                              : "Gallery Media"
                          }`}
                    </span>
                  </SheetTitle>
                  <SheetDescription className="text-xs text-muted-foreground mt-1">
                    Updates will save to MongoDB and synchronize automatically into{" "}
                    <code className="text-[11px] bg-muted px-1 py-0.5 rounded font-mono">
                      data/norm/cms-json/media-center.json
                    </code>
                  </SheetDescription>
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleSaveAsDraft}
                    className="text-xs h-8"
                  >
                    <Save className="w-3.5 h-3.5 mr-1" />
                    Save as Draft
                  </Button>
                </div>
              </div>

              {/* Language Switcher Tabs */}
              <div className="pt-4 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Content Language:
                  </span>
                  <div className="inline-flex rounded-lg bg-muted p-0.5">
                    <button
                      type="button"
                      onClick={() => setLangTab("en")}
                      className={`px-3 py-1 text-xs font-medium rounded-md transition-all ${
                        langTab === "en"
                          ? "bg-background text-foreground shadow-sm"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      English Version
                    </button>
                    <button
                      type="button"
                      onClick={() => setLangTab("hi")}
                      className={`px-3 py-1 text-xs font-medium rounded-md transition-all ${
                        langTab === "hi"
                          ? "bg-background text-foreground shadow-sm"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      हिन्दी Version
                    </button>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1.5 text-xs">
                    <Label htmlFor="item-featured" className="text-xs cursor-pointer">
                      Featured
                    </Label>
                    <Switch
                      id="item-featured"
                      checked={formData.featured}
                      onCheckedChange={(checked) => setFormData({ ...formData, featured: checked })}
                    />
                  </div>
                  <div className="flex items-center gap-1.5 text-xs">
                    <Label htmlFor="item-active" className="text-xs cursor-pointer">
                      Active
                    </Label>
                    <Switch
                      id="item-active"
                      checked={formData.isActive}
                      onCheckedChange={(checked) => setFormData({ ...formData, isActive: checked })}
                    />
                  </div>
                </div>
              </div>
            </SheetHeader>

            {/* Drawer Body Form Fields */}
            <div className="p-6 space-y-6 flex-1">
              {/* Common Meta Fields: Section & ID & Date & Order */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 p-4 rounded-xl bg-muted/30 border border-border/40">
                <div>
                  <Label className="text-xs font-medium">Media Section</Label>
                  <Select
                    value={formData.section}
                    onValueChange={(val) => setFormData({ ...formData, section: val })}
                    disabled={!!editingItem}
                  >
                    <SelectTrigger className="h-9 mt-1 text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="news">Synergy in the News</SelectItem>
                      <SelectItem value="press">Press Releases</SelectItem>
                      <SelectItem value="gallery">Media Gallery</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label className="text-xs font-medium">Item Slug / ID</Label>
                  <Input
                    type="text"
                    placeholder="e.g. news-video-7"
                    value={formData.itemId}
                    onChange={(e) => setFormData({ ...formData, itemId: e.target.value })}
                    className="h-9 mt-1 text-xs font-mono"
                  />
                </div>

                <div>
                  <Label className="text-xs font-medium">Publication Date</Label>
                  <Input
                    type="date"
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    className="h-9 mt-1 text-xs"
                  />
                </div>

                <div>
                  <Label className="text-xs font-medium">Display Sort Order</Label>
                  <Input
                    type="number"
                    value={formData.order}
                    onChange={(e) => setFormData({ ...formData, order: Number(e.target.value) })}
                    className="h-9 mt-1 text-xs"
                  />
                </div>
              </div>

              {/* BILINGUAL TITLES */}
              {langTab === "en" ? (
                <div className="space-y-2">
                  <Label className="text-xs font-semibold flex items-center justify-between">
                    <span>Headline / Title (English) *</span>
                    <span className="text-[10px] text-muted-foreground font-normal">Displayed on cards & modals</span>
                  </Label>
                  <Input
                    type="text"
                    placeholder="e.g. Purvaanchal’s First Advanced Linear Accelerator Inaugurated at Synergy Hospital"
                    value={formData.titleEn}
                    onChange={(e) => setFormData({ ...formData, titleEn: e.target.value })}
                    className="h-10 text-sm font-medium"
                    required
                  />
                </div>
              ) : (
                <div className="space-y-2">
                  <Label className="text-xs font-semibold flex items-center justify-between">
                    <span>शीर्षक / हैडलाइन (हिन्दी) *</span>
                    <span className="text-[10px] text-muted-foreground font-normal">कार्ड एवं मोडल में प्रदर्शित</span>
                  </Label>
                  <Input
                    type="text"
                    placeholder="उदा. सिनर्जी सुपर स्पेशलिटी अस्पताल में पूर्वांचल के पहले उन्नत लीनियर एक्सेलरेटर का उद्घाटन"
                    value={formData.titleHi}
                    onChange={(e) => setFormData({ ...formData, titleHi: e.target.value })}
                    className="h-10 text-sm font-hindi font-medium"
                    required
                  />
                </div>
              )}

              {/* ============================================================ */}
              {/* SECTION 1 SPECIFIC FIELDS: NEWS BROADCASTS */}
              {/* ============================================================ */}
              {formData.section === "news" && (
                <div className="space-y-5 border-t border-border/40 pt-5">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {langTab === "en" ? (
                      <>
                        <div>
                          <Label className="text-xs font-medium">Media Channel / Outlet (English)</Label>
                          <Input
                            placeholder="e.g. Dainik Jagran & Doordarshan UP"
                            value={formData.channelEn}
                            onChange={(e) => setFormData({ ...formData, channelEn: e.target.value })}
                            className="h-9 mt-1 text-xs"
                          />
                        </div>
                        <div>
                          <Label className="text-xs font-medium">Category Tag (English)</Label>
                          <Input
                            placeholder="e.g. Cancer Breakthrough"
                            value={formData.tagEn}
                            onChange={(e) => setFormData({ ...formData, tagEn: e.target.value })}
                            className="h-9 mt-1 text-xs"
                          />
                        </div>
                      </>
                    ) : (
                      <>
                        <div>
                          <Label className="text-xs font-medium">मीडिया चैनल / प्रकाशन (हिन्दी)</Label>
                          <Input
                            placeholder="उदा. दैनिक जागरण एवं दूरदर्शन यूपी"
                            value={formData.channelHi}
                            onChange={(e) => setFormData({ ...formData, channelHi: e.target.value })}
                            className="h-9 mt-1 text-xs font-hindi"
                          />
                        </div>
                        <div>
                          <Label className="text-xs font-medium">श्रेणी टैग (हिन्दी)</Label>
                          <Input
                            placeholder="उदा. कैंसर उपचार"
                            value={formData.tagHi}
                            onChange={(e) => setFormData({ ...formData, tagHi: e.target.value })}
                            className="h-9 mt-1 text-xs font-hindi"
                          />
                        </div>
                      </>
                    )}

                    <div>
                      <Label className="text-xs font-medium">Video Duration</Label>
                      <Input
                        placeholder="e.g. 4:15"
                        value={formData.duration}
                        onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                        className="h-9 mt-1 text-xs font-mono"
                      />
                    </div>
                  </div>

                  {/* Thumbnail & Video URL */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label className="text-xs font-medium">Video Thumbnail Image *</Label>
                      <div className="mt-1 flex items-center gap-2">
                        <Input
                          placeholder="/department/radiation-oncology-banner.png"
                          value={formData.thumbnail}
                          onChange={(e) => setFormData({ ...formData, thumbnail: e.target.value })}
                          className="h-9 text-xs font-mono"
                        />
                        <ImageKitUploader
                          value={formData.thumbnail}
                          onChange={(val: any) => {
                            const url = typeof val === "string" ? val : val?.url || "";
                            setFormData({ ...formData, thumbnail: url });
                          }}
                          compact={true}
                          folder="/hospital-cms/media-center"
                          accept="image/*"
                        />
                      </div>
                      {formData.thumbnail && (
                        <div className="mt-2 flex items-center gap-2">
                          <div className="w-32 aspect-video rounded overflow-hidden border">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={formData.thumbnail} alt="Thumbnail preview" className="w-full h-full object-cover" />
                          </div>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => setFormData({ ...formData, thumbnail: "" })}
                            className="h-7 text-xs text-destructive hover:bg-destructive/10"
                          >
                            <Trash2 className="w-3 h-3 mr-1" /> Remove
                          </Button>
                        </div>
                      )}
                    </div>

                    <div>
                      <Label className="text-xs font-medium">Video URL / ImageKit Stream *</Label>
                      <div className="mt-1 flex items-center gap-2">
                        <Input
                          placeholder="/videos/homepage-main/m1v.mp4"
                          value={formData.videoUrl}
                          onChange={(e) => setFormData({ ...formData, videoUrl: e.target.value })}
                          className="h-9 text-xs font-mono"
                        />
                        <ImageKitUploader
                          value={formData.videoUrl}
                          onChange={(val: any) => {
                            const url = typeof val === "string" ? val : val?.url || "";
                            setFormData({ ...formData, videoUrl: url });
                          }}
                          compact={true}
                          folder="/hospital-cms/media-center"
                          accept="video/*"
                        />
                      </div>
                      <p className="text-[11px] text-muted-foreground mt-1">
                        Supports uploaded MP4 videos, ImageKit video streams, or direct video URLs.
                      </p>
                    </div>
                  </div>

                  {/* News Summary */}
                  <div>
                    <Label className="text-xs font-medium">
                      {langTab === "en" ? "Brief Summary & Highlights (English)" : "संक्षिप्त सारांश (हिन्दी)"}
                    </Label>
                    <Textarea
                      rows={3}
                      placeholder={
                        langTab === "en"
                          ? "Synergy Super Speciality Hospital launches cutting-edge radiotherapy unit..."
                          : "सिनर्जी सुपर स्पेशलिटी अस्पताल ने अत्याधुनिक रेडियोथेरेपी इकाई का शुभारंभ किया..."
                      }
                      value={langTab === "en" ? formData.summaryEn : formData.summaryHi}
                      onChange={(e) =>
                        langTab === "en"
                          ? setFormData({ ...formData, summaryEn: e.target.value })
                          : setFormData({ ...formData, summaryHi: e.target.value })
                      }
                      className={`mt-1 text-xs leading-relaxed ${langTab === "hi" ? "font-hindi" : ""}`}
                    />
                  </div>
                </div>
              )}

              {/* ============================================================ */}
              {/* SECTION 2 SPECIFIC FIELDS: PRESS RELEASES */}
              {/* ============================================================ */}
              {formData.section === "press" && (
                <div className="space-y-5 border-t border-border/40 pt-5">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <Label className="text-xs font-medium">Press Release Type</Label>
                      <Select
                        value={formData.pressType}
                        onValueChange={(val) => setFormData({ ...formData, pressType: val })}
                      >
                        <SelectTrigger className="h-9 mt-1 text-xs">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {PRESS_TYPES.map((t) => (
                            <SelectItem key={t.value} value={t.value}>
                              {t.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <Label className="text-xs font-medium">
                        {langTab === "en" ? "Author / Desk (English)" : "लेखक / विभाग (हिन्दी)"}
                      </Label>
                      <Input
                        value={langTab === "en" ? formData.authorEn : formData.authorHi}
                        onChange={(e) =>
                          langTab === "en"
                            ? setFormData({ ...formData, authorEn: e.target.value })
                            : setFormData({ ...formData, authorHi: e.target.value })
                        }
                        className={`h-9 mt-1 text-xs ${langTab === "hi" ? "font-hindi" : ""}`}
                      />
                    </div>

                    <div>
                      <Label className="text-xs font-medium">
                        {langTab === "en" ? "Location (English)" : "स्थान (हिन्दी)"}
                      </Label>
                      <Input
                        value={langTab === "en" ? formData.locationEn : formData.locationHi}
                        onChange={(e) =>
                          langTab === "en"
                            ? setFormData({ ...formData, locationEn: e.target.value })
                            : setFormData({ ...formData, locationHi: e.target.value })
                        }
                        className={`h-9 mt-1 text-xs ${langTab === "hi" ? "font-hindi" : ""}`}
                      />
                    </div>
                  </div>

                  {/* Banner image & PDF link */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label className="text-xs font-medium">Press Release Banner Image *</Label>
                      <div className="mt-1 flex items-center gap-2">
                        <Input
                          placeholder="/department/radiation-oncology-banner.png"
                          value={formData.image}
                          onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                          className="h-9 text-xs font-mono"
                        />
                        <ImageKitUploader
                          value={formData.image}
                          onChange={(val: any) => {
                            const url = typeof val === "string" ? val : val?.url || "";
                            setFormData({ ...formData, image: url });
                          }}
                          compact={true}
                          folder="/hospital-cms/media-center"
                          accept="image/*"
                        />
                      </div>
                      {formData.image && (
                        <div className="mt-2 flex items-center gap-2">
                          <div className="w-32 aspect-video rounded overflow-hidden border">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={formData.image} alt="Banner preview" className="w-full h-full object-cover" />
                          </div>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => setFormData({ ...formData, image: "" })}
                            className="h-7 text-xs text-destructive hover:bg-destructive/10"
                          >
                            <Trash2 className="w-3 h-3 mr-1" /> Remove
                          </Button>
                        </div>
                      )}
                    </div>

                    <div>
                      <Label className="text-xs font-medium">Official PDF Report Download URL</Label>
                      <div className="mt-1 flex items-center gap-2">
                        <Input
                          placeholder="/documents/reports/innovation-report.pdf"
                          value={formData.pdfUrl}
                          onChange={(e) => setFormData({ ...formData, pdfUrl: e.target.value })}
                          className="h-9 text-xs font-mono"
                        />
                        <ImageKitUploader
                          value={formData.pdfUrl}
                          onChange={(val: any) => {
                            const url = typeof val === "string" ? val : val?.url || "";
                            setFormData({ ...formData, pdfUrl: url });
                          }}
                          compact={true}
                          folder="/hospital-cms/media-center"
                          accept=".pdf,application/pdf"
                        />
                      </div>
                      <p className="text-[11px] text-muted-foreground mt-1">
                        Optional PDF document linked to "Download Report" button.
                      </p>
                    </div>
                  </div>

                  {/* Executive Summary */}
                  <div>
                    <Label className="text-xs font-medium">
                      {langTab === "en" ? "Executive Summary (English)" : "कार्यकारी सारांश (हिन्दी)"}
                    </Label>
                    <Textarea
                      rows={2}
                      placeholder={
                        langTab === "en"
                          ? "Brief executive summary displayed on cards..."
                          : "कार्ड पर प्रदर्शित संक्षिप्त कार्यकारी सारांश..."
                      }
                      value={langTab === "en" ? formData.summaryEn : formData.summaryHi}
                      onChange={(e) =>
                        langTab === "en"
                          ? setFormData({ ...formData, summaryEn: e.target.value })
                          : setFormData({ ...formData, summaryHi: e.target.value })
                      }
                      className={`mt-1 text-xs ${langTab === "hi" ? "font-hindi" : ""}`}
                    />
                  </div>

                  {/* Full Press Release Content */}
                  <div>
                    <Label className="text-xs font-medium flex items-center justify-between">
                      <span>{langTab === "en" ? "Full Press Release Article Body (English)" : "संपूर्ण प्रेस विज्ञप्ति आलेख (हिन्दी)"}</span>
                      <span className="text-[10px] text-muted-foreground">Full editorial read</span>
                    </Label>
                    <Textarea
                      rows={6}
                      placeholder={
                        langTab === "en"
                          ? "GORAKHPUR, UTTAR PRADESH — Synergy Super Speciality Hospital today formally released..."
                          : "गोरखपुर, उत्तर प्रदेश — सिनर्जी सुपर स्पेशलिटी अस्पताल ने आज औपचारिक रूप से जारी किया..."
                      }
                      value={langTab === "en" ? formData.contentEn : formData.contentHi}
                      onChange={(e) =>
                        langTab === "en"
                          ? setFormData({ ...formData, contentEn: e.target.value })
                          : setFormData({ ...formData, contentHi: e.target.value })
                      }
                      className={`mt-1 text-xs leading-relaxed font-sans ${langTab === "hi" ? "font-hindi" : ""}`}
                    />
                  </div>

                  {/* Key Highlights (1 per line) */}
                  <div>
                    <Label className="text-xs font-medium flex items-center justify-between">
                      <span>{langTab === "en" ? "Key Highlights (1 per line)" : "प्रमुख मुख्य बिंदु (प्रति पंक्ति 1)"}</span>
                      <span className="text-[10px] text-muted-foreground">Bullet points</span>
                    </Label>
                    <Textarea
                      rows={3}
                      placeholder={
                        langTab === "en"
                          ? "Over 25,000 patients treated with 98.4% clinical satisfaction\nPurvaanchal’s first high-precision VMAT Linear Accelerator"
                          : "25,000 से अधिक मरीजों का 98.4% संतुष्टि के साथ उपचार\nपूर्वांचल का पहला उच्च सटीकता VMAT लीनियर एक्सेलरेटर"
                      }
                      value={langTab === "en" ? formData.keyHighlightsEn : formData.keyHighlightsHi}
                      onChange={(e) =>
                        langTab === "en"
                          ? setFormData({ ...formData, keyHighlightsEn: e.target.value })
                          : setFormData({ ...formData, keyHighlightsHi: e.target.value })
                      }
                      className={`mt-1 text-xs font-mono ${langTab === "hi" ? "font-hindi" : ""}`}
                    />
                  </div>
                </div>
              )}

              {/* ============================================================ */}
              {/* SECTION 3 SPECIFIC FIELDS: MEDIA GALLERY */}
              {/* ============================================================ */}
              {formData.section === "gallery" && (
                <div className="space-y-5 border-t border-border/40 pt-5">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label className="text-xs font-medium">Gallery Category</Label>
                      <Select
                        value={formData.category}
                        onValueChange={(val) => setFormData({ ...formData, category: val })}
                      >
                        <SelectTrigger className="h-9 mt-1 text-xs">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {GALLERY_CATEGORIES.map((cat) => (
                            <SelectItem key={cat} value={cat}>
                              {cat}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <Label className="text-xs font-medium">Media Asset Type</Label>
                      <Select
                        value={formData.mediaType}
                        onValueChange={(val) => setFormData({ ...formData, mediaType: val })}
                      >
                        <SelectTrigger className="h-9 mt-1 text-xs">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="image">Still Image / Photo</SelectItem>
                          <SelectItem value="video">Video Clip</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div>
                    <Label className="text-xs font-medium">Media Source (Image/Video URL) *</Label>
                    <div className="mt-1 flex items-center gap-2">
                      <Input
                        placeholder="/media/media_g_1.jpg"
                        value={formData.src}
                        onChange={(e) => setFormData({ ...formData, src: e.target.value })}
                        className="h-9 text-xs font-mono"
                      />
                      <ImageKitUploader
                        value={formData.src}
                        onChange={(val: any) => {
                          const url = typeof val === "string" ? val : val?.url || "";
                          setFormData({ ...formData, src: url });
                        }}
                        compact={true}
                        folder="/hospital-cms/media-center"
                        accept="image/*,video/*"
                      />
                    </div>
                    {formData.src && (
                      <div className="mt-2 flex items-center gap-2">
                        <div className="w-32 aspect-square rounded overflow-hidden border">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={formData.src} alt="Gallery preview" className="w-full h-full object-cover" />
                        </div>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => setFormData({ ...formData, src: "" })}
                          className="h-7 text-xs text-destructive hover:bg-destructive/10"
                        >
                          <Trash2 className="w-3 h-3 mr-1" /> Remove
                        </Button>
                      </div>
                    )}
                  </div>

                  <div>
                    <Label className="text-xs font-medium">
                      {langTab === "en" ? "Description & Caption (English)" : "विवरण एवं कैप्शन (हिन्दी)"}
                    </Label>
                    <Textarea
                      rows={3}
                      placeholder={
                        langTab === "en"
                          ? "Sub-millimeter precision radiation oncology suite equipped for IMRT and SRS..."
                          : "आईएमआरटी और एसआरएस उपचारों के लिए सब-मिलीमीटर सटीक विकिरण ऑन्कोलॉजी सूट..."
                      }
                      value={langTab === "en" ? formData.descriptionEn : formData.descriptionHi}
                      onChange={(e) =>
                        langTab === "en"
                          ? setFormData({ ...formData, descriptionEn: e.target.value })
                          : setFormData({ ...formData, descriptionHi: e.target.value })
                      }
                      className={`mt-1 text-xs ${langTab === "hi" ? "font-hindi" : ""}`}
                    />
                  </div>
                </div>
              )}

              {/* Common Explicit Switch Controls: Featured & Active */}
              <div className="p-4 rounded-xl border border-border/80 bg-muted/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mt-6">
                <div className="flex items-center gap-3">
                  <Switch
                    id="media-featured-switch"
                    checked={formData.featured}
                    onCheckedChange={(checked) => setFormData({ ...formData, featured: checked })}
                  />
                  <div>
                    <Label htmlFor="media-featured-switch" className="text-xs font-semibold cursor-pointer flex items-center gap-1.5">
                      <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" /> Featured Highlight
                    </Label>
                    <p className="text-[10px] text-muted-foreground">Pinned to homepage marquee and top carousel</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <Switch
                    id="media-active-switch"
                    checked={formData.isActive}
                    onCheckedChange={(checked) => setFormData({ ...formData, isActive: checked })}
                  />
                  <div>
                    <Label htmlFor="media-active-switch" className="text-xs font-semibold cursor-pointer">
                      Active / Published
                    </Label>
                    <p className="text-[10px] text-muted-foreground">Visible on public media center pages</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Drawer Footer Actions */}
            <SheetFooter className="p-4 border-t border-border/50 sticky bottom-0 bg-background/95 backdrop-blur z-10 flex flex-row items-center justify-between sm:justify-between">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setIsDrawerOpen(false)}
                disabled={isSubmitting}
                className="text-xs"
              >
                Cancel
              </Button>

              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={handleSaveAsDraft}
                  disabled={isSubmitting}
                  className="text-xs"
                >
                  <Save className="w-3.5 h-3.5 mr-1" />
                  Save Draft
                </Button>

                <Button
                  type="submit"
                  size="sm"
                  disabled={isSubmitting}
                  className="text-xs bg-primary text-primary-foreground font-semibold px-4"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />
                      Publishing & Syncing...
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5 mr-1.5" />
                      {editingItem ? "Update & Sync to Site" : "Publish to Media Center"}
                    </>
                  )}
                </Button>
              </div>
            </SheetFooter>
          </form>
        </SheetContent>
      </Sheet>

      {/* ========================================================================= */}
      {/* DELETE CONFIRMATION DIALOG */}
      {/* ========================================================================= */}
      <Dialog open={deleteModalOpen} onOpenChange={setDeleteModalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="text-base text-destructive flex items-center gap-2">
              <Trash2 className="w-4 h-4" />
              Confirm Item Deletion
            </DialogTitle>
            <DialogDescription className="text-xs mt-2 leading-relaxed">
              Are you sure you want to permanently delete{" "}
              <strong>"{itemToDelete?.titleEn}"</strong>? This will remove the item from MongoDB and
              synchronize <code className="text-xs font-mono">media-center.json</code> immediately.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="mt-4 flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setDeleteModalOpen(false)}
              disabled={isDeleting}
              className="text-xs"
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              size="sm"
              onClick={handleDeleteConfirm}
              disabled={isDeleting}
              className="text-xs"
            >
              {isDeleting ? <Loader2 className="w-3.5 h-3.5 animate-spin mr-1" /> : null}
              Permanently Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
