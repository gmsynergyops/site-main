"use client";

import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
} from "@/components/ui/card";
import { toast } from "sonner";
import { ImageWithFallback } from "@shared/components/ImageWithFallback";
import {
  Loader2,
  RefreshCw,
  ExternalLink,
  Database,
  FileJson,
  Languages,
  GraduationCap,
  Pencil,
} from "lucide-react";
import {
  PatientEducationFormSheet,
} from "@features/health-library/components/admin/PatientEducationForm";
import {
  PAGE_CONFIG,
  patientEducationLiveHref,
  toEditablePatientEducation,
  isPatientEducationIconKey,
  type PatientEducationFormValues,
  type PatientEducationPageKey,
  type PatientEducationLocale,
  type PageValueOf,
} from "@features/health-library/lib/patient-education-schema";

type SourceKind = "db" | "json" | null;

interface ApiGetResponse {
  success?: boolean;
  source?: SourceKind;
  en?: PatientEducationFormValues;
  hi?: PatientEducationFormValues;
  error?: string;
}

const PAGE_ORDER: PatientEducationPageKey[] = [
  "cancerPrevention",
  "diagnosisAndStaging",
  "nutritionAndWellness",
  "treatmentOptions",
];

function sectionItems(page: PageValueOf<PatientEducationPageKey>) {
  if ("tipsSection" in page) return page.tipsSection.tips;
  if ("stagesSection" in page) return page.stagesSection.stages;
  return page.treatmentsSection.treatments;
}

export default function PatientEducationAdminPage() {
  const [enData, setEnData] = useState<PatientEducationFormValues | null>(null);
  const [hiData, setHiData] = useState<PatientEducationFormValues | null>(null);
  const [source, setSource] = useState<SourceKind>(null);
  const [locale, setLocale] = useState<PatientEducationLocale>("en");
  const [loading, setLoading] = useState(true);

  const [sheetOpen, setSheetOpen] = useState(false);
  const [formPageKey, setFormPageKey] = useState<PatientEducationPageKey>("cancerPrevention");
  const [saving, setSaving] = useState(false);

  const loadData = useCallback(async (silent = false) => {
    if (!silent) {
      await Promise.resolve();
      setLoading(true);
    }
    try {
      const res = await fetch("/api/admin/patient-education");
      const data: ApiGetResponse = await res.json();
      if (!res.ok || data.error) {
        toast.error(data.error || "Failed to load patient education data");
        return;
      }
      setEnData(data.en ? toEditablePatientEducation(data.en) : null);
      setHiData(data.hi ? toEditablePatientEducation(data.hi) : null);
      setSource(data.source ?? null);
    } catch {
      toast.error("Network error while loading patient education data");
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

  const openEdit = (pageKey: PatientEducationPageKey) => {
    setFormPageKey(pageKey);
    setSheetOpen(true);
  };

  const handleSave = async (
    pageKey: PatientEducationPageKey,
    value: PageValueOf<PatientEducationPageKey>
  ): Promise<boolean> => {
    setSaving(true);
    try {
      const current = locale === "en" ? enData : hiData;
      const merged = toEditablePatientEducation(
        current ? { ...current, [pageKey]: value } : { [pageKey]: value }
      );
      const res = await fetch("/api/admin/patient-education", {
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
      toast.success(`${PAGE_CONFIG[pageKey].label} updated in ${locale.toUpperCase()}`);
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
            <GraduationCap className="h-6 w-6 text-primary" /> Patient Education
          </h1>
          <p className="text-sm text-muted-foreground">
            Manage the four Health Library knowledge pages (Prevention, Diagnosis &amp; Staging,
            Nutrition, Treatments). Data is stored in MongoDB and served to the live pages
            automatically.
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
          {(["en", "hi"] as PatientEducationLocale[]).map((l) => (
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
      </div>

      {/* ------------------------------- Cards ------------------------------ */}
      {loading ? (
        <div className="grid gap-4 md:grid-cols-2">
          {PAGE_ORDER.map((key) => (
            <Card key={key}>
              <CardContent className="p-0">
                <div className="h-40 rounded-t-lg bg-muted animate-pulse" />
                <div className="p-5 space-y-3">
                  <div className="h-4 w-3/4 rounded bg-muted animate-pulse" />
                  <div className="h-3 w-1/2 rounded bg-muted animate-pulse" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {PAGE_ORDER.map((pageKey) => {
            const config = PAGE_CONFIG[pageKey];
            const page = activeData
              ? ((activeData as unknown as Record<string, unknown>)[pageKey] as
                  | PageValueOf<PatientEducationPageKey>
                  | undefined)
              : undefined;
            const banner = page?.hero?.banner || "";
            const itemCount = page ? sectionItems(page).length : 0;
            const invalidIcons = page
              ? sectionItems(page).filter(
                  (item) =>
                    item.iconKey && !isPatientEducationIconKey(item.iconKey)
                ).length
              : 0;
            return (
              <Card key={pageKey} className="flex flex-col overflow-hidden">
                <div className="relative h-40 bg-muted shrink-0">
                  {banner ? (
                    <ImageWithFallback
                      src={banner}
                      fallbackSrc="/fallback-image.webp"
                      alt={page?.hero?.title || config.label}
                      className="object-cover"
                      fill
                      sizes="(max-width: 768px) 100vw, 50vw"
                    />
                  ) : (
                    <div className="flex items-center justify-center h-full text-muted-foreground">
                      <GraduationCap className="h-8 w-8" />
                    </div>
                  )}
                  <div className="absolute top-2 right-2">
                    <Badge variant="outline" className="text-[10px] bg-background/80 uppercase">
                      {locale}
                    </Badge>
                  </div>
                </div>
                <CardContent className="pt-4 pb-4 flex-1 flex flex-col gap-3">
                  <div>
                    <h3 className="font-semibold">{config.label}</h3>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {page?.hero?.title || "No hero title yet"}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-1">
                    <Badge variant="secondary" className="text-[10px]">
                      {config.itemsLabel}: {itemCount}
                    </Badge>
                    {invalidIcons > 0 && (
                      <Badge variant="destructive" className="text-[10px]">
                        {invalidIcons} invalid icon{invalidIcons === 1 ? "" : "s"}
                      </Badge>
                    )}
                    <Badge variant="outline" className="text-[10px]">
                      /{config.liveSlug}
                    </Badge>
                  </div>
                  <div className="mt-auto flex items-center gap-2 pt-2 border-t">
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1"
                      onClick={() => openEdit(pageKey)}
                      disabled={!page}
                    >
                      <Pencil className="h-3.5 w-3.5 mr-1" /> Edit Page
                    </Button>
                    <a
                      href={patientEducationLiveHref(pageKey, locale)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center rounded-md border px-2 h-8 text-sm hover:bg-muted"
                      title="Open live page"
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
      <PatientEducationFormSheet
        open={sheetOpen}
        onOpenChange={setSheetOpen}
        pageKey={formPageKey}
        locale={locale}
        initialData={
          sheetOpen && activeData
            ? ((activeData as unknown as Record<string, unknown>)[formPageKey] as Record<string, unknown>)
            : null
        }
        saving={saving}
        onSubmit={handleSave}
      />
    </div>
  );
}
