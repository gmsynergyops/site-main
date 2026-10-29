"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { toast } from "sonner";
import { AdminSearchInput } from "@/components/admin/admin-search-input";
import {
  Layers,
  Save,
  Loader2,
  ExternalLink,
  Edit2,
  Plus,
  Trash2,
  Home,
  BookOpen,
  PhoneCall,
  Hospital,
  ShieldCheck,
  Video,
  Image as ImageIcon,
  CheckCircle2,
  AlertCircle,
  RotateCcw,
  Sparkles,
  Code2,
  ListPlus,
  HeartHandshake,
  Award,
  History,
  Phone,
  HelpCircle,
  Flame,
} from "lucide-react";
import ImageKitUploader from "@/components/admin/ImageKitUploader";

const DRAFT_KEY = "admin_cms_block_draft_v2";

const AVAILABLE_PAGES = [
  { slug: "home", label: "Homepage", icon: Home, livePath: "/", desc: "Hero video banner, clinical USPs, FAQs, Ayushman" },
  { slug: "the-synergy-story", label: "The Synergy Story", icon: BookOpen, livePath: "/the-synergy-story", desc: "Mission, vision, excellence, milestones & values" },
  { slug: "centers", label: "Centers & Network", icon: Hospital, livePath: "/centers/network", desc: "Gorakhpur campuses & outstation care" },
  { slug: "contact", label: "Contact & Helplines", icon: PhoneCall, livePath: "/contact", desc: "Emergency numbers, directions & desk extensions" },
  { slug: "patient-care", label: "Patient Care & TPA", icon: ShieldCheck, livePath: "/patient-care/insurance", desc: "Inpatient facilities & cashless impanelment" },
];

export default function CMSPageSectionsManager() {
  const [selectedPage, setSelectedPage] = useState("home");
  const [blocks, setBlocks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [resyncing, setResyncing] = useState(false);
  const [search, setSearch] = useState("");

  // Drawer states
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [editingBlock, setEditingBlock] = useState<any>(null);
  const [activeLang, setActiveLang] = useState<"en" | "hi">("en");
  const [editorMode, setEditorMode] = useState<"visual" | "raw">("visual");
  const [rawJsonText, setRawJsonText] = useState("");
  const [rawJsonError, setRawJsonError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [hasDraft, setHasDraft] = useState(false);

  // Form states inside Drawer
  const [drawerForm, setDrawerForm] = useState<any>({
    sectionKey: "",
    title: "",
    order: 1,
    contentEn: {},
    contentHi: {},
  });

  const loadBlocks = async (pageSlug: string, resync = false) => {
    try {
      if (resync) setResyncing(true);
      else setLoading(true);

      const url = `/api/admin/cms/blocks?pageSlug=${pageSlug}${resync ? "&resync=true" : ""}`;
      const res = await fetch(url);
      const json = await res.json();
      if (json.success) {
        setBlocks(json.blocks || []);
        if (resync) toast.success("Sections synchronized directly from norm JSON files!");
      }
    } catch {
      toast.error("Failed to load page content sections");
    } finally {
      setLoading(false);
      setResyncing(false);
    }
  };

  useEffect(() => {
    loadBlocks(selectedPage);
  }, [selectedPage]);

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

  const handleOpenEdit = (block: any) => {
    setEditingBlock(block);
    const cEn = JSON.parse(JSON.stringify(block.contentEn || {}));
    const cHi = JSON.parse(JSON.stringify(block.contentHi || {}));

    setDrawerForm({
      sectionKey: block.sectionKey,
      title: block.title,
      order: block.order || 1,
      contentEn: cEn,
      contentHi: cHi,
    });
    setRawJsonText(JSON.stringify(cEn, null, 2));
    setRawJsonError(null);
    setEditorMode("visual");
    setActiveLang("en");
    setIsDrawerOpen(true);
  };

  const handleLangSwitch = (lang: "en" | "hi") => {
    // If switching language while in raw mode, flush current text first
    if (editorMode === "raw" && !rawJsonError) {
      try {
        const parsed = JSON.parse(rawJsonText);
        setDrawerForm((prev: any) => ({
          ...prev,
          [activeLang === "en" ? "contentEn" : "contentHi"]: parsed,
        }));
      } catch {
        // keep text
      }
    }
    setActiveLang(lang);
    const nextContent = lang === "en" ? drawerForm.contentEn : drawerForm.contentHi;
    setRawJsonText(JSON.stringify(nextContent || {}, null, 2));
    setRawJsonError(null);
  };

  const handleModeSwitch = (mode: "visual" | "raw") => {
    if (mode === "raw") {
      const activeObj = activeLang === "en" ? drawerForm.contentEn : drawerForm.contentHi;
      setRawJsonText(JSON.stringify(activeObj || {}, null, 2));
      setRawJsonError(null);
    } else {
      // Parse raw JSON back to form state
      try {
        const parsed = JSON.parse(rawJsonText);
        setDrawerForm((prev: any) => ({
          ...prev,
          [activeLang === "en" ? "contentEn" : "contentHi"]: parsed,
        }));
        setRawJsonError(null);
      } catch (err: any) {
        toast.error("Invalid JSON syntax: " + err.message);
        return; // stay in raw mode
      }
    }
    setEditorMode(mode);
  };

  const handleRawJsonChange = (val: string) => {
    setRawJsonText(val);
    try {
      const parsed = JSON.parse(val);
      setRawJsonError(null);
      setDrawerForm((prev: any) => ({
        ...prev,
        [activeLang === "en" ? "contentEn" : "contentHi"]: parsed,
      }));
    } catch (err: any) {
      setRawJsonError(err.message);
    }
  };

  // Helper to mutate active language content
  const activeContent = activeLang === "en" ? drawerForm.contentEn : drawerForm.contentHi;
  const setField = (field: string, val: any) => {
    const langKey = activeLang === "en" ? "contentEn" : "contentHi";
    setDrawerForm((prev: any) => {
      const updatedLang = { ...(prev[langKey] || {}), [field]: val };
      return { ...prev, [langKey]: updatedLang };
    });
  };

  const setNested = (parent: string, child: string, val: any) => {
    const langKey = activeLang === "en" ? "contentEn" : "contentHi";
    setDrawerForm((prev: any) => {
      const currentParent = prev[langKey]?.[parent] || {};
      const updatedParent = { ...currentParent, [child]: val };
      return {
        ...prev,
        [langKey]: {
          ...(prev[langKey] || {}),
          [parent]: updatedParent,
        },
      };
    });
  };

  const handleSaveDraft = () => {
    try {
      localStorage.setItem(
        DRAFT_KEY,
        JSON.stringify({
          pageSlug: selectedPage,
          form: drawerForm,
          blockKey: editingBlock?.sectionKey,
        })
      );
      setHasDraft(true);
      toast.success("Section draft saved locally in browser");
    } catch {
      toast.error("Failed to save draft");
    }
  };

  const handleRestoreDraft = () => {
    try {
      const saved = localStorage.getItem(DRAFT_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.pageSlug !== selectedPage) {
          setSelectedPage(parsed.pageSlug);
        }
        setDrawerForm(parsed.form);
        setIsDrawerOpen(true);
        toast.info("Draft restored into editor drawer");
      }
    } catch {
      toast.error("Could not parse draft");
    }
  };

  const handleDiscardDraft = () => {
    localStorage.removeItem(DRAFT_KEY);
    setHasDraft(false);
    toast.info("Draft removed");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editorMode === "raw" && rawJsonError) {
      toast.error("Please fix the JSON syntax error before saving.");
      return;
    }

    try {
      setSaving(true);
      const res = await fetch("/api/admin/cms/blocks", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          pageSlug: selectedPage,
          sectionKey: drawerForm.sectionKey,
          title: drawerForm.title,
          order: drawerForm.order,
          contentEn: drawerForm.contentEn,
          contentHi: drawerForm.contentHi,
        }),
      });

      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to save block");

      toast.success(json.message || "Section saved and synchronized to live page!");
      localStorage.removeItem(DRAFT_KEY);
      setHasDraft(false);
      setIsDrawerOpen(false);
      loadBlocks(selectedPage);
    } catch (err: any) {
      toast.error(err.message || "Save failed");
    } finally {
      setSaving(false);
    }
  };

  const currentPageObj = AVAILABLE_PAGES.find((p) => p.slug === selectedPage) || AVAILABLE_PAGES[0];

  const filteredBlocks = blocks.filter((b) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      b.title?.toLowerCase().includes(q) ||
      b.sectionKey?.toLowerCase().includes(q) ||
      JSON.stringify(b.contentEn)?.toLowerCase().includes(q)
    );
  });

  const sectionKey = drawerForm.sectionKey;

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-16">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-border/50 pb-5">
        <div>
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-primary/10 text-primary border border-primary/20">
              <Layers className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight">Per-Page Visual CMS Studio</h1>
              <p className="text-sm text-muted-foreground">
                Manage Section Blocks, Videos, Metrics, FAQs, and Schemes directly mapped to norms CMS schemas
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <Button
            variant="outline"
            size="sm"
            onClick={() => loadBlocks(selectedPage, true)}
            disabled={resyncing}
            className="text-xs h-9 flex items-center gap-1.5"
            title="Reload initial data from data/norm/cms-json files"
          >
            <RotateCcw className={`w-3.5 h-3.5 ${resyncing ? "animate-spin" : ""}`} />
            <span>{resyncing ? "Syncing..." : "Resync from Norms JSON"}</span>
          </Button>

          <Button variant="outline" size="sm" asChild className="h-9">
            <a href={currentPageObj.livePath} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 text-xs">
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Preview Live {currentPageObj.label}</span>
            </a>
          </Button>
        </div>
      </div>

      {/* Draft Recovery Alert */}
      {hasDraft && (
        <div className="bg-amber-500/10 border border-amber-500/30 text-amber-900 dark:text-amber-200 px-4 py-3 rounded-lg flex items-center justify-between text-sm shadow-sm">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0" />
            <span>You have an unsaved section draft. Would you like to restore it?</span>
          </div>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={handleRestoreDraft}
              className="h-8 border-amber-500/40 hover:bg-amber-500/20"
            >
              <RotateCcw className="w-3.5 h-3.5 mr-1" />
              Restore Draft
            </Button>
            <Button
              type="button"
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

      {/* Dedicated Page Selection Hub */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {AVAILABLE_PAGES.map((page) => {
          const Icon = page.icon;
          const isSelected = selectedPage === page.slug;
          return (
            <button
              key={page.slug}
              type="button"
              onClick={() => setSelectedPage(page.slug)}
              className={`p-3.5 rounded-xl border text-left transition-all flex flex-col justify-between gap-3 ${
                isSelected
                  ? "bg-primary text-primary-foreground border-primary shadow-sm"
                  : "bg-card hover:bg-muted/50 border-border/70 text-foreground"
              }`}
            >
              <div className="flex items-center justify-between w-full">
                <div
                  className={`p-2 rounded-lg ${
                    isSelected ? "bg-white/20 text-white" : "bg-primary/10 text-primary"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                </div>
                {isSelected && (
                  <Badge variant="secondary" className="bg-white/20 text-white text-[10px]">
                    Active
                  </Badge>
                )}
              </div>

              <div>
                <h4 className="font-bold text-sm leading-tight">{page.label}</h4>
                <p
                  className={`text-[11px] line-clamp-1 mt-0.5 ${
                    isSelected ? "text-primary-foreground/80" : "text-muted-foreground"
                  }`}
                >
                  {page.desc}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Search & Section Count Bar */}
      <div className="flex items-center justify-between gap-4 pt-2">
        <div className="flex items-center gap-2">
          <h3 className="font-semibold text-base flex items-center gap-2">
            <span>{currentPageObj.label} Section Modules</span>
            <Badge variant="secondary" className="font-mono text-xs">
              {filteredBlocks.length} sections
            </Badge>
          </h3>
        </div>

        <AdminSearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search section or content..."
          label="Search section modules by name or content"
          className="w-64"
        />
      </div>

      {/* Blocks Grid */}
      {loading ? (
        <div className="flex items-center justify-center p-20 text-muted-foreground">
          <Loader2 className="w-6 h-6 animate-spin mr-2" />
          Loading page sections...
        </div>
      ) : filteredBlocks.length === 0 ? (
        <Card className="p-12 text-center text-muted-foreground">
          <Layers className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p className="text-base font-semibold">No section blocks found for this page</p>
          <Button
            variant="outline"
            size="sm"
            onClick={() => loadBlocks(selectedPage, true)}
            className="mt-4 text-xs"
          >
            <RotateCcw className="w-3.5 h-3.5 mr-1.5" />
            Load from Norms JSON
          </Button>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredBlocks.map((block) => (
            <Card
              key={block.sectionKey}
              className="overflow-hidden border border-border/70 hover:shadow-sm transition-all group flex flex-col justify-between"
            >
              <CardHeader className="bg-muted/20 border-b pb-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs bg-muted px-2 py-0.5 rounded font-bold text-foreground">
                      #{block.order || 1}
                    </span>
                    <CardTitle className="text-sm font-bold truncate max-w-xs">{block.title}</CardTitle>
                  </div>
                  <Badge variant="outline" className="text-[10px] font-mono capitalize">
                    {block.sectionKey}
                  </Badge>
                </div>
              </CardHeader>

              <CardContent className="p-4 flex-1 flex flex-col justify-between space-y-3">
                <div className="space-y-1.5 text-xs">
                  {block.contentEn?.title && (
                    <p className="font-semibold text-foreground line-clamp-1">{block.contentEn.title}</p>
                  )}
                  {block.contentEn?.subtitle && (
                    <p className="text-muted-foreground line-clamp-1">{block.contentEn.subtitle}</p>
                  )}
                  {block.contentEn?.description && (
                    <p className="text-muted-foreground/80 line-clamp-2 leading-relaxed">
                      {block.contentEn.description}
                    </p>
                  )}
                  {block.contentEn?.videoUrl && (
                    <div className="flex items-center gap-1.5 text-[11px] text-primary font-mono truncate">
                      <Video className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">{block.contentEn.videoUrl}</span>
                    </div>
                  )}
                  {Array.isArray(block.contentEn?.items) && (
                    <p className="text-[11px] text-muted-foreground font-mono">
                      • Contains {block.contentEn.items.length} structured items
                    </p>
                  )}
                  {Array.isArray(block.contentEn?.paragraphs) && (
                    <p className="text-[11px] text-muted-foreground font-mono">
                      • {block.contentEn.paragraphs.length} paragraphs configured
                    </p>
                  )}
                </div>

                <div className="pt-3 border-t flex items-center justify-between">
                  <span className="text-[11px] text-muted-foreground">
                    Updated by {block.updatedBy || "Admin"}
                  </span>
                  <Button
                    size="sm"
                    onClick={() => handleOpenEdit(block)}
                    className="h-8 text-xs bg-primary text-primary-foreground font-semibold flex items-center gap-1.5"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                    <span>Edit Section</span>
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* ========================================================================= */}
      {/* 60% VIEWPORT WIDTH SHEET DRAWER - SCHEMA-AWARE SECTION STUDIO */}
      {/* ========================================================================= */}
      <Sheet open={isDrawerOpen} onOpenChange={setIsDrawerOpen}>
        <SheetContent className="w-full sm:w-[65vw] sm:max-w-[65vw] max-w-[65vw] overflow-y-auto p-0 flex flex-col">
          <form onSubmit={handleSubmit} className="flex flex-col h-full">
            {/* Header */}
            <SheetHeader className="p-5 border-b border-border/50 sticky top-0 bg-background/95 backdrop-blur z-10 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <SheetTitle className="text-lg font-bold flex items-center gap-2">
                    <Layers className="w-5 h-5 text-primary" />
                    <span>Section Studio: {drawerForm.title || drawerForm.sectionKey}</span>
                  </SheetTitle>
                  <SheetDescription className="text-xs text-muted-foreground mt-0.5">
                    Page: <code className="text-xs font-mono font-bold text-foreground">{selectedPage}</code> ·
                    Key: <code className="text-xs font-mono">{drawerForm.sectionKey}</code>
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

              {/* Mode & Language Bar */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                {/* Visual vs Raw JSON mode */}
                <div className="inline-flex rounded-lg bg-muted p-0.5 text-xs">
                  <button
                    type="button"
                    onClick={() => handleModeSwitch("visual")}
                    className={`px-3 py-1 font-medium rounded-md transition-all flex items-center gap-1.5 ${
                      editorMode === "visual"
                        ? "bg-background text-foreground shadow-sm font-semibold"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <Sparkles className="w-3.5 h-3.5 text-primary" />
                    <span>Visual Schema Form</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleModeSwitch("raw")}
                    className={`px-3 py-1 font-medium rounded-md transition-all flex items-center gap-1.5 ${
                      editorMode === "raw"
                        ? "bg-background text-foreground shadow-sm font-semibold"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <Code2 className="w-3.5 h-3.5" />
                    <span>Raw JSON Editor</span>
                  </button>
                </div>

                {/* Language Switcher */}
                <div className="flex items-center gap-3">
                  <div className="inline-flex rounded-lg bg-muted p-0.5 text-xs">
                    <button
                      type="button"
                      onClick={() => handleLangSwitch("en")}
                      className={`px-3 py-1 font-medium rounded-md transition-all ${
                        activeLang === "en"
                          ? "bg-background text-foreground shadow-sm font-semibold"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      English Content
                    </button>
                    <button
                      type="button"
                      onClick={() => handleLangSwitch("hi")}
                      className={`px-3 py-1 font-medium rounded-md transition-all ${
                        activeLang === "hi"
                          ? "bg-background text-foreground shadow-sm font-semibold"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      हिन्दी सामग्री
                    </button>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <Label className="text-xs font-medium">Order</Label>
                    <Input
                      type="number"
                      value={drawerForm.order}
                      onChange={(e) => setDrawerForm({ ...drawerForm, order: Number(e.target.value) })}
                      className="w-16 h-8 text-xs font-mono"
                    />
                  </div>
                </div>
              </div>
            </SheetHeader>

            {/* Body */}
            <div className="p-6 space-y-5 flex-1">
              <div>
                <Label className="text-xs font-semibold">Section Administrative Title</Label>
                <Input
                  value={drawerForm.title}
                  onChange={(e) => setDrawerForm({ ...drawerForm, title: e.target.value })}
                  placeholder="e.g. Hero Banner & Video"
                  className="h-9 mt-1 text-xs"
                  required
                />
              </div>

              {/* RAW JSON EDITOR MODE */}
              {editorMode === "raw" ? (
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label className="text-xs font-semibold font-mono">
                      Raw JSON Object ({activeLang.toUpperCase()})
                    </Label>
                    {rawJsonError && (
                      <span className="text-[11px] text-destructive font-medium flex items-center gap-1">
                        <AlertCircle className="w-3.5 h-3.5" />
                        Invalid JSON Syntax
                      </span>
                    )}
                  </div>
                  <Textarea
                    rows={18}
                    value={rawJsonText}
                    onChange={(e) => handleRawJsonChange(e.target.value)}
                    className="font-mono text-xs leading-relaxed bg-muted/30 border-border/70"
                    placeholder="Enter valid JSON..."
                  />
                  <p className="text-[11px] text-muted-foreground">
                    Directly edits the schema for <code>content{activeLang.toUpperCase()}</code>. Any custom keys will be saved to MongoDB and synced to disk.
                  </p>
                </div>
              ) : (
                /* VISUAL SCHEMA-AWARE FORM MODE */
                <div className="space-y-6">
                  {/* ========================================================= */}
                  {/* 1. HERO BANNER & VIDEO */}
                  {/* ========================================================= */}
                  {sectionKey === "hero" && (
                    <div className="space-y-4 p-4 rounded-xl border border-border/70 bg-muted/20">
                      <span className="text-xs font-bold text-primary flex items-center gap-1.5">
                        <Video className="w-4 h-4" />
                        Hero Video & Banner Assets
                      </span>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <Label className="text-xs font-medium">Desktop Video URL (MP4 / ImageKit)</Label>
                          <div className="mt-1 flex items-center gap-2">
                            <Input
                              placeholder="/videos/homepage-main/m1v.mp4"
                              value={activeContent?.videoUrl || activeContent?.videos?.desktop || ""}
                              onChange={(e) => setField("videoUrl", e.target.value)}
                              className="h-9 text-xs font-mono"
                            />
                            <ImageKitUploader
                              value={activeContent?.videoUrl || activeContent?.videos?.desktop}
                              onChange={(val: any) => setField("videoUrl", typeof val === "string" ? val : val?.url || "")}
                              compact={true}
                              folder="/hospital-cms/hero"
                              accept="video/*"
                            />
                          </div>
                        </div>

                        <div>
                          <Label className="text-xs font-medium">Mobile Video URL</Label>
                          <div className="mt-1 flex items-center gap-2">
                            <Input
                              placeholder="/videos/homepage-main/m2v.mp4"
                              value={activeContent?.mobileVideoUrl || activeContent?.videos?.mobile || ""}
                              onChange={(e) => setField("mobileVideoUrl", e.target.value)}
                              className="h-9 text-xs font-mono"
                            />
                            <ImageKitUploader
                              value={activeContent?.mobileVideoUrl || activeContent?.videos?.mobile}
                              onChange={(val: any) => setField("mobileVideoUrl", typeof val === "string" ? val : val?.url || "")}
                              compact={true}
                              folder="/hospital-cms/hero"
                              accept="video/*"
                            />
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t">
                        <div>
                          <Label className="text-xs font-medium">Poster / Fallback Image</Label>
                          <div className="mt-1 flex items-center gap-2">
                            <Input
                              placeholder="/videos/homepage-main/poster-desktop.webp"
                              value={activeContent?.poster || activeContent?.videos?.poster || ""}
                              onChange={(e) => setField("poster", e.target.value)}
                              className="h-9 text-xs font-mono"
                            />
                            <ImageKitUploader
                              value={activeContent?.poster || activeContent?.videos?.poster}
                              onChange={(val: any) => setField("poster", typeof val === "string" ? val : val?.url || "")}
                              compact={true}
                              folder="/hospital-cms/hero"
                              accept="image/*"
                            />
                          </div>
                        </div>

                        <div>
                          <Label className="text-xs font-medium">Badge / Tagline</Label>
                          <Input
                            placeholder="Gorakhpur's Leading Cancer Institute"
                            value={activeContent?.badge || ""}
                            onChange={(e) => setField("badge", e.target.value)}
                            className="h-9 mt-1 text-xs"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t">
                        <div>
                          <Label className="text-xs font-medium">CTA Button Label</Label>
                          <Input
                            placeholder="Explore More"
                            value={activeContent?.ctaText || activeContent?.cta?.label || ""}
                            onChange={(e) => setField("ctaText", e.target.value)}
                            className="h-9 mt-1 text-xs"
                          />
                        </div>

                        <div>
                          <Label className="text-xs font-medium">CTA Button Link URL</Label>
                          <Input
                            placeholder="#specialties or /contact"
                            value={activeContent?.ctaHref || activeContent?.cta?.href || ""}
                            onChange={(e) => setField("ctaHref", e.target.value)}
                            className="h-9 mt-1 text-xs font-mono"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* ========================================================= */}
                  {/* 2. FLOATING BAR (QUICK ACTIONS) */}
                  {/* ========================================================= */}
                  {sectionKey === "floatingBar" && (
                    <div className="space-y-4 p-4 rounded-xl border border-border/70 bg-muted/20">
                      <span className="text-xs font-bold text-primary flex items-center gap-1.5">
                        <Flame className="w-4 h-4" />
                        Floating Quick Action Dock
                      </span>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <Label className="text-xs font-medium">Book Appointment Label & Link</Label>
                          <div className="grid grid-cols-2 gap-2 mt-1">
                            <Input
                              placeholder="Label"
                              value={activeContent?.bookAppointment?.label || ""}
                              onChange={(e) => setNested("bookAppointment", "label", e.target.value)}
                              className="h-9 text-xs"
                            />
                            <Input
                              placeholder="URL (/contact)"
                              value={activeContent?.bookAppointment?.href || ""}
                              onChange={(e) => setNested("bookAppointment", "href", e.target.value)}
                              className="h-9 text-xs font-mono"
                            />
                          </div>
                        </div>

                        <div>
                          <Label className="text-xs font-medium">Hospitals Network Label & Link</Label>
                          <div className="grid grid-cols-2 gap-2 mt-1">
                            <Input
                              placeholder="Label"
                              value={activeContent?.hospitals?.label || ""}
                              onChange={(e) => setNested("hospitals", "label", e.target.value)}
                              className="h-9 text-xs"
                            />
                            <Input
                              placeholder="URL (/centers/network)"
                              value={activeContent?.hospitals?.href || ""}
                              onChange={(e) => setNested("hospitals", "href", e.target.value)}
                              className="h-9 text-xs font-mono"
                            />
                          </div>
                        </div>

                        <div>
                          <Label className="text-xs font-medium">Emergency Call Us (Label & Phone)</Label>
                          <div className="grid grid-cols-2 gap-2 mt-1">
                            <Input
                              placeholder="Label"
                              value={activeContent?.callUs?.label || ""}
                              onChange={(e) => setNested("callUs", "label", e.target.value)}
                              className="h-9 text-xs"
                            />
                            <Input
                              placeholder="+91-9555-66-88-99"
                              value={activeContent?.callUs?.phone || ""}
                              onChange={(e) => setNested("callUs", "phone", e.target.value)}
                              className="h-9 text-xs font-mono"
                            />
                          </div>
                        </div>

                        <div>
                          <Label className="text-xs font-medium">WhatsApp Assistance (Label & Number)</Label>
                          <div className="grid grid-cols-2 gap-2 mt-1">
                            <Input
                              placeholder="WhatsApp"
                              value={activeContent?.whatsapp?.label || ""}
                              onChange={(e) => setNested("whatsapp", "label", e.target.value)}
                              className="h-9 text-xs"
                            />
                            <Input
                              placeholder="+91-9555668899"
                              value={activeContent?.whatsapp?.number || ""}
                              onChange={(e) => setNested("whatsapp", "number", e.target.value)}
                              className="h-9 text-xs font-mono"
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* ========================================================= */}
                  {/* 3. HOSPITAL HIGHLIGHTS & IMPACT METRICS */}
                  {/* ========================================================= */}
                  {(sectionKey === "hospitalHighlights" || sectionKey === "stats") && (
                    <div className="space-y-4 p-4 rounded-xl border border-border/70 bg-muted/20">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-primary flex items-center gap-1.5">
                          <Award className="w-4 h-4" />
                          Impact Metrics & Milestones
                        </span>
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            const current = Array.isArray(activeContent?.items) ? [...activeContent.items] : [];
                            current.push({
                              id: `stat-${Date.now()}`,
                              icon: "🏥",
                              number: "1,000+",
                              title: "New Metric",
                              description: "Description of medical accomplishment",
                            });
                            setField("items", current);
                          }}
                          className="h-7 text-xs flex items-center gap-1"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Add Metric</span>
                        </Button>
                      </div>

                      <div className="space-y-3">
                        {(Array.isArray(activeContent?.items) ? activeContent.items : []).map((item: any, idx: number) => (
                          <div key={item.id || idx} className="p-3 bg-card border rounded-lg space-y-2">
                            <div className="flex items-center justify-between gap-2">
                              <div className="grid grid-cols-3 gap-2 flex-1">
                                <Input
                                  placeholder="Emoji (👩🏻‍⚕️)"
                                  value={item.icon || ""}
                                  onChange={(e) => {
                                    const next = [...activeContent.items];
                                    next[idx].icon = e.target.value;
                                    setField("items", next);
                                  }}
                                  className="h-8 text-xs font-mono"
                                />
                                <Input
                                  placeholder="Number (1,00,000+)"
                                  value={item.number || ""}
                                  onChange={(e) => {
                                    const next = [...activeContent.items];
                                    next[idx].number = e.target.value;
                                    setField("items", next);
                                  }}
                                  className="h-8 text-xs font-bold"
                                />
                                <Input
                                  placeholder="Title (Patients Treated)"
                                  value={item.title || ""}
                                  onChange={(e) => {
                                    const next = [...activeContent.items];
                                    next[idx].title = e.target.value;
                                    setField("items", next);
                                  }}
                                  className="h-8 text-xs font-medium"
                                />
                              </div>
                              <Button
                                type="button"
                                size="sm"
                                variant="ghost"
                                onClick={() => {
                                  const next = activeContent.items.filter((_: any, i: number) => i !== idx);
                                  setField("items", next);
                                }}
                                className="h-8 w-8 p-0 text-destructive hover:bg-destructive/10"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </Button>
                            </div>
                            <Input
                              placeholder="Description narrative..."
                              value={item.description || ""}
                              onChange={(e) => {
                                const next = [...activeContent.items];
                                next[idx].description = e.target.value;
                                setField("items", next);
                              }}
                              className="h-8 text-xs text-muted-foreground"
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* ========================================================= */}
                  {/* 4. AYUSHMAN BHARAT & CASHLESS SCHEME */}
                  {/* ========================================================= */}
                  {(sectionKey === "ayushmanBharat" || sectionKey === "ayushman") && (
                    <div className="space-y-4 p-4 rounded-xl border border-border/70 bg-muted/20">
                      <span className="text-xs font-bold text-primary flex items-center gap-1.5">
                        <ShieldCheck className="w-4 h-4" />
                        PM-JAY Ayushman Bharat Scheme Configuration
                      </span>

                      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                        <div>
                          <Label className="text-[11px] font-medium">PM-JAY Logo</Label>
                          <div className="mt-1 flex items-center gap-1.5">
                            <Input
                              placeholder="/insurance-companies/PMJAY.png"
                              value={activeContent?.images?.pmjay || ""}
                              onChange={(e) => setNested("images", "pmjay", e.target.value)}
                              className="h-8 text-xs font-mono"
                            />
                            <ImageKitUploader
                              value={activeContent?.images?.pmjay}
                              onChange={(val: any) => setNested("images", "pmjay", typeof val === "string" ? val : val?.url || "")}
                              compact={true}
                              folder="/hospital-cms/ayushman"
                            />
                          </div>
                        </div>

                        <div>
                          <Label className="text-[11px] font-medium">Hon&apos;ble PM Image</Label>
                          <div className="mt-1 flex items-center gap-1.5">
                            <Input
                              placeholder="/MODI.png"
                              value={activeContent?.images?.modi || ""}
                              onChange={(e) => setNested("images", "modi", e.target.value)}
                              className="h-8 text-xs font-mono"
                            />
                            <ImageKitUploader
                              value={activeContent?.images?.modi}
                              onChange={(val: any) => setNested("images", "modi", typeof val === "string" ? val : val?.url || "")}
                              compact={true}
                              folder="/hospital-cms/ayushman"
                            />
                          </div>
                        </div>

                        <div>
                          <Label className="text-[11px] font-medium">Hon&apos;ble CM Image</Label>
                          <div className="mt-1 flex items-center gap-1.5">
                            <Input
                              placeholder="/Oggy.jpg"
                              value={activeContent?.images?.yogi || ""}
                              onChange={(e) => setNested("images", "yogi", e.target.value)}
                              className="h-8 text-xs font-mono"
                            />
                            <ImageKitUploader
                              value={activeContent?.images?.yogi}
                              onChange={(val: any) => setNested("images", "yogi", typeof val === "string" ? val : val?.url || "")}
                              compact={true}
                              folder="/hospital-cms/ayushman"
                            />
                          </div>
                        </div>

                        <div>
                          <Label className="text-[11px] font-medium">Golden Card Mockup</Label>
                          <div className="mt-1 flex items-center gap-1.5">
                            <Input
                              placeholder="/Ayushman-Card.jpg"
                              value={activeContent?.images?.cardImage || ""}
                              onChange={(e) => setNested("images", "cardImage", e.target.value)}
                              className="h-8 text-xs font-mono"
                            />
                            <ImageKitUploader
                              value={activeContent?.images?.cardImage}
                              onChange={(val: any) => setNested("images", "cardImage", typeof val === "string" ? val : val?.url || "")}
                              compact={true}
                              folder="/hospital-cms/ayushman"
                            />
                          </div>
                        </div>
                      </div>

                      <div className="pt-2 border-t space-y-3">
                        <Label className="text-xs font-semibold">Scheme Benefits Narrative</Label>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          <div>
                            <Input
                              placeholder="Benefit 1 Title (What is PM-JAY?)"
                              value={activeContent?.benefits?.whatIs?.title || ""}
                              onChange={(e) => {
                                const b = { ...(activeContent?.benefits || {}) };
                                b.whatIs = { ...(b.whatIs || {}), title: e.target.value };
                                setField("benefits", b);
                              }}
                              className="h-8 text-xs font-medium"
                            />
                            <Textarea
                              rows={2}
                              placeholder="Description..."
                              value={activeContent?.benefits?.whatIs?.description || ""}
                              onChange={(e) => {
                                const b = { ...(activeContent?.benefits || {}) };
                                b.whatIs = { ...(b.whatIs || {}), description: e.target.value };
                                setField("benefits", b);
                              }}
                              className="text-xs mt-1"
                            />
                          </div>
                          <div>
                            <Input
                              placeholder="Benefit 2 Title (Availing Benefits)"
                              value={activeContent?.benefits?.availing?.title || ""}
                              onChange={(e) => {
                                const b = { ...(activeContent?.benefits || {}) };
                                b.availing = { ...(b.availing || {}), title: e.target.value };
                                setField("benefits", b);
                              }}
                              className="h-8 text-xs font-medium"
                            />
                            <Textarea
                              rows={2}
                              placeholder="Description..."
                              value={activeContent?.benefits?.availing?.description || ""}
                              onChange={(e) => {
                                const b = { ...(activeContent?.benefits || {}) };
                                b.availing = { ...(b.availing || {}), description: e.target.value };
                                setField("benefits", b);
                              }}
                              className="text-xs mt-1"
                            />
                          </div>
                        </div>
                      </div>

                      <div className="pt-2 border-t grid grid-cols-3 gap-3">
                        <Input
                          placeholder="Get Covered Title"
                          value={activeContent?.getCovered?.title || ""}
                          onChange={(e) => setNested("getCovered", "title", e.target.value)}
                          className="h-8 text-xs font-medium"
                        />
                        <Input
                          placeholder="Get Covered Description"
                          value={activeContent?.getCovered?.description || ""}
                          onChange={(e) => setNested("getCovered", "description", e.target.value)}
                          className="h-8 text-xs"
                        />
                        <Input
                          placeholder="CTA Button Label (Know More)"
                          value={activeContent?.getCovered?.button || ""}
                          onChange={(e) => setNested("getCovered", "button", e.target.value)}
                          className="h-8 text-xs"
                        />
                      </div>
                    </div>
                  )}

                  {/* ========================================================= */}
                  {/* 5. FAQS SECTION */}
                  {/* ========================================================= */}
                  {sectionKey === "faqs" && (
                    <div className="space-y-4 p-4 rounded-xl border border-border/70 bg-muted/20">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-primary flex items-center gap-1.5">
                          <HelpCircle className="w-4 h-4" />
                          Frequently Asked Questions ({activeContent?.items?.length || 0})
                        </span>
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            const current = Array.isArray(activeContent?.items) ? [...activeContent.items] : [];
                            current.push({
                              id: `faq-${Date.now()}`,
                              question: "New Patient Question?",
                              answer: "Comprehensive answer explaining the medical service.",
                            });
                            setField("items", current);
                          }}
                          className="h-7 text-xs flex items-center gap-1"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Add Question</span>
                        </Button>
                      </div>

                      <div className="space-y-3">
                        {(Array.isArray(activeContent?.items) ? activeContent.items : []).map((faq: any, idx: number) => (
                          <div key={faq.id || idx} className="p-3 bg-card border rounded-lg space-y-2">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[11px] font-mono font-bold text-muted-foreground">
                                Q{idx + 1}
                              </span>
                              <Input
                                placeholder="Enter FAQ Question..."
                                value={faq.question || faq.q || ""}
                                onChange={(e) => {
                                  const next = [...activeContent.items];
                                  next[idx].question = e.target.value;
                                  next[idx].q = e.target.value;
                                  setField("items", next);
                                }}
                                className="h-8 text-xs font-semibold flex-1"
                              />
                              <Button
                                type="button"
                                size="sm"
                                variant="ghost"
                                onClick={() => {
                                  const next = activeContent.items.filter((_: any, i: number) => i !== idx);
                                  setField("items", next);
                                }}
                                className="h-8 w-8 p-0 text-destructive hover:bg-destructive/10"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </Button>
                            </div>
                            <Textarea
                              rows={2}
                              placeholder="Enter FAQ Answer..."
                              value={faq.answer || faq.a || ""}
                              onChange={(e) => {
                                const next = [...activeContent.items];
                                next[idx].answer = e.target.value;
                                next[idx].a = e.target.value;
                                setField("items", next);
                              }}
                              className="text-xs leading-relaxed"
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* ========================================================= */}
                  {/* 6. GALLERY MARQUEE */}
                  {/* ========================================================= */}
                  {(sectionKey === "galleryMarquee" || sectionKey === "gallery") && (
                    <div className="space-y-4 p-4 rounded-xl border border-border/70 bg-muted/20">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-primary flex items-center gap-1.5">
                          <ImageIcon className="w-4 h-4" />
                          Media Gallery Slides ({activeContent?.items?.length || 0})
                        </span>
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            const current = Array.isArray(activeContent?.items) ? [...activeContent.items] : [];
                            current.push({
                              id: `slide-${Date.now()}`,
                              type: "image",
                              category: "Facilities",
                              title: "Hospital Facility Caption",
                              image: "",
                            });
                            setField("items", current);
                          }}
                          className="h-7 text-xs flex items-center gap-1"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Add Slide</span>
                        </Button>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {(Array.isArray(activeContent?.items) ? activeContent.items : []).map((slide: any, idx: number) => (
                          <div key={slide.id || idx} className="p-3 bg-card border rounded-lg space-y-2">
                            <div className="flex items-center justify-between">
                              <span className="text-[11px] font-mono text-muted-foreground font-semibold">
                                Slide #{idx + 1}
                              </span>
                              <Button
                                type="button"
                                size="sm"
                                variant="ghost"
                                onClick={() => {
                                  const next = activeContent.items.filter((_: any, i: number) => i !== idx);
                                  setField("items", next);
                                }}
                                className="h-6 w-6 p-0 text-destructive"
                              >
                                <Trash2 className="w-3 h-3" />
                              </Button>
                            </div>
                            <div className="flex items-center gap-1.5">
                              <Input
                                placeholder="Image URL"
                                value={slide.image || ""}
                                onChange={(e) => {
                                  const next = [...activeContent.items];
                                  next[idx].image = e.target.value;
                                  setField("items", next);
                                }}
                                className="h-8 text-xs font-mono flex-1"
                              />
                              <ImageKitUploader
                                value={slide.image}
                                onChange={(val: any) => {
                                  const next = [...activeContent.items];
                                  next[idx].image = typeof val === "string" ? val : val?.url || "";
                                  setField("items", next);
                                }}
                                compact={true}
                                folder="/hospital-cms/gallery"
                              />
                            </div>
                            <div className="grid grid-cols-2 gap-2">
                              <Input
                                placeholder="Caption Title"
                                value={slide.title || ""}
                                onChange={(e) => {
                                  const next = [...activeContent.items];
                                  next[idx].title = e.target.value;
                                  setField("items", next);
                                }}
                                className="h-8 text-xs font-medium"
                              />
                              <Input
                                placeholder="Category (Facilities, Events)"
                                value={slide.category || ""}
                                onChange={(e) => {
                                  const next = [...activeContent.items];
                                  next[idx].category = e.target.value;
                                  setField("items", next);
                                }}
                                className="h-8 text-xs"
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* ========================================================= */}
                  {/* 7. MISSION / VISION NARRATIVES & PRINCIPLES */}
                  {/* ========================================================= */}
                  {(sectionKey === "mission" || sectionKey === "ourMission" || sectionKey === "vision" || sectionKey === "ourVision") && (
                    <div className="space-y-4 p-4 rounded-xl border border-border/70 bg-muted/20">
                      <span className="text-xs font-bold text-primary flex items-center gap-1.5">
                        <BookOpen className="w-4 h-4" />
                        {sectionKey.toLowerCase().includes("vision") ? "Vision, Core Values & Motto" : "Mission Statement & Core Philosophy"}
                      </span>

                      <div>
                        <Label className="text-xs font-medium">Hero / Featured Image URL</Label>
                        <div className="mt-1 flex items-center gap-2">
                          <Input
                            placeholder="/mission-horizontal.webp"
                            value={activeContent?.image || ""}
                            onChange={(e) => setField("image", e.target.value)}
                            className="h-9 text-xs font-mono"
                          />
                          <ImageKitUploader
                            value={activeContent?.image}
                            onChange={(val: any) => setField("image", typeof val === "string" ? val : val?.url || "")}
                            compact={true}
                            folder="/hospital-cms/story"
                          />
                        </div>
                      </div>

                      {sectionKey.toLowerCase().includes("vision") && (
                        <>
                          <div className="space-y-2 pt-2 border-t">
                            <Label className="text-xs font-semibold">3 Vision Principles / Bullet Points</Label>
                            {(Array.isArray(activeContent?.visionPoints) ? activeContent.visionPoints : []).map((pt: string, idx: number) => (
                              <div key={idx} className="flex items-center gap-2">
                                <span className="text-xs font-bold font-mono text-muted-foreground">{idx + 1}.</span>
                                <Input
                                  value={pt}
                                  onChange={(e) => {
                                    const next = [...activeContent.visionPoints];
                                    next[idx] = e.target.value;
                                    setField("visionPoints", next);
                                  }}
                                  className="h-8 text-xs flex-1"
                                />
                              </div>
                            ))}
                          </div>

                          <div className="pt-2 border-t grid grid-cols-1 md:grid-cols-2 gap-3">
                            <div>
                              <Label className="text-xs font-medium">Conclusion Statement 1</Label>
                              <Input
                                value={activeContent?.conclusion1 || ""}
                                onChange={(e) => setField("conclusion1", e.target.value)}
                                className="h-8 text-xs mt-1"
                              />
                            </div>
                            <div>
                              <Label className="text-xs font-medium">Conclusion Statement 2 (Motto)</Label>
                              <Input
                                value={activeContent?.conclusion2 || ""}
                                onChange={(e) => setField("conclusion2", e.target.value)}
                                className="h-8 text-xs mt-1 font-semibold"
                              />
                            </div>
                          </div>
                        </>
                      )}
                    </div>
                  )}

                  {/* ========================================================= */}
                  {/* 8. CLINICAL EXCELLENCE Q&A / NABH QUALITY */}
                  {/* ========================================================= */}
                  {(sectionKey === "excellence" || sectionKey === "ourExcellence") && (
                    <div className="space-y-4 p-4 rounded-xl border border-border/70 bg-muted/20">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-primary flex items-center gap-1.5">
                          <ShieldCheck className="w-4 h-4" />
                          Clinical Excellence & Accreditation Q&A
                        </span>
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            const current = Array.isArray(activeContent?.items) ? [...activeContent.items] : [];
                            current.push({
                              question: "Clinical Excellence Question",
                              answer: "Evidence-based explanation of quality protocols and NABH standards.",
                            });
                            setField("items", current);
                          }}
                          className="h-7 text-xs flex items-center gap-1"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Add Item</span>
                        </Button>
                      </div>

                      <div className="space-y-3">
                        {(Array.isArray(activeContent?.items) ? activeContent.items : []).map((item: any, idx: number) => (
                          <div key={idx} className="p-3 bg-card border rounded-lg space-y-2">
                            <div className="flex items-center justify-between gap-2">
                              <Input
                                placeholder="Question..."
                                value={item.question || ""}
                                onChange={(e) => {
                                  const next = [...activeContent.items];
                                  next[idx].question = e.target.value;
                                  setField("items", next);
                                }}
                                className="h-8 text-xs font-semibold flex-1"
                              />
                              <Button
                                type="button"
                                size="sm"
                                variant="ghost"
                                onClick={() => {
                                  const next = activeContent.items.filter((_: any, i: number) => i !== idx);
                                  setField("items", next);
                                }}
                                className="h-8 w-8 p-0 text-destructive"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </Button>
                            </div>
                            <Textarea
                              rows={2}
                              placeholder="Clinical answer..."
                              value={item.answer || ""}
                              onChange={(e) => {
                                const next = [...activeContent.items];
                                next[idx].answer = e.target.value;
                                setField("items", next);
                              }}
                              className="text-xs leading-relaxed"
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* ========================================================= */}
                  {/* 9. ACCOLADES & TIMELINE MILESTONES */}
                  {/* ========================================================= */}
                  {(sectionKey === "accolades" || sectionKey === "timeline" || sectionKey.startsWith("restSections_")) && (
                    <div className="space-y-4 p-4 rounded-xl border border-border/70 bg-muted/20">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-primary flex items-center gap-1.5">
                          <History className="w-4 h-4" />
                          Milestone History Items
                        </span>
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            const current = Array.isArray(activeContent?.items) ? [...activeContent.items] : [];
                            current.push({
                              date: "2026",
                              year: "2026",
                              title: "Milestone Accomplishment",
                              description: "Detailed description of the achievement.",
                            });
                            setField("items", current);
                          }}
                          className="h-7 text-xs flex items-center gap-1"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Add Milestone</span>
                        </Button>
                      </div>

                      <div className="space-y-3">
                        {(Array.isArray(activeContent?.items) ? activeContent.items : []).map((item: any, idx: number) => (
                          <div key={idx} className="p-3 bg-card border rounded-lg space-y-2">
                            <div className="flex items-center justify-between gap-2">
                              <Input
                                placeholder="Date / Year (e.g. May 2026)"
                                value={item.date || item.year || ""}
                                onChange={(e) => {
                                  const next = [...activeContent.items];
                                  next[idx].date = e.target.value;
                                  next[idx].year = e.target.value;
                                  setField("items", next);
                                }}
                                className="h-8 text-xs font-mono font-bold w-36"
                              />
                              <Input
                                placeholder="Milestone Title"
                                value={item.title || ""}
                                onChange={(e) => {
                                  const next = [...activeContent.items];
                                  next[idx].title = e.target.value;
                                  setField("items", next);
                                }}
                                className="h-8 text-xs font-semibold flex-1"
                              />
                              <Button
                                type="button"
                                size="sm"
                                variant="ghost"
                                onClick={() => {
                                  const next = activeContent.items.filter((_: any, i: number) => i !== idx);
                                  setField("items", next);
                                }}
                                className="h-8 w-8 p-0 text-destructive"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </Button>
                            </div>
                            <Textarea
                              rows={2}
                              placeholder="Milestone narrative..."
                              value={item.description || ""}
                              onChange={(e) => {
                                const next = [...activeContent.items];
                                next[idx].description = e.target.value;
                                setField("items", next);
                              }}
                              className="text-xs leading-relaxed"
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* ========================================================= */}
                  {/* COMMON TITLE, SUBTITLE & MAIN NARRATIVE FIELDS */}
                  {/* ========================================================= */}
                  <div className="space-y-4 pt-2 border-t">
                    <div>
                      <Label className="text-xs font-semibold">
                        {activeLang === "en" ? "Section Headline / Title (English)" : "शीर्षक / हैडिंग (हिन्दी)"}
                      </Label>
                      <Input
                        value={activeContent?.title || ""}
                        onChange={(e) => setField("title", e.target.value)}
                        placeholder="Enter section headline..."
                        className={`h-9 mt-1 text-xs font-medium ${activeLang === "hi" ? "font-hindi" : ""}`}
                      />
                    </div>

                    <div>
                      <Label className="text-xs font-semibold">
                        {activeLang === "en" ? "Subheading / Badge Tag (English)" : "उपशीर्षक / बैज टैग (हिन्दी)"}
                      </Label>
                      <Input
                        value={activeContent?.subtitle || activeContent?.tag || activeContent?.badge || ""}
                        onChange={(e) => {
                          setField("subtitle", e.target.value);
                          setField("tag", e.target.value);
                          setField("badge", e.target.value);
                        }}
                        placeholder="Enter subtitle or badge..."
                        className={`h-9 mt-1 text-xs ${activeLang === "hi" ? "font-hindi" : ""}`}
                      />
                    </div>

                    <div>
                      <Label className="text-xs font-semibold">
                        {activeLang === "en" ? "Main Body Narrative / Paragraphs (English)" : "मुख्य विवरण / अनुच्छेद (हिन्दी)"}
                      </Label>
                      <Textarea
                        rows={5}
                        value={
                          activeContent?.description ||
                          (Array.isArray(activeContent?.paragraphs) ? activeContent.paragraphs.join("\n\n") : "")
                        }
                        onChange={(e) => {
                          setField("description", e.target.value);
                          // Also keep paragraphs array in sync for mission/vision
                          if (Array.isArray(activeContent?.paragraphs)) {
                            setField(
                              "paragraphs",
                              e.target.value
                                .split("\n\n")
                                .map((p) => p.trim())
                                .filter(Boolean)
                            );
                          }
                        }}
                        placeholder="Enter full section content description..."
                        className={`mt-1 text-xs leading-relaxed ${activeLang === "hi" ? "font-hindi" : ""}`}
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Footer */}
            <SheetFooter className="p-4 border-t border-border/50 sticky bottom-0 bg-background/95 backdrop-blur z-10 flex flex-row items-center justify-between sm:justify-between">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setIsDrawerOpen(false)}
                disabled={saving}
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
                  disabled={saving}
                  className="text-xs"
                >
                  <Save className="w-3.5 h-3.5 mr-1" />
                  Save Draft
                </Button>

                <Button
                  type="submit"
                  size="sm"
                  disabled={saving}
                  className="text-xs bg-primary text-primary-foreground font-semibold px-4"
                >
                  {saving ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />
                      Saving &amp; Syncing...
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5 mr-1.5" />
                      Save &amp; Sync Section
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
