"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
} from "@/components/ui/card";
import { toast } from "sonner";
import { ConfirmDialog } from "@shared/components/admin/confirm-dialog";
import { ImageWithFallback } from "@shared/components/ImageWithFallback";
import {
  Plus,
  Pencil,
  Trash2,
  Loader2,
  Search,
  RefreshCw,
  ExternalLink,
  Database,
  FileJson,
  Languages,
  BookOpen,
  Activity,
  Stethoscope,
  HeartPulse,
} from "lucide-react";
import type { CancerTypeData } from "@shared/types";
import {
  CancerTypeFormSheet,
} from "@features/health-library/components/admin/CancerTypeForm";
import type { CancerTypeFormValues, LocaleKey } from "@features/health-library/lib/cancer-types-schema";

type SourceKind = "db" | "json" | null;

interface ApiListResponse {
  success?: boolean;
  source?: SourceKind;
  en?: CancerTypeData[];
  hi?: CancerTypeData[];
  error?: string;
}

/** Section completeness summary shown on each card. */
function summarize(t: CancerTypeData) {
  return [
    { label: "paragraphs", count: t.overviewSection?.paragraphs?.length ?? 0 },
    { label: "symptoms", count: t.symptomsSection?.symptoms?.length ?? 0 },
    { label: "tests", count: t.diagnosisSection?.diagnosis?.length ?? 0 },
    { label: "treatments", count: t.treatementOptionsSection?.options?.length ?? 0 },
    {
      label: "stages",
      count: t.prognosisSection?.table
        ? t.prognosisSection.table.rows.length
        : 0,
    },
  ];
}

export default function CancerTypesAdminPage() {
  const [enTypes, setEnTypes] = useState<CancerTypeData[]>([]);
  const [hiTypes, setHiTypes] = useState<CancerTypeData[]>([]);
  const [source, setSource] = useState<SourceKind>(null);
  const [locale, setLocale] = useState<LocaleKey>("en");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  // Sheet state
  const [formOpen, setFormOpen] = useState(false);
  const [formMode, setFormMode] = useState<"create" | "edit">("create");
  const [editingItem, setEditingItem] = useState<CancerTypeData | null>(null);
  const [originalSlug, setOriginalSlug] = useState<string>("");
  const [saving, setSaving] = useState(false);

  // Delete state
  const [deleteSlug, setDeleteSlug] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadCancerTypes = useCallback(async (silent = false) => {
    if (!silent) {
      // Defer the loading toggle to a microtask so the initial-load effect
      // never mutates state synchronously during render (react-hooks lint).
      await Promise.resolve();
      setLoading(true);
    }
    try {
      const res = await fetch("/api/admin/cancer-types");
      const data: ApiListResponse = await res.json();
      if (!res.ok || data.error) {
        toast.error(data.error || "Failed to load cancer types");
        return;
      }
      setEnTypes(Array.isArray(data.en) ? data.en : []);
      setHiTypes(Array.isArray(data.hi) ? data.hi : []);
      setSource(data.source ?? null);
    } catch {
      toast.error("Network error while loading cancer types");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void (async () => {
      await loadCancerTypes();
    })();
  }, [loadCancerTypes]);

  const activeList = locale === "en" ? enTypes : hiTypes;
  const otherList = locale === "en" ? hiTypes : enTypes;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return activeList;
    return activeList.filter(
      (t) =>
        (t.heroSection?.title || "").toLowerCase().includes(q) ||
        (t.typeName || "").toLowerCase().includes(q) ||
        (t.slug || "").toLowerCase().includes(q) ||
        (t.key || "").toLowerCase().includes(q)
    );
  }, [activeList, search]);

  const missingOtherLocale = useMemo(
    () => activeList.filter((t) => !otherList.some((o) => o.slug === t.slug)),
    [activeList, otherList]
  );

  const openCreate = () => {
    setFormMode("create");
    setEditingItem(null);
    setOriginalSlug("");
    setFormOpen(true);
  };

  const openEdit = (item: CancerTypeData) => {
    setFormMode("edit");
    setEditingItem(item);
    setOriginalSlug(item.slug || item.typeName);
    setFormOpen(true);
  };

  const handleSave = async (
    values: CancerTypeFormValues,
    original?: string
  ): Promise<boolean> => {
    setSaving(true);
    try {
      const res = await fetch("/api/admin/cancer-types", {
        method: formMode === "create" ? "POST" : "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          locale,
          originalSlug: original,
          data: values,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        if (Array.isArray(data.issues) && data.issues.length > 0) {
          const detail = data.issues.map((i: { path: string; message: string }) => `${i.path}: ${i.message}`).join(", ");
          toast.error(`Validation failed — ${detail}`);
        } else {
          toast.error(data.error || "Save failed");
        }
        return false;
      }
      if (data.created) {
        toast.info("MongoDB document seeded from the static JSON backup");
      }
      toast.success(
        formMode === "create"
          ? `Cancer type added to ${locale.toUpperCase()}`
          : `Cancer type updated in ${locale.toUpperCase()}`
      );
      await loadCancerTypes(true);
      return true;
    } catch {
      toast.error("Network error while saving");
      return false;
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteSlug) return;
    setDeleting(true);
    try {
      const res = await fetch(
        `/api/admin/cancer-types?slug=${encodeURIComponent(deleteSlug)}&locale=${locale}`,
        { method: "DELETE" }
      );
      const data = await res.json();
      if (!res.ok || !data.success) {
        toast.error(data.error || "Delete failed");
        return;
      }
      toast.success(`Cancer type removed from ${locale.toUpperCase()}`);
      setDeleteSlug(null);
      await loadCancerTypes(true);
    } catch {
      toast.error("Network error while deleting");
    } finally {
      setDeleting(false);
    }
  };

  const pendingDelete = deleteSlug
    ? activeList.find((t) => t.slug === deleteSlug || t.typeName === deleteSlug)
    : null;

  return (
    <div className="p-6 space-y-6">
      {/* ------------------------------ Header ------------------------------ */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <BookOpen className="h-6 w-6 text-primary" /> Cancer Types Encyclopedia
          </h1>
          <p className="text-sm text-muted-foreground">
            Manage the encyclopedia entries rendered at /health-library/types-of-cancer. Data is
            stored in MongoDB and served to the live site automatically.
          </p>
        </div>
        <div className="flex items-center gap-2">
          {source === "db" ? (
            <Badge variant="outline" className="gap-1">
              <Database className="h-3 w-3" /> MongoDB
            </Badge>
          ) : source === "json" ? (
            <Badge variant="outline" className="gap-1 text-amber-600 border-amber-300">
              <FileJson className="h-3 w-3" /> JSON fallback — saves will seed the DB
            </Badge>
          ) : null}
          <Button variant="outline" size="sm" onClick={() => loadCancerTypes()} disabled={loading}>
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
            Refresh
          </Button>
          <Button onClick={openCreate}>
            <Plus className="h-4 w-4 mr-1" /> Add Cancer Type
          </Button>
        </div>
      </div>

      {/* ------------------------------ Stats ------------------------------- */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardContent className="pt-6 flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-blue-50 flex items-center justify-center">
              <BookOpen className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <p className="text-2xl font-bold">{enTypes.length}</p>
              <p className="text-xs text-muted-foreground">Types (EN)</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6 flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-purple-50 flex items-center justify-center">
              <Languages className="h-5 w-5 text-purple-600" />
            </div>
            <div>
              <p className="text-2xl font-bold">{hiTypes.length}</p>
              <p className="text-xs text-muted-foreground">Types (HI)</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6 flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-amber-50 flex items-center justify-center">
              <Activity className="h-5 w-5 text-amber-600" />
            </div>
            <div>
              <p className="text-2xl font-bold">{missingOtherLocale.length}</p>
              <p className="text-xs text-muted-foreground">
                Missing in {locale === "en" ? "HI" : "EN"}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* --------------------------- Locale + search ------------------------- */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <div className="inline-flex rounded-lg border p-1">
          {(["en", "hi"] as LocaleKey[]).map((l) => (
            <button
              key={l}
              type="button"
              onClick={() => setLocale(l)}
              className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${
                locale === l ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted"
              }`}
            >
              {l === "en" ? "English (EN)" : "Hindi (HI)"}
            </button>
          ))}
        </div>
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            className="pl-9"
            placeholder={`Search ${locale.toUpperCase()} types…`}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <p className="text-sm text-muted-foreground">
          {filtered.length} of {activeList.length} shown
        </p>
      </div>

      {/* ------------------------------- List -------------------------------- */}
      {loading ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Card key={i}>
              <CardContent className="pt-6 space-y-3">
                <div className="h-32 rounded-lg bg-muted animate-pulse" />
                <div className="h-4 w-3/4 rounded bg-muted animate-pulse" />
                <div className="h-3 w-1/2 rounded bg-muted animate-pulse" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <Card>
          <CardContent className="py-16 text-center space-y-2">
            <HeartPulse className="h-10 w-10 mx-auto text-muted-foreground" />
            <p className="font-medium">No cancer types {search ? "match your search" : `in ${locale.toUpperCase()} yet`}</p>
            <Button variant="outline" size="sm" onClick={openCreate}>
              <Plus className="h-4 w-4 mr-1" /> Add the first one
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((item) => {
            const thumb =
              item.heroSection?.Image ||
              item.overviewSection?.Image ||
              item.diagnosisSection?.Image ||
              "";
            const existsOther = otherList.some((o) => o.slug === item.slug);
            const liveHref = `/${locale}/health-library/${item.typeName || item.slug}`;
            return (
              <Card key={`${item.slug}-${item.typeName}`} className="flex flex-col overflow-hidden">
                <div className="relative h-36 bg-muted">
                  {thumb ? (
                    <ImageWithFallback
                      src={thumb}
                      fallbackSrc="/fallback-image.webp"
                      alt={item.heroSection?.title || item.typeName}
                      className="object-cover"
                      fill
                    />
                  ) : (
                    <div className="flex items-center justify-center h-full text-muted-foreground">
                      <ImageIconFallback />
                    </div>
                  )}
                  <div className="absolute top-2 left-2 flex gap-1">
                    <Badge variant="secondary" className="text-[10px] uppercase">
                      {item.slug || item.typeName}
                    </Badge>
                  </div>
                  <div className="absolute top-2 right-2">
                    {existsOther ? (
                      <Badge variant="outline" className="text-[10px] bg-background/80">
                        ✓ {locale === "en" ? "HI" : "EN"} synced
                      </Badge>
                    ) : (
                      <Badge variant="outline" className="text-[10px] bg-background/80 text-amber-600 border-amber-300">
                        not in {locale === "en" ? "HI" : "EN"}
                      </Badge>
                    )}
                  </div>
                </div>
                <CardContent className="pt-4 pb-4 flex-1 flex flex-col gap-3">
                  <div>
                    <h3 className="font-semibold leading-snug">
                      {item.heroSection?.title || item.typeName}
                    </h3>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      key: {item.key || "—"} · slug: {item.slug || item.typeName}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {summarize(item).map((s) => (
                      <Badge
                        key={s.label}
                        variant={s.count > 0 ? "secondary" : "destructive"}
                        className="text-[10px]"
                      >
                        {s.label}: {s.count}
                      </Badge>
                    ))}
                    {item.prognosisSection?.table ? (
                      <Badge variant="secondary" className="text-[10px]">
                        table ✓
                      </Badge>
                    ) : (
                      <Badge variant="destructive" className="text-[10px]">
                        table ✗
                      </Badge>
                    )}
                  </div>
                  <div className="mt-auto flex items-center gap-2 pt-2 border-t">
                    <Button variant="outline" size="sm" className="flex-1" onClick={() => openEdit(item)}>
                      <Pencil className="h-3.5 w-3.5 mr-1" /> Edit
                    </Button>
                    <a
                      href={liveHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center rounded-md border px-2 h-8 text-sm hover:bg-muted"
                      title="Open live page"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                    <Button
                      variant="outline"
                      size="sm"
                      className="text-red-500 hover:text-red-600 hover:bg-red-50"
                      onClick={() => setDeleteSlug(item.slug || item.typeName)}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* ------------------------------- Sheet ------------------------------- */}
      <CancerTypeFormSheet
        open={formOpen}
        onOpenChange={setFormOpen}
        mode={formMode}
        locale={locale}
        initialData={formMode === "edit" ? editingItem : null}
        originalSlug={originalSlug}
        saving={saving}
        onSubmit={handleSave}
      />

      {/* --------------------------- Delete confirm -------------------------- */}
      <ConfirmDialog
        open={Boolean(deleteSlug)}
        onOpenChange={(open) => {
          if (!open) setDeleteSlug(null);
        }}
        title="Delete cancer type?"
        description={
          <>
            This will permanently remove{" "}
            <span className="font-semibold">{pendingDelete?.heroSection?.title || deleteSlug}</span> from
            the {locale.toUpperCase()} locale. The live page{" "}
            <span className="font-mono text-xs">/health-library/types-of-cancer/{deleteSlug}</span> will
            stop being served.
          </>
        }
        confirmLabel="Delete"
        variant="destructive"
        loading={deleting}
        onConfirm={handleDelete}
      />
    </div>
  );
}

function ImageIconFallback() {
  return <Stethoscope className="h-8 w-8" />;
}
