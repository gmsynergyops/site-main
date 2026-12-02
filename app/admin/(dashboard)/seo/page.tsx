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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import { AdminSearchInput } from "@shared/components/admin/admin-search-input";
import {
  Search,
  Plus,
  Edit2,
  Trash2,
  Globe,
  Share2,
  Code,
  Loader2,
  Sparkles,
  ExternalLink,
  Save,
  RotateCcw,
  AlertCircle,
  CheckCircle2,
  Check,
  Eye,
  FileCode,
  Layers,
  ShieldCheck,
  Radio,
  Tag,
  Stethoscope,
  HeartPulse,
  BookOpen,
  Award,
} from "lucide-react";
import ImageKitUploader from "@features/media/components/admin/ImageKitUploader";
import {
  generateJsonLdFromSeoFields,
  type JsonLdPresetType,
} from "@features/seo/lib/generate-jsonld";

const DRAFT_KEY = "admin_seo_page_draft_v1";

const PAGE_GROUPS = [
  { id: "all", label: "All Pages", icon: Layers },
  { id: "core", label: "Core Pages", icon: Globe },
  { id: "cancer-care", label: "Cancer Care", icon: HeartPulse },
  { id: "services", label: "Departments", icon: Stethoscope },
  { id: "health-library", label: "Health Library", icon: BookOpen },
  { id: "patient-care", label: "Patient Care", icon: ShieldCheck },
  { id: "leadership", label: "Leadership", icon: Award },
];

export default function SEOManagementPage() {
  const [records, setRecords] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedGroup, setSelectedGroup] = useState("all");
  const [localeFilter, setLocaleFilter] = useState("all");
  const [search, setSearch] = useState("");

  // Drawer states
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [editingRecord, setEditingRecord] = useState<any>(null);
  const [hasDraft, setHasDraft] = useState(false);
  const [schemaPreset, setSchemaPreset] = useState<JsonLdPresetType>("auto");

  // Form states
  const [formData, setFormData] = useState<any>({
    path: "/",
    locale: "en",
    pageName: "",
    pageGroup: "core",
    jsonFilePath: "home.json",
    title: "",
    description: "",
    keywords: "",
    ogTitle: "",
    ogDescription: "",
    ogImage: "",
    twitterTitle: "",
    twitterDescription: "",
    canonicalUrl: "",
    robotsIndex: true,
    robotsFollow: true,
    structuredData: "",
  });

  const fetchRecords = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (localeFilter !== "all") params.set("locale", localeFilter);
      if (selectedGroup !== "all") params.set("pageGroup", selectedGroup);
      if (search) params.set("search", search);

      const res = await fetch(`/api/admin/seo?${params.toString()}`);
      const data = await res.json();
      if (data.success) {
        setRecords(data.records || []);
      } else {
        toast.error(data.error || "Failed to load SEO records");
      }
    } catch {
      toast.error("Network error while loading SEO records");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecords();
  }, [localeFilter, selectedGroup]);

  // Draft check on mount
  useEffect(() => {
    try {
      if (localStorage.getItem(DRAFT_KEY)) {
        setHasDraft(true);
      }
    } catch {
      // Ignored
    }
  }, []);

  const filteredRecords = useMemo(() => {
    if (!search.trim()) return records;
    const q = search.toLowerCase();
    return records.filter(
      (r) =>
        r.title?.toLowerCase().includes(q) ||
        r.path?.toLowerCase().includes(q) ||
        r.pageName?.toLowerCase().includes(q) ||
        r.description?.toLowerCase().includes(q) ||
        r.keywords?.some((k: string) => k.toLowerCase().includes(q))
    );
  }, [records, search]);

  const handleOpenEdit = (rec: any) => {
    setEditingRecord(rec);
    setFormData({
      path: rec.path,
      locale: rec.locale || "en",
      pageName: rec.pageName || rec.path,
      pageGroup: rec.pageGroup || "core",
      jsonFilePath: rec.jsonFilePath || "",
      title: rec.title || "",
      description: rec.description || "",
      keywords: Array.isArray(rec.keywords) ? rec.keywords.join(", ") : rec.keywords || "",
      ogTitle: rec.ogTitle || rec.title || "",
      ogDescription: rec.ogDescription || rec.description || "",
      ogImage: rec.ogImage || "",
      twitterTitle: rec.twitterTitle || rec.title || "",
      twitterDescription: rec.twitterDescription || rec.description || "",
      canonicalUrl: rec.canonicalUrl || "",
      robotsIndex: rec.robotsIndex !== false,
      robotsFollow: rec.robotsFollow !== false,
      structuredData: rec.structuredData || "",
    });
    setIsDrawerOpen(true);
  };

  const handleSaveDraft = () => {
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(formData));
      setHasDraft(true);
      toast.success("SEO draft saved to browser storage");
    } catch {
      toast.error("Failed to save draft");
    }
  };

  const handleRestoreDraft = () => {
    try {
      const saved = localStorage.getItem(DRAFT_KEY);
      if (saved) {
        setFormData(JSON.parse(saved));
        setIsDrawerOpen(true);
        toast.info("Draft restored into SEO editor drawer");
      }
    } catch {
      toast.error("Could not parse draft");
    }
  };

  const handleDiscardDraft = () => {
    localStorage.removeItem(DRAFT_KEY);
    setHasDraft(false);
    toast.info("Draft discarded");
  };

  const jsonValidation = useMemo(() => {
    const raw = formData.structuredData?.trim();
    if (!raw) return { status: "empty" as const, error: null };
    try {
      JSON.parse(raw);
      return { status: "valid" as const, error: null };
    } catch (err: any) {
      return { status: "invalid" as const, error: err.message || "Invalid JSON syntax" };
    }
  }, [formData.structuredData]);

  const handleFormatJson = () => {
    try {
      if (!formData.structuredData?.trim()) return;
      const parsed = JSON.parse(formData.structuredData);
      setFormData((prev: any) => ({ ...prev, structuredData: JSON.stringify(parsed, null, 2) }));
      toast.success("Structured Data JSON formatted cleanly");
    } catch (err: any) {
      toast.error(`Cannot format invalid JSON: ${err.message}`);
    }
  };

  const handleAutoGenerateSchema = () => {
    const generated = generateJsonLdFromSeoFields(
      {
        path: formData.path,
        locale: formData.locale,
        pageName: formData.pageName,
        pageGroup: formData.pageGroup,
        title: formData.title,
        description: formData.description,
        keywords: formData.keywords,
        ogImage: formData.ogImage,
        canonicalUrl: formData.canonicalUrl,
      },
      schemaPreset
    );
    setFormData((prev: any) => ({ ...prev, structuredData: generated }));
    toast.success("Schema.org JSON-LD generated from your SEO fields");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.title.trim() || !formData.description.trim()) {
      toast.error("Meta Title and Meta Description are required.");
      return;
    }

    if (jsonValidation.status === "invalid") {
      toast.error("Please fix the Structured Data JSON-LD error before saving.");
      return;
    }

    try {
      setSubmitting(true);
      const res = await fetch("/api/admin/seo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          keywords: formData.keywords
            .split(",")
            .map((k: string) => k.trim())
            .filter(Boolean),
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Save failed");

      toast.success(data.message || "SEO record updated & synchronized to live site!");
      localStorage.removeItem(DRAFT_KEY);
      setHasDraft(false);
      setIsDrawerOpen(false);
      fetchRecords();
    } catch (err: any) {
      toast.error(err.message || "Failed to save SEO metadata");
    } finally {
      setSubmitting(false);
    }
  };

  // SERP preview calculations
  const titleLength = formData.title.length;
  const descLength = formData.description.length;
  const siteUrl = "https://synergyhospital.co.in";
  const displayUrl = `${siteUrl}${formData.locale === "hi" ? "/hi" : ""}${formData.path === "/" ? "" : formData.path}`;

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-16">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-border/50 pb-5">
        <div>
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-primary/10 text-primary border border-primary/20">
              <Search className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight">Dedicated Per-Page SEO Studio</h1>
              <p className="text-sm text-muted-foreground">
                Manage Meta Titles, Google SERP Previews, OpenGraph Banners, Keywords & Robots Directives for 124+ Pages
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <Button variant="outline" size="sm" asChild>
            <a href="/" target="_blank" rel="noreferrer" className="flex items-center gap-1.5">
              <ExternalLink className="w-4 h-4" />
              <span>Preview Live Site</span>
            </a>
          </Button>
        </div>
      </div>

      {/* Draft Recovery Alert */}
      {hasDraft && (
        <div className="bg-amber-500/10 border border-amber-500/30 text-amber-900 dark:text-amber-200 px-4 py-3 rounded-lg flex items-center justify-between text-sm shadow-sm">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0" />
            <span>You have an unsaved SEO draft. Would you like to restore it?</span>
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

      {/* Group Navigation Pills & Search Toolbar */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5">
            {PAGE_GROUPS.map((g) => {
              const Icon = g.icon;
              const isActive = selectedGroup === g.id;
              return (
                <button
                  key={g.id}
                  onClick={() => setSelectedGroup(g.id)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${isActive
                      ? "bg-primary text-primary-foreground shadow-sm"
                      : "bg-muted/60 text-muted-foreground hover:text-foreground hover:bg-muted"
                    }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{g.label}</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2.5">
            <Select value={localeFilter} onValueChange={setLocaleFilter}>
              <SelectTrigger className="w-[130px] h-9 text-xs">
                <SelectValue placeholder="Language" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Locales</SelectItem>
                <SelectItem value="en">English (en)</SelectItem>
                <SelectItem value="hi">हिन्दी (hi)</SelectItem>
              </SelectContent>
            </Select>

            <AdminSearchInput
              value={search}
              onChange={setSearch}
              placeholder="Search route or keyword..."
              label="Search SEO routes by page title, path, or keyword"
              className="w-64"
            />
          </div>
        </div>
      </div>

      {/* Pages Table / Grid */}
      {loading ? (
        <div className="flex items-center justify-center p-20 text-muted-foreground">
          <Loader2 className="w-6 h-6 animate-spin mr-2" />
          Loading SEO page directory...
        </div>
      ) : filteredRecords.length === 0 ? (
        <Card className="p-12 text-center text-muted-foreground">
          <Search className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p className="text-base font-semibold">No pages match your filter</p>
          <p className="text-sm mt-1">Try resetting category or search query.</p>
        </Card>
      ) : (
        <div className="space-y-3">
          <div className="flex items-center justify-between text-xs text-muted-foreground px-1">
            <span>Showing {filteredRecords.length} configured pages</span>
            <span className="flex items-center gap-3">
              <span className="flex items-center gap-1">
                <span className="size-2 rounded-full bg-emerald-500" /> Indexable
              </span>
              <span className="flex items-center gap-1">
                <span className="size-2 rounded-full bg-blue-500" /> Synced to JSON
              </span>
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3">
            {filteredRecords.map((rec) => (
              <Card
                key={`${rec.path}-${rec.locale}`}
                className="overflow-hidden border border-border/60 hover:shadow-sm transition-all group"
              >
                <CardContent className="p-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                  <div className="space-y-1.5 flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge
                        variant="secondary"
                        className="text-[10px] uppercase font-mono px-1.5 py-0 bg-muted/80 text-foreground"
                      >
                        {rec.locale === "hi" ? "हिन्दी" : "EN"}
                      </Badge>
                      <Badge variant="outline" className="text-[10px] capitalize border-border">
                        {rec.pageGroup || "core"}
                      </Badge>
                      <span className="font-mono text-xs font-semibold text-primary truncate max-w-md">
                        {rec.path}
                      </span>
                      {rec.robotsIndex ? (
                        <Badge variant="secondary" className="bg-emerald-500/10 text-emerald-600 text-[10px] px-1.5 py-0">
                          Indexable
                        </Badge>
                      ) : (
                        <Badge variant="secondary" className="bg-red-500/10 text-red-600 text-[10px] px-1.5 py-0">
                          NoIndex
                        </Badge>
                      )}
                    </div>

                    <h4 className="font-semibold text-sm text-foreground line-clamp-1 group-hover:text-primary transition-colors">
                      {rec.title}
                    </h4>

                    <p className="text-xs text-muted-foreground line-clamp-1 leading-relaxed">
                      {rec.description}
                    </p>

                    {rec.keywords?.length > 0 && (
                      <div className="flex flex-wrap gap-1 pt-1">
                        {rec.keywords.slice(0, 4).map((kw: string, i: number) => (
                          <span
                            key={i}
                            className="text-[10px] font-mono bg-muted/50 px-1.5 py-0.5 rounded text-muted-foreground"
                          >
                            #{kw}
                          </span>
                        ))}
                        {rec.keywords.length > 4 && (
                          <span className="text-[10px] text-muted-foreground/70 font-mono">
                            +{rec.keywords.length - 4} more
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-2 shrink-0 self-end md:self-center">
                    <Button variant="outline" size="sm" asChild className="h-8 text-xs">
                      <a
                        href={rec.locale === "hi" ? `/hi${rec.path}` : rec.path}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center gap-1"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>Visit</span>
                      </a>
                    </Button>

                    <Button
                      size="sm"
                      onClick={() => handleOpenEdit(rec)}
                      className="h-8 text-xs bg-primary text-primary-foreground font-semibold flex items-center gap-1.5"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                      <span>Edit SEO</span>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 60% VIEWPORT WIDTH SHEET DRAWER - DEDICATED SEO EDITOR */}
      {/* ========================================================================= */}
      <Sheet open={isDrawerOpen} onOpenChange={setIsDrawerOpen}>
        <SheetContent className="w-full sm:w-[60vw] sm:max-w-[60vw] max-w-[60vw] overflow-y-auto p-0 flex flex-col">
          <form onSubmit={handleSubmit} className="flex flex-col h-full">
            {/* Header */}
            <SheetHeader className="p-6 border-b border-border/50 sticky top-0 bg-background/95 backdrop-blur z-10">
              <div className="flex items-center justify-between">
                <div>
                  <SheetTitle className="text-xl font-bold flex items-center gap-2">
                    <Search className="w-5 h-5 text-primary" />
                    <span>Per-Page SEO Studio: {formData.pageName || formData.path}</span>
                  </SheetTitle>
                  <SheetDescription className="text-xs text-muted-foreground mt-1">
                    Route: <code className="text-xs font-mono font-bold text-foreground">{formData.path}</code> ·
                    File: <code className="text-xs font-mono">{formData.jsonFilePath || "home.json"}</code>
                  </SheetDescription>
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleSaveDraft}
                    className="text-xs h-8"
                  >
                    <Save className="w-3.5 h-3.5 mr-1" />
                    Save Draft
                  </Button>
                </div>
              </div>

              {/* Meta indicators */}
              <div className="pt-3 flex flex-wrap items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="uppercase font-mono">
                    Locale: {formData.locale === "hi" ? "हिन्दी (hi)" : "English (en)"}
                  </Badge>
                  <Badge variant="secondary" className="capitalize">
                    Category: {formData.pageGroup}
                  </Badge>
                </div>

                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-1.5">
                    <Label htmlFor="robots-index" className="text-xs cursor-pointer">
                      Indexable
                    </Label>
                    <Switch
                      id="robots-index"
                      checked={formData.robotsIndex}
                      onCheckedChange={(c) => setFormData({ ...formData, robotsIndex: c })}
                    />
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Label htmlFor="robots-follow" className="text-xs cursor-pointer">
                      Follow Links
                    </Label>
                    <Switch
                      id="robots-follow"
                      checked={formData.robotsFollow}
                      onCheckedChange={(c) => setFormData({ ...formData, robotsFollow: c })}
                    />
                  </div>
                </div>
              </div>
            </SheetHeader>

            {/* Body */}
            <div className="p-6 space-y-6 flex-1">
              {/* GOOGLE SEARCH SERP LIVE PREVIEW */}
              <div className="p-4 rounded-xl border border-border/70 bg-card shadow-xs space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
                    <Eye className="w-3.5 h-3.5 text-primary" />
                    Google Search Result (SERP) Live Mockup
                  </span>
                  <span className="text-[11px] text-muted-foreground font-mono">
                    Title:{" "}
                    <strong className={titleLength > 60 ? "text-amber-500" : "text-emerald-600"}>
                      {titleLength}/60
                    </strong>{" "}
                    · Snippet:{" "}
                    <strong className={descLength > 160 ? "text-amber-500" : "text-emerald-600"}>
                      {descLength}/160
                    </strong>
                  </span>
                </div>

                <div className="p-3.5 rounded-lg bg-background border border-border/50 font-sans space-y-1">
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <div className="size-4 rounded-full bg-primary/20 flex items-center justify-center text-[10px] font-bold text-primary">
                      S
                    </div>
                    <span className="text-foreground/80 truncate text-[11px] font-medium">{displayUrl}</span>
                  </div>
                  <h3 className="text-base text-blue-600 dark:text-blue-400 font-medium hover:underline cursor-pointer leading-snug line-clamp-1">
                    {formData.title || "Page Meta Title Will Appear Here"}
                  </h3>
                  <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
                    {formData.description ||
                      "Page meta description snippet will appear here under Google search results..."}
                  </p>
                </div>
              </div>

              {/* Form Fields: Meta Title */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <Label className="text-xs font-semibold">Meta Title Tag (English / Hindi) *</Label>
                  <span
                    className={`text-[11px] font-mono ${titleLength > 60 ? "text-amber-600 font-bold" : "text-muted-foreground"
                      }`}
                  >
                    {titleLength} characters (Recommended: 50–60)
                  </span>
                </div>
                <Input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="e.g. Purvaanchal’s Premier Cancer Institute | Synergy Hospital Gorakhpur"
                  className="h-10 text-sm font-medium"
                  required
                />
              </div>

              {/* Meta Description */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <Label className="text-xs font-semibold">Meta Description Snippet *</Label>
                  <span
                    className={`text-[11px] font-mono ${descLength > 160 ? "text-amber-600 font-bold" : "text-muted-foreground"
                      }`}
                  >
                    {descLength} characters (Recommended: 140–160)
                  </span>
                </div>
                <Textarea
                  rows={3}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="High-precision radiation oncology, surgical oncology, and 24x7 emergency cancer care in Gorakhpur."
                  className="text-xs leading-relaxed"
                  required
                />
              </div>

              {/* Keywords */}
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold flex items-center justify-between">
                  <span>Target Search Keywords (comma-separated)</span>
                  <span className="text-[10px] text-muted-foreground font-normal">e.g. oncology, cancer hospital, Gorakhpur</span>
                </Label>
                <Input
                  type="text"
                  value={formData.keywords}
                  onChange={(e) => setFormData({ ...formData, keywords: e.target.value })}
                  placeholder="cancer hospital Gorakhpur, oncology radiation, chemotherapy, tumour board"
                  className="h-9 text-xs font-mono"
                />
              </div>

              {/* OpenGraph & Social Sharing Section */}
              <div className="p-4 rounded-xl border border-border/70 bg-muted/20 space-y-4">
                <span className="text-xs font-bold text-foreground flex items-center gap-1.5">
                  <Share2 className="w-4 h-4 text-primary" />
                  OpenGraph & Social Share Preview (WhatsApp, Facebook, Twitter, LinkedIn)
                </span>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <ImageKitUploader
                      label="Social Banner Image (OG Image) *"
                      helperText="Recommended dimension: 1200×630 px (1.91:1) for WhatsApp, Facebook & LinkedIn shares"
                      value={formData.ogImage}
                      onChange={(val: any) => {
                        const url = typeof val === "string" ? val : val?.url || "";
                        setFormData({ ...formData, ogImage: url });
                      }}
                      compact={true}
                      folder="/hospital-cms/seo"
                      accept="image/*"
                    />
                  </div>

                  <div>
                    <Label className="text-xs font-medium">Canonical URL Override</Label>
                    <Input
                      placeholder={formData.path}
                      value={formData.canonicalUrl}
                      onChange={(e) => setFormData({ ...formData, canonicalUrl: e.target.value })}
                      className="h-9 mt-1 text-xs font-mono"
                    />
                    <p className="text-[11px] text-muted-foreground mt-1">
                      Defaults to self canonical URL: {formData.path}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t">
                  <div>
                    <Label className="text-xs font-medium">Custom OpenGraph Title (Optional)</Label>
                    <Input
                      placeholder="Leave blank to match Meta Title"
                      value={formData.ogTitle}
                      onChange={(e) => setFormData({ ...formData, ogTitle: e.target.value })}
                      className="h-9 mt-1 text-xs"
                    />
                  </div>

                  <div>
                    <Label className="text-xs font-medium">Custom OpenGraph Description (Optional)</Label>
                    <Input
                      placeholder="Leave blank to match Meta Description"
                      value={formData.ogDescription}
                      onChange={(e) => setFormData({ ...formData, ogDescription: e.target.value })}
                      className="h-9 mt-1 text-xs"
                    />
                  </div>
                </div>
                {/* Structured Data (JSON-LD) Section */}
                <div className="p-4 rounded-xl border border-border/70 bg-muted/20 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Code className="w-4 h-4 text-primary" />
                      <Label className="text-xs font-bold text-foreground">
                        Structured Data (Schema.org JSON-LD)
                      </Label>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      {jsonValidation.status === "valid" && (
                        <Badge variant="outline" className="text-[10px] bg-emerald-500/10 text-emerald-600 border-emerald-500/30 font-mono flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3" /> Valid JSON
                        </Badge>
                      )}
                      {jsonValidation.status === "invalid" && (
                        <Badge variant="destructive" className="text-[10px] font-mono flex items-center gap-1">
                          <AlertCircle className="w-3 h-3" /> Invalid JSON
                        </Badge>
                      )}
                      {jsonValidation.status === "empty" && (
                        <span className="text-[10px] text-muted-foreground">Optional</span>
                      )}
                      <Select
                        value={schemaPreset}
                        onValueChange={(v) => setSchemaPreset(v as JsonLdPresetType)}
                      >
                        <SelectTrigger className="h-7 w-[145px] text-[11px] bg-background">
                          <SelectValue placeholder="Schema Type" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="auto">Auto-Detect Type</SelectItem>
                          <SelectItem value="Hospital">Hospital</SelectItem>
                          <SelectItem value="MedicalClinic">Department / Clinic</SelectItem>
                          <SelectItem value="Physician">Doctor / Physician</SelectItem>
                          <SelectItem value="MedicalCondition">Cancer / Condition</SelectItem>
                          <SelectItem value="FAQPage">FAQPage (AEO)</SelectItem>
                          <SelectItem value="WebPage">WebPage</SelectItem>
                        </SelectContent>
                      </Select>
                      <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        onClick={handleAutoGenerateSchema}
                        className="h-7 text-[11px] px-2.5 font-medium"
                      >
                        <Sparkles className="w-3 h-3 mr-1 text-primary" />
                        Auto-Generate Schema
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={handleFormatJson}
                        disabled={!formData.structuredData?.trim() || jsonValidation.status === "invalid"}
                        className="h-7 text-[11px] px-2.5"
                      >
                        Format JSON
                      </Button>
                    </div>
                  </div>

                  <p className="text-[11px] text-muted-foreground">
                    Paste custom schema markup (e.g. Hospital, MedicalBusiness, Physician, WebPage). Live syntax validation prevents malformed payloads from breaking page rendering.
                  </p>

                  <Textarea
                    rows={6}
                    value={formData.structuredData}
                    onChange={(e) => setFormData({ ...formData, structuredData: e.target.value })}
                    placeholder={`{\n  "@context": "https://schema.org",\n  "@type": "MedicalBusiness",\n  "name": "Synergy Hospital"\n}`}
                    className="font-mono text-xs leading-relaxed bg-background"
                    aria-invalid={jsonValidation.status === "invalid"}
                  />

                  {jsonValidation.status === "invalid" && (
                    <p className="text-xs text-destructive flex items-start gap-1 font-mono">
                      <AlertCircle className="w-3.5 h-3.5 mt-0.5 shrink-0" />
                      <span>{jsonValidation.error}</span>
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Footer */}
            <SheetFooter className="p-4 border-t border-border/50 sticky bottom-0 bg-background/95 backdrop-blur z-10 flex flex-row items-center justify-between sm:justify-between">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setIsDrawerOpen(false)}
                disabled={submitting}
                className="text-xs"
              >
                Cancel
              </Button>

              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={handleSaveDraft}
                  disabled={submitting}
                  className="text-xs"
                >
                  <Save className="w-3.5 h-3.5 mr-1" />
                  Save Draft
                </Button>

                <Button
                  type="submit"
                  size="sm"
                  disabled={submitting || jsonValidation.status === "invalid"}
                  className="text-xs bg-primary text-primary-foreground font-semibold px-4"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />
                      Saving & Syncing to JSON...
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5 mr-1.5" />
                      Save & Sync to Live Website
                    </>
                  )}
                </Button>
              </div>
            </SheetFooter>
          </form>
        </SheetContent>
      </Sheet>
    </div>
  );
}
