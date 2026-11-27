"use client";

import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { toast } from "sonner";
import {
  Loader2,
  RefreshCw,
  ExternalLink,
  Database,
  FileJson,
  Languages,
  CircleHelp,
  Pencil,
} from "lucide-react";
import { FaqsFormSheet } from "@features/health-library/components/admin/FaqsForm";
import {
  FAQ_CATEGORY_CONFIG,
  FAQ_CATEGORY_KEYS,
  faqsLiveHref,
  faqCategoryHref,
  toEditableFaqs,
  type FaqsFormValues,
  type FaqCategory,
  type FaqCategoryKey,
  type FaqLocale,
} from "@features/health-library/lib/faqs-schema";

type SourceKind = "db" | "json" | null;

interface ApiGetResponse {
  success?: boolean;
  source?: SourceKind;
  en?: FaqsFormValues;
  hi?: FaqsFormValues;
  error?: string;
}

export default function FaqsAdminPage() {
  const [enData, setEnData] = useState<FaqsFormValues | null>(null);
  const [hiData, setHiData] = useState<FaqsFormValues | null>(null);
  const [source, setSource] = useState<SourceKind>(null);
  const [locale, setLocale] = useState<FaqLocale>("en");
  const [loading, setLoading] = useState(true);

  const [sheetOpen, setSheetOpen] = useState(false);
  const [formCategoryKey, setFormCategoryKey] = useState<FaqCategoryKey>("general");
  const [saving, setSaving] = useState(false);

  const loadData = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const res = await fetch("/api/admin/faqs");
      const data: ApiGetResponse = await res.json();
      if (!res.ok || data.error) {
        toast.error(data.error || "Failed to load FAQs data");
        return;
      }
      setEnData(data.en ? toEditableFaqs(data.en) : null);
      setHiData(data.hi ? toEditableFaqs(data.hi) : null);
      setSource(data.source ?? null);
    } catch {
      toast.error("Network error while loading FAQs data");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void (async () => {
      await loadData();
    })();
  }, [loadData]);

  const activeData = locale === "en" ? enData : hiData;

  const openEdit = (categoryKey: FaqCategoryKey) => {
    setFormCategoryKey(categoryKey);
    setSheetOpen(true);
  };

  const handleSave = async (
    categoryKey: FaqCategoryKey,
    value: FaqCategory
  ): Promise<boolean> => {
    setSaving(true);
    try {
      const current = locale === "en" ? enData : hiData;
      const merged = toEditableFaqs(
        current ? { ...current, [categoryKey]: value } : { [categoryKey]: value }
      );
      const res = await fetch("/api/admin/faqs", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ locale, data: merged }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        if (Array.isArray(data.issues) && data.issues.length > 0) {
          const detail = data.issues
            .map((i: { path: string; message: string }) => `${i.path}: ${i.message}`)
            .join(", ");
          toast.error(`Validation failed — ${detail}`);
        } else {
          toast.error(data.error || "Save failed");
        }
        return false;
      }
      if (data.created) {
        toast.info("MongoDB document seeded from the static JSON backup");
      }
      toast.success(`${FAQ_CATEGORY_CONFIG[categoryKey].label} updated in ${locale.toUpperCase()}`);
      await loadData(true);
      return true;
    } catch {
      toast.error("Network error while saving");
      return false;
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="p-6 space-y-6">
      {/* ------------------------------ Header ------------------------------ */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <CircleHelp className="h-6 w-6 text-primary" /> FAQs
          </h1>
          <p className="text-sm text-muted-foreground">
            Manage the four question categories of the Health Library FAQ page
            (General, Before You Visit, During Treatment, After Treatment). Data is
            stored in MongoDB and served to the live page automatically.
          </p>
        </div>
        <div className="flex items-center gap-2">
          {source === "db" ? (
            <Badge variant="outline" className="gap-1">
              <Database className="h-3 w-3" /> MongoDB
            </Badge>
          ) : source === "json" ? (
            <Badge variant="outline" className="gap-1 text-amber-600 border-amber-300">
              <FileJson className="h-3 w-3" /> JSON fallback — saving seeds the DB
            </Badge>
          ) : null}
          <Button variant="outline" size="sm" onClick={() => loadData()} disabled={loading}>
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
            Refresh
          </Button>
        </div>
      </div>

      {/* --------------------------- Locale toggle -------------------------- */}
      <div className="flex items-center gap-3">
        <div className="inline-flex rounded-lg border p-1">
          {(["en", "hi"] as FaqLocale[]).map((l) => (
            <button
              key={l}
              type="button"
              onClick={() => setLocale(l)}
              className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${
                locale === l
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-muted"
              }`}
            >
              {l === "en" ? "English (EN)" : "Hindi (HI)"}
            </button>
          ))}
        </div>
        <Languages className="h-4 w-4 text-muted-foreground" />
        <a
          href={faqsLiveHref(locale)}
          target="_blank"
          rel="noopener noreferrer"
          className="ml-auto inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
        >
          <ExternalLink className="h-3.5 w-3.5" /> Open live page
        </a>
      </div>

      {/* ------------------------------- Cards ------------------------------ */}
      {loading ? (
        <div className="grid gap-4 md:grid-cols-2">
          {FAQ_CATEGORY_KEYS.map((key) => (
            <Card key={key}>
              <CardContent className="p-5 space-y-3">
                <div className="h-4 w-2/3 rounded bg-muted animate-pulse" />
                <div className="h-3 w-1/2 rounded bg-muted animate-pulse" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {FAQ_CATEGORY_KEYS.map((categoryKey) => {
            const config = FAQ_CATEGORY_CONFIG[categoryKey];
            const category = activeData
              ? ((activeData as unknown as Record<string, unknown>)[categoryKey] as
                  | FaqCategory
                  | undefined)
              : undefined;
            const questionCount = category?.questions?.length ?? 0;
            return (
              <Card key={categoryKey} className="flex flex-col">
                <CardContent className="pt-4 pb-4 flex-1 flex flex-col gap-3">
                  <div>
                    <h3 className="font-semibold">{config.label}</h3>
                    <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">
                      {category?.p1 || "No intro paragraph yet"}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-1">
                    <Badge variant="secondary" className="text-[10px]">
                      {questionCount} question{questionCount === 1 ? "" : "s"}
                    </Badge>
                    <Badge variant="outline" className="text-[10px]">
                      #{config.anchor}
                    </Badge>
                    <Badge variant="outline" className="text-[10px] uppercase">
                      {locale}
                    </Badge>
                  </div>
                  <div className="mt-auto flex items-center gap-2 pt-2 border-t">
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1"
                      onClick={() => openEdit(categoryKey)}
                      disabled={!category}
                    >
                      <Pencil className="h-3.5 w-3.5 mr-1" /> Edit Category
                    </Button>
                    <a
                      href={faqCategoryHref(categoryKey, locale)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center rounded-md border px-2 h-8 text-sm hover:bg-muted"
                      title={`Open /faqs#${config.anchor}`}
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* ------------------------------- Sheet ------------------------------ */}
      <FaqsFormSheet
        open={sheetOpen}
        onOpenChange={setSheetOpen}
        categoryKey={formCategoryKey}
        locale={locale}
        initialData={
          sheetOpen && activeData
            ? ((activeData as unknown as Record<string, unknown>)[formCategoryKey] as Record<string, unknown>)
            : null
        }
        saving={saving}
        onSubmit={handleSave}
      />
    </div>
  );
}
