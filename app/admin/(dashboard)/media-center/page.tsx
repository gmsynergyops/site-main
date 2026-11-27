"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Clock,
  ExternalLink,
  Eye,
  FileText,
  Image as ImageIcon,
  Languages,
  Loader2,
  MapPin,
  Newspaper,
  Pencil,
  Plus,
  RefreshCw,
  RotateCcw,
  Save,
  Search,
  Sliders,
  Sparkles,
  Star,
  Trash2,
  Tv,
  User,
  Video,
} from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import ImageKitUploader from "@features/media/components/admin/ImageKitUploader";
import { resolveVideoThumbnail } from "@features/media-center/lib/video-thumbnail";
import { cn } from "@shared/lib/utils";

/* -------------------------------------------------------------------------- */
/* Constants & types                                                          */
/* -------------------------------------------------------------------------- */

type MediaSection = "news" | "press" | "gallery";
type PressType = "innovation" | "partnership" | "award" | "research" | "community";
type GalleryCategory =
  | "Facilities & Infrastructure"
  | "Advanced Medical Tech"
  | "Events & Camps"
  | "Doctors & Surgeries"
  | "Community Outreach"
  | "Patient Care";

interface MediaItem {
  _id?: string;
  section: MediaSection;
  itemId: string;
  titleEn: string;
  titleHi: string;
  date: string;
  order: number;
  featured: boolean;
  isActive: boolean;
  channelEn?: string;
  channelHi?: string;
  thumbnail?: string;
  videoUrl?: string;
  duration?: string;
  summaryEn?: string;
  summaryHi?: string;
  tagEn?: string;
  tagHi?: string;
  pressType?: PressType;
  contentEn?: string;
  contentHi?: string;
  image?: string;
  authorEn?: string;
  authorHi?: string;
  locationEn?: string;
  locationHi?: string;
  pdfUrl?: string;
  keyHighlightsEn?: string[];
  keyHighlightsHi?: string[];
  category?: GalleryCategory;
  mediaType?: "image" | "video";
  src?: string;
  descriptionEn?: string;
  descriptionHi?: string;
}

type FormState = Omit<MediaItem, "keyHighlightsEn" | "keyHighlightsHi"> & {
  keyHighlightsEn: string;
  keyHighlightsHi: string;
};

interface Stats {
  totalNews: number;
  totalPress: number;
  totalGallery: number;
  totalFeatured: number;
}

const DRAFT_STORAGE_KEY = "admin_media_center_draft_v2";

const SECTION_META: Record<
  MediaSection,
  {
    label: string;
    singular: string;
    description: string;
    icon: typeof Tv;
    tint: string;
    solid: string;
  }
> = {
  news: {
    label: "Synergy in the News",
    singular: "News Broadcast",
    description: "TV coverage, interviews and newsroom features.",
    icon: Tv,
    tint: "bg-sky-500/10 text-sky-600 dark:text-sky-400 border-sky-500/20",
    solid: "bg-sky-500",
  },
  press: {
    label: "Press Releases",
    singular: "Press Release",
    description: "Official announcements and media statements.",
    icon: Newspaper,
    tint: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20",
    solid: "bg-emerald-500",
  },
  gallery: {
    label: "Media Gallery",
    singular: "Gallery Item",
    description: "Photos and videos from events, facilities and care.",
    icon: ImageIcon,
    tint: "bg-violet-500/10 text-violet-600 dark:text-violet-400 border-violet-500/20",
    solid: "bg-violet-500",
  },
};

const PRESS_TYPES: { value: PressType; label: string; tint: string }[] = [
  { value: "innovation", label: "Innovation", tint: "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/20" },
  { value: "partnership", label: "Partnership", tint: "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20" },
  { value: "award", label: "Award", tint: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20" },
  { value: "research", label: "Research", tint: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20" },
  { value: "community", label: "Community", tint: "bg-pink-500/10 text-pink-600 dark:text-pink-400 border-pink-500/20" },
];

const GALLERY_CATEGORIES: GalleryCategory[] = [
  "Facilities & Infrastructure",
  "Advanced Medical Tech",
  "Events & Camps",
  "Doctors & Surgeries",
  "Community Outreach",
  "Patient Care",
];

const DEFAULT_AUTHOR_EN = "Synergy Media & Communications Desk";
const DEFAULT_AUTHOR_HI = "सिनर्जी मीडिया एवं संचार डेस्क";
const DEFAULT_LOCATION_EN = "Gorakhpur, Uttar Pradesh";
const DEFAULT_LOCATION_HI = "गोरखपुर, उत्तर प्रदेश";

const today = () => new Date().toISOString().split("T")[0];

function emptyForm(section: MediaSection, order = 1): FormState {
  return {
    section,
    itemId: "",
    titleEn: "",
    titleHi: "",
    date: today(),
    order,
    featured: false,
    isActive: true,
    channelEn: "",
    channelHi: "",
    thumbnail: "",
    videoUrl: "",
    duration: "",
    summaryEn: "",
    summaryHi: "",
    tagEn: section === "news" ? "Clinical Excellence" : "",
    tagHi: section === "news" ? "चिकित्सा उत्कृष्टता" : "",
    pressType: "innovation",
    contentEn: "",
    contentHi: "",
    image: "",
    authorEn: DEFAULT_AUTHOR_EN,
    authorHi: DEFAULT_AUTHOR_HI,
    locationEn: DEFAULT_LOCATION_EN,
    locationHi: DEFAULT_LOCATION_HI,
    pdfUrl: "",
    keyHighlightsEn: "",
    keyHighlightsHi: "",
    category: "Facilities & Infrastructure",
    mediaType: "image",
    src: "",
    descriptionEn: "",
    descriptionHi: "",
  };
}

function toFormState(item: MediaItem): FormState {
  return {
    ...item,
    keyHighlightsEn: Array.isArray(item.keyHighlightsEn) ? item.keyHighlightsEn.join("\n") : "",
    keyHighlightsHi: Array.isArray(item.keyHighlightsHi) ? item.keyHighlightsHi.join("\n") : "",
  };
}

function splitLines(value: string): string[] {
  return value
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
}

function formatDate(value?: string): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : "Something went wrong. Please try again.";
}

/* -------------------------------------------------------------------------- */
/* Small presentation helpers                                                 */
/* -------------------------------------------------------------------------- */

function SectionBadge({ section }: { section: MediaSection }) {
  const meta = SECTION_META[section];
  const Icon = meta.icon;
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium", meta.tint)}>
      <Icon className="size-3" />
      {meta.label}
    </span>
  );
}

function PressTypeBadge({ type }: { type?: PressType }) {
  const option = PRESS_TYPES.find((item) => item.value === type) ?? PRESS_TYPES[0];
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide", option.tint)}>
      {option.label}
    </span>
  );
}

function PublishedControl({
  item,
  onToggle,
  compact = false,
}: {
  item: MediaItem;
  onToggle: () => void;
  compact?: boolean;
}) {
  return (
    <div className="flex items-center gap-2">
      <Switch
        checked={item.isActive}
        onCheckedChange={onToggle}
        aria-label={`Toggle publication status for ${item.titleEn}`}
        className="data-[state=checked]:bg-emerald-500"
      />
      <span
        className={cn(
          "inline-flex items-center gap-1 font-medium",
          compact ? "text-[10px]" : "text-[11px]",
          item.isActive ? "text-emerald-600 dark:text-emerald-400" : "text-muted-foreground"
        )}
      >
        <span className={cn("size-1.5 rounded-full", item.isActive ? "bg-emerald-500" : "bg-muted-foreground/60")} />
        {item.isActive ? "Published" : "Draft"}
      </span>
    </div>
  );
}

function FeaturedButton({ item, onToggle }: { item: MediaItem; onToggle: () => void }) {
  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      onClick={onToggle}
      title={item.featured ? "Remove featured status" : "Mark as featured"}
      aria-label={item.featured ? "Remove featured status" : "Mark as featured"}
      className={cn(
        "size-8 rounded-lg",
        item.featured
          ? "text-amber-500 hover:bg-amber-500/10 hover:text-amber-600"
          : "text-muted-foreground hover:bg-muted hover:text-foreground"
      )}
    >
      <Star className={cn("size-3.5", item.featured && "fill-current")} />
    </Button>
  );
}

function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  tint,
  onClick,
}: {
  label: string;
  value: number;
  hint: string;
  icon: typeof Tv;
  tint: string;
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={!onClick}
      className={cn(
        "group relative overflow-hidden rounded-2xl border border-border/60 bg-card/60 p-4 text-left transition-all",
        onClick && "hover:border-primary/30 hover:bg-card hover:shadow-sm active:scale-[0.99]"
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">{label}</p>
          <p className="mt-1 text-2xl font-bold tracking-tight text-foreground">{value}</p>
          <p className="mt-1 text-[11px] text-muted-foreground">{hint}</p>
        </div>
        <div className={cn("rounded-xl border p-2.5", tint)}>
          <Icon className="size-4" />
        </div>
      </div>
    </button>
  );
}

function EmptyState({
  section,
  onAdd,
}: {
  section: MediaSection;
  onAdd: () => void;
}) {
  const meta = SECTION_META[section];
  const Icon = meta.icon;
  return (
    <Card className="rounded-2xl border-dashed bg-card/40">
      <CardContent className="flex flex-col items-center justify-center px-6 py-16 text-center">
        <div className={cn("mb-4 rounded-2xl border p-4", meta.tint)}>
          <Icon className="size-7" />
        </div>
        <h3 className="text-base font-semibold text-foreground">No {meta.label.toLowerCase()} yet</h3>
        <p className="mt-1 max-w-sm text-sm text-muted-foreground">
          {meta.description} Add your first item to publish it to the public site.
        </p>
        <Button onClick={onAdd} className="mt-5">
          <Plus className="mr-2 size-4" />
          Add {meta.singular}
        </Button>
      </CardContent>
    </Card>
  );
}

/* -------------------------------------------------------------------------- */
/* Cards                                                                      */
/* -------------------------------------------------------------------------- */

function NewsCard({
  item,
  onEdit,
  onDelete,
  onToggleActive,
  onToggleFeatured,
}: {
  item: MediaItem;
  onEdit: () => void;
  onDelete: () => void;
  onToggleActive: () => void;
  onToggleFeatured: () => void;
}) {
  return (
    <Card
      className={cn(
        "group flex flex-col overflow-hidden rounded-2xl border bg-card/60 transition-all hover:-translate-y-0.5 hover:shadow-md",
        item.featured ? "border-amber-500/40" : "border-border/60 hover:border-primary/30"
      )}
    >
      <div className="relative aspect-video overflow-hidden bg-muted">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={item.thumbnail || "/fallback-image.webp"}
          alt={item.titleEn}
          className="size-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-black/10" />

        <div className="absolute inset-x-3 top-3 flex items-start justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <Badge className="border-0 bg-black/55 text-[10px] font-medium text-white backdrop-blur-md hover:bg-black/55">
              {item.tagEn || "News"}
            </Badge>
            {item.featured && (
              <Badge className="gap-1 border-0 bg-amber-500 text-[10px] font-semibold text-white hover:bg-amber-500">
                <Star className="size-2.5 fill-current" /> Featured
              </Badge>
            )}
          </div>
          {item.duration && (
            <span className="inline-flex shrink-0 items-center gap-1 rounded-md bg-black/65 px-1.5 py-0.5 font-mono text-[10px] text-white/90 backdrop-blur-md">
              <Clock className="size-2.5" /> {item.duration}
            </span>
          )}
        </div>

        <div className="absolute inset-x-3 bottom-3 flex items-center justify-between gap-2">
          <span className="inline-flex min-w-0 items-center gap-1.5 text-[11px] font-medium text-white/90">
            <Tv className="size-3.5 shrink-0 text-sky-300" />
            <span className="truncate">{item.channelEn || "National Media"}</span>
          </span>
          <span className="shrink-0 rounded-md bg-black/50 px-1.5 py-0.5 text-[10px] text-white/70 backdrop-blur-md">
            #{item.order}
          </span>
        </div>
      </div>

      <CardContent className="flex flex-1 flex-col gap-2.5 p-4">
        <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
          <Calendar className="size-3" />
          {formatDate(item.date)}
        </div>

        <div>
          <h3 className="line-clamp-2 text-sm font-semibold leading-snug text-foreground">{item.titleEn}</h3>
          <p className="mt-1 line-clamp-1 font-hindi text-xs text-muted-foreground">{item.titleHi}</p>
        </div>

        {item.summaryEn && (
          <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">{item.summaryEn}</p>
        )}

        <div className="mt-auto flex items-center justify-between gap-2 border-t border-border/50 pt-3">
          <PublishedControl item={item} onToggle={onToggleActive} compact />
          <div className="flex items-center gap-0.5">
            <FeaturedButton item={item} onToggle={onToggleFeatured} />
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={onEdit}
              title="Edit broadcast"
              aria-label="Edit broadcast"
              className="size-8 rounded-lg"
            >
              <Pencil className="size-3.5" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={onDelete}
              title="Delete broadcast"
              aria-label="Delete broadcast"
              className="size-8 rounded-lg text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
            >
              <Trash2 className="size-3.5" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function PressCard({
  item,
  onEdit,
  onDelete,
  onToggleActive,
  onToggleFeatured,
}: {
  item: MediaItem;
  onEdit: () => void;
  onDelete: () => void;
  onToggleActive: () => void;
  onToggleFeatured: () => void;
}) {
  return (
    <Card
      className={cn(
        "group overflow-hidden rounded-2xl border bg-card/60 transition-all hover:shadow-md",
        item.featured ? "border-amber-500/40 bg-amber-500/[0.02]" : "border-border/60 hover:border-primary/30"
      )}
    >
      <div className="flex flex-col sm:flex-row">
        <div className="relative h-44 w-full shrink-0 overflow-hidden bg-muted sm:h-auto sm:w-52">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={item.image || "/fallback-image.webp"}
            alt={item.titleEn}
            className="size-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
          <div className="absolute inset-x-2 top-2 flex flex-wrap items-center gap-1.5">
            <PressTypeBadge type={item.pressType} />
            {item.featured && (
              <Badge className="gap-1 border-0 bg-amber-500 text-[10px] font-semibold text-white hover:bg-amber-500">
                <Star className="size-2.5 fill-current" /> Featured
              </Badge>
            )}
          </div>
        </div>

        <div className="flex min-w-0 flex-1 flex-col p-4 sm:p-5">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-muted-foreground">
            <span className="inline-flex items-center gap-1">
              <Calendar className="size-3" /> {formatDate(item.date)}
            </span>
            {item.locationEn && (
              <span className="inline-flex items-center gap-1">
                <MapPin className="size-3" /> {item.locationEn}
              </span>
            )}
            {item.authorEn && (
              <span className="inline-flex min-w-0 items-center gap-1">
                <User className="size-3 shrink-0" /> <span className="truncate">{item.authorEn}</span>
              </span>
            )}
          </div>

          <h3 className="mt-2 line-clamp-2 text-sm font-semibold leading-snug text-foreground">{item.titleEn}</h3>
          <p className="mt-1 line-clamp-1 font-hindi text-xs text-muted-foreground">{item.titleHi}</p>

          {item.summaryEn && (
            <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-muted-foreground">{item.summaryEn}</p>
          )}

          {!!item.keyHighlightsEn?.length && (
            <div className="mt-2 flex flex-wrap gap-1.5">
              {item.keyHighlightsEn.slice(0, 3).map((highlight, index) => (
                <span
                  key={`${item.itemId}-highlight-${index}`}
                  className="inline-flex max-w-full items-center gap-1 rounded-md bg-muted px-2 py-0.5 text-[10px] text-muted-foreground"
                >
                  <CheckCircle2 className="size-3 shrink-0 text-emerald-500" />
                  <span className="truncate">{highlight}</span>
                </span>
              ))}
              {item.keyHighlightsEn.length > 3 && (
                <span className="rounded-md bg-muted px-2 py-0.5 text-[10px] text-muted-foreground">
                  +{item.keyHighlightsEn.length - 3}
                </span>
              )}
            </div>
          )}

          <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-border/50 pt-3">
            <PublishedControl item={item} onToggle={onToggleActive} compact />
            <div className="flex items-center gap-0.5">
              <FeaturedButton item={item} onToggle={onToggleFeatured} />
              <Button
                type="button"
                variant="ghost"
                size="sm"
                asChild
                className="h-8 gap-1.5 px-2 text-[11px] text-muted-foreground hover:text-foreground"
              >
                <Link href={`/press-releases/${item.itemId}`} target="_blank" rel="noopener noreferrer">
                  <Eye className="size-3.5" />
                  <span className="hidden sm:inline">View</span>
                </Link>
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={onEdit}
                title="Edit press release"
                aria-label="Edit press release"
                className="size-8 rounded-lg"
              >
                <Pencil className="size-3.5" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={onDelete}
                title="Delete press release"
                aria-label="Delete press release"
                className="size-8 rounded-lg text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
              >
                <Trash2 className="size-3.5" />
              </Button>
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
}

function GalleryCard({
  item,
  onEdit,
  onDelete,
  onToggleActive,
  onToggleFeatured,
}: {
  item: MediaItem;
  onEdit: () => void;
  onDelete: () => void;
  onToggleActive: () => void;
  onToggleFeatured: () => void;
}) {
  return (
    <Card className="group overflow-hidden rounded-2xl border-border/60 bg-card/60 transition-all hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-md">
      <div className="relative aspect-[4/3] overflow-hidden bg-muted">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={item.src || "/fallback-image.webp"}
          alt={item.titleEn}
          className="size-full object-cover transition-transform duration-500 group-hover:scale-[1.05]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/20 opacity-80" />

        <div className="absolute inset-x-2 top-2 flex items-start justify-between gap-1.5">
          <div className="flex flex-col gap-1">
            <span className="inline-flex w-fit items-center gap-1 rounded-md bg-black/55 px-1.5 py-0.5 text-[10px] font-medium text-white backdrop-blur-md">
              {item.mediaType === "video" ? <Video className="size-3" /> : <ImageIcon className="size-3" />}
              {item.mediaType === "video" ? "Video" : "Photo"}
            </span>
            {item.featured && (
              <span className="inline-flex w-fit items-center gap-1 rounded-md bg-amber-500 px-1.5 py-0.5 text-[10px] font-semibold text-white">
                <Star className="size-2.5 fill-current" /> Featured
              </span>
            )}
          </div>

          <div className="flex items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100">
            <Button
              type="button"
              variant="secondary"
              size="icon"
              onClick={onEdit}
              title="Edit gallery item"
              aria-label="Edit gallery item"
              className="size-7 rounded-md bg-black/55 text-white backdrop-blur-md hover:bg-black/75"
            >
              <Pencil className="size-3" />
            </Button>
            <Button
              type="button"
              variant="secondary"
              size="icon"
              onClick={onDelete}
              title="Delete gallery item"
              aria-label="Delete gallery item"
              className="size-7 rounded-md bg-black/55 text-white backdrop-blur-md hover:bg-destructive"
            >
              <Trash2 className="size-3" />
            </Button>
          </div>
        </div>

        <div className="absolute inset-x-2 bottom-2 flex items-end justify-between gap-2">
          <span className="rounded-md bg-black/55 px-1.5 py-0.5 text-[10px] font-medium text-white/90 backdrop-blur-md">
            {item.category}
          </span>
          <button
            type="button"
            onClick={onToggleFeatured}
            title={item.featured ? "Remove featured status" : "Mark as featured"}
            aria-label={item.featured ? "Remove featured status" : "Mark as featured"}
            className={cn(
              "rounded-md bg-black/45 p-1 backdrop-blur-md transition-colors hover:bg-black/70",
              item.featured ? "text-amber-400" : "text-white/70 hover:text-white"
            )}
          >
            <Star className={cn("size-3", item.featured && "fill-current")} />
          </button>
        </div>
      </div>

      <CardContent className="p-3">
        <h3 className="line-clamp-2 text-xs font-semibold leading-snug text-foreground">{item.titleEn}</h3>
        <p className="mt-0.5 line-clamp-1 font-hindi text-[11px] text-muted-foreground">{item.titleHi}</p>
        <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-border/50 pt-2">
          <span className="text-[10px] text-muted-foreground">{formatDate(item.date)}</span>
          <button
            type="button"
            onClick={onToggleActive}
            title="Toggle publication status"
            aria-label="Toggle publication status"
            className={cn(
              "inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 text-[10px] font-medium",
              item.isActive
                ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                : "bg-muted text-muted-foreground"
            )}
          >
            <span className={cn("size-1.5 rounded-full", item.isActive ? "bg-emerald-500" : "bg-muted-foreground/60")} />
            {item.isActive ? "Live" : "Draft"}
          </button>
        </div>
      </CardContent>
    </Card>
  );
}

/* -------------------------------------------------------------------------- */
/* Page                                                                       */
/* -------------------------------------------------------------------------- */

export default function MediaCenterAdminPage() {
  const [items, setItems] = useState<MediaItem[]>([]);
  const [stats, setStats] = useState<Stats>({ totalNews: 0, totalPress: 0, totalGallery: 0, totalFeatured: 0 });
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState<MediaSection>("news");
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");

  const [sheetOpen, setSheetOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<MediaItem | null>(null);
  const [formData, setFormData] = useState<FormState>(() => emptyForm("news"));
  const [langTab, setLangTab] = useState<"en" | "hi">("en");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [hasDraft, setHasDraft] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<MediaItem | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const loadItems = useCallback(async (background = false) => {
    if (background) setRefreshing(true);
    else setLoading(true);

    try {
      const response = await fetch("/api/admin/media-center?section=all");
      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || "Failed to load media center content.");
      }

      setItems(Array.isArray(data.items) ? data.items : []);
      if (data.stats) setStats(data.stats);
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void loadItems();

    if (typeof window !== "undefined") {
      const tab = new URLSearchParams(window.location.search).get("tab");
      if (tab === "news" || tab === "press" || tab === "gallery") {
        setActiveTab(tab);
      }
    }
  }, [loadItems]);

  useEffect(() => {
    try {
      setHasDraft(Boolean(localStorage.getItem(DRAFT_STORAGE_KEY)));
    } catch {
      setHasDraft(false);
    }
  }, []);

  const filteredItems = useMemo(() => {
    const query = search.trim().toLowerCase();

    return items
      .filter((item) => item.section === activeTab)
      .filter((item) => {
        if (categoryFilter === "all") return true;
        if (activeTab === "gallery") return item.category === categoryFilter;
        if (activeTab === "press") return item.pressType === categoryFilter;
        return true;
      })
      .filter((item) => {
        if (!query) return true;
        return [
          item.itemId,
          item.titleEn,
          item.titleHi,
          item.channelEn,
          item.channelHi,
          item.tagEn,
          item.tagHi,
          item.summaryEn,
          item.summaryHi,
          item.authorEn,
          item.authorHi,
          item.locationEn,
          item.locationHi,
          item.category,
        ]
          .filter(Boolean)
          .some((value) => String(value).toLowerCase().includes(query));
      })
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  }, [items, activeTab, categoryFilter, search]);

  const sectionCount = (section: MediaSection) =>
    section === "news" ? stats.totalNews : section === "press" ? stats.totalPress : stats.totalGallery;

  const openNew = (section: MediaSection = activeTab) => {
    const nextOrder = items.filter((item) => item.section === section).length + 1;
    setEditingItem(null);
    setFormData(emptyForm(section, nextOrder));
    setLangTab("en");
    setSheetOpen(true);
  };

  const openEdit = (item: MediaItem) => {
    setEditingItem(item);
    setFormData(toFormState(item));
    setLangTab("en");
    setSheetOpen(true);
  };

  const updateField = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setFormData((current) => ({ ...current, [key]: value }));
  };

  const saveDraft = () => {
    try {
      localStorage.setItem(
        DRAFT_STORAGE_KEY,
        JSON.stringify({
          data: formData,
          editingId: editingItem?._id ?? null,
          timestamp: new Date().toISOString(),
        })
      );
      setHasDraft(true);
      toast.success("Draft saved in this browser.");
    } catch {
      toast.error("Could not save the draft in this browser.");
    }
  };

  const restoreDraft = () => {
    try {
      const saved = localStorage.getItem(DRAFT_STORAGE_KEY);
      if (!saved) return;

      const parsed = JSON.parse(saved) as {
        data?: Partial<FormState>;
        editingId?: string | null;
      };

      if (!parsed.data) {
        toast.error("The saved draft is not readable.");
        return;
      }

      const original = parsed.editingId ? items.find((item) => item._id === parsed.editingId) ?? null : null;
      const section = (parsed.data.section as MediaSection) || original?.section || "news";

      setEditingItem(original);
      setFormData({ ...emptyForm(section), ...parsed.data, section });
      setLangTab("en");
      setSheetOpen(true);
      toast.info("Draft restored.");
    } catch {
      toast.error("Could not restore the saved draft.");
    }
  };

  const discardDraft = () => {
    localStorage.removeItem(DRAFT_STORAGE_KEY);
    setHasDraft(false);
    toast.info("Draft discarded.");
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!formData.titleEn.trim() || !formData.titleHi.trim()) {
      toast.error("Add the title in both English and Hindi before publishing.");
      setLangTab(formData.titleEn.trim() ? "hi" : "en");
      return;
    }

    const resolvedNewsThumbnail =
      formData.section === "news"
        ? resolveVideoThumbnail(formData.thumbnail, formData.videoUrl)
        : formData.thumbnail;

    if (formData.section === "news" && !resolvedNewsThumbnail && !formData.videoUrl?.trim()) {
      toast.error("Provide a thumbnail image or upload a video for the news broadcast.");
      return;
    }

    if (formData.section === "news" && !resolvedNewsThumbnail) {
      toast.error("For non-ImageKit video URLs, please also provide a thumbnail image.");
      return;
    }

    if (formData.section === "press" && !formData.image?.trim()) {
      toast.error("A banner image is required for a press release.");
      return;
    }

    if (formData.section === "gallery" && !formData.src?.trim()) {
      toast.error("An image or video URL is required for a gallery item.");
      return;
    }

    setIsSubmitting(true);

    try {
      const payload = {
        ...formData,
        ...(formData.section === "news" ? { thumbnail: resolvedNewsThumbnail } : {}),
        _id: editingItem?._id,
        order: Number(formData.order) || 0,
        keyHighlightsEn: splitLines(formData.keyHighlightsEn),
        keyHighlightsHi: splitLines(formData.keyHighlightsHi),
      };

      const response = await fetch("/api/admin/media-center", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || "Failed to save the item.");
      }

      localStorage.removeItem(DRAFT_STORAGE_KEY);
      setHasDraft(false);
      setSheetOpen(false);
      setEditingItem(null);
      toast.success(
        editingItem
          ? `${SECTION_META[formData.section].singular} updated and synced to the live site.`
          : `${SECTION_META[formData.section].singular} published and synced to the live site.`
      );
      await loadItems(true);
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  };

  const patchItem = async (
    item: MediaItem,
    payload: { featured?: boolean; isActive?: boolean }
  ): Promise<boolean> => {
    try {
      const response = await fetch("/api/admin/media-center", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: item._id, ...payload }),
      });
      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || "Failed to update the item.");
      }

      await loadItems(true);
      return true;
    } catch (error) {
      toast.error(errorMessage(error));
      return false;
    }
  };

  const toggleFeatured = async (item: MediaItem) => {
    const updated = await patchItem(item, { featured: !item.featured });
    if (updated) {
      toast.success(item.featured ? "Removed from featured." : "Marked as featured.");
    }
  };

  const toggleActive = async (item: MediaItem) => {
    const updated = await patchItem(item, { isActive: !item.isActive });
    if (updated) {
      toast.success(item.isActive ? "Moved to draft." : "Published to the live site.");
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget?._id) return;

    setIsDeleting(true);
    try {
      const response = await fetch(`/api/admin/media-center?id=${deleteTarget._id}`, { method: "DELETE" });
      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || "Failed to delete the item.");
      }

      toast.success(`"${deleteTarget.titleEn}" deleted and synced.`);
      setDeleteTarget(null);
      await loadItems(true);
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setIsDeleting(false);
    }
  };

  const activeMeta = SECTION_META[activeTab];
  const ActiveIcon = activeMeta.icon;
  const hasActiveFilters = search.trim().length > 0 || categoryFilter !== "all";

  return (
    <div className="mx-auto max-w-7xl space-y-6 pb-12">
      {/* ------------------------------------------------------------------ */}
      {/* Header                                                             */}
      {/* ------------------------------------------------------------------ */}
      <section className="relative overflow-hidden rounded-2xl border border-border/60 bg-gradient-to-br from-primary/10 via-card/80 to-card/40 p-5 sm:p-6">
        <div className="pointer-events-none absolute -right-24 -top-24 size-64 rounded-full bg-primary/10 blur-3xl" />
        <div className="relative flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-4">
            <div className="rounded-2xl border border-primary/20 bg-primary/10 p-3 text-primary">
              <Tv className="size-6" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-bold tracking-tight text-foreground">Media Center</h1>
                <Badge variant="outline" className="border-primary/20 bg-primary/5 text-[10px] font-medium text-primary">
                  Content Studio
                </Badge>
              </div>
              <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted-foreground">
                Publish <span className="font-medium text-foreground">Synergy in the News</span>,{" "}
                <span className="font-medium text-foreground">Press Releases</span> and the{" "}
                <span className="font-medium text-foreground">Media Gallery</span> once — the content appears on the
                Media Center page and the matching homepage sections automatically.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => loadItems(true)} disabled={refreshing} className="gap-1.5">
              <RefreshCw className={cn("size-3.5", refreshing && "animate-spin")} />
              <span className="hidden sm:inline">Refresh</span>
            </Button>
            <Button variant="outline" size="sm" asChild className="gap-1.5">
              <Link href="/media-center" target="_blank" rel="noopener noreferrer">
                <ExternalLink className="size-3.5" />
                <span className="hidden sm:inline">View live</span>
              </Link>
            </Button>
            <Button size="sm" onClick={() => openNew()} className="gap-1.5">
              <Plus className="size-4" />
              New {activeMeta.singular}
            </Button>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* Stats                                                              */}
      {/* ------------------------------------------------------------------ */}
      <section className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <StatCard
          label="News broadcasts"
          value={stats.totalNews}
          hint="Homepage + media center"
          icon={Tv}
          tint="border-sky-500/20 bg-sky-500/10 text-sky-600 dark:text-sky-400"
          onClick={() => {
            setActiveTab("news");
            setCategoryFilter("all");
          }}
        />
        <StatCard
          label="Press releases"
          value={stats.totalPress}
          hint="Media center + detail pages"
          icon={Newspaper}
          tint="border-emerald-500/20 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
          onClick={() => {
            setActiveTab("press");
            setCategoryFilter("all");
          }}
        />
        <StatCard
          label="Gallery items"
          value={stats.totalGallery}
          hint="Homepage + media gallery"
          icon={ImageIcon}
          tint="border-violet-500/20 bg-violet-500/10 text-violet-600 dark:text-violet-400"
          onClick={() => {
            setActiveTab("gallery");
            setCategoryFilter("all");
          }}
        />
        <StatCard
          label="Featured"
          value={stats.totalFeatured}
          hint="Highlighted across the site"
          icon={Sparkles}
          tint="border-amber-500/20 bg-amber-500/10 text-amber-600 dark:text-amber-400"
        />
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* Draft recovery                                                     */}
      {/* ------------------------------------------------------------------ */}
      {hasDraft && (
        <div className="flex flex-col gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-2">
            <AlertCircle className="mt-0.5 size-4 shrink-0 text-amber-600 dark:text-amber-400" />
            <p className="text-amber-900 dark:text-amber-100">
              An unsaved draft from a previous session is available in this browser.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button size="sm" variant="outline" onClick={restoreDraft} className="h-8 gap-1.5 border-amber-500/40 bg-transparent hover:bg-amber-500/10">
              <RotateCcw className="size-3.5" /> Restore
            </Button>
            <Button size="sm" variant="ghost" onClick={discardDraft} className="h-8 text-muted-foreground hover:text-foreground">
              Discard
            </Button>
          </div>
        </div>
      )}

      {/* ------------------------------------------------------------------ */}
      {/* Content tabs                                                       */}
      {/* ------------------------------------------------------------------ */}
      <Tabs
        value={activeTab}
        onValueChange={(value) => {
          setActiveTab(value as MediaSection);
          setCategoryFilter("all");
        }}
        className="gap-0"
      >
        <div className="overflow-hidden rounded-2xl border border-border/60 bg-card/40">
          <div className="flex flex-col gap-3 border-b border-border/60 p-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="w-full overflow-x-auto lg:w-auto">
              <TabsList className="h-10 w-max min-w-full gap-1 bg-muted/50 p-1 lg:min-w-0">
                {(Object.keys(SECTION_META) as MediaSection[]).map((section) => {
                  const meta = SECTION_META[section];
                  const Icon = meta.icon;
                  return (
                    <TabsTrigger key={section} value={section} className="gap-1.5 px-3 text-xs sm:text-sm">
                      <Icon className="size-3.5" />
                      <span>{meta.label}</span>
                      <Badge variant="secondary" className="ml-0.5 h-4 min-w-4 px-1 font-mono text-[10px] tabular-nums">
                        {sectionCount(section)}
                      </Badge>
                    </TabsTrigger>
                  );
                })}
              </TabsList>
            </div>

            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              {activeTab === "press" && (
                <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                  <SelectTrigger className="h-9 w-full text-xs sm:w-44">
                    <SelectValue placeholder="All release types" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All release types</SelectItem>
                    {PRESS_TYPES.map((type) => (
                      <SelectItem key={type.value} value={type.value}>
                        {type.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}

              {activeTab === "gallery" && (
                <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                  <SelectTrigger className="h-9 w-full text-xs sm:w-52">
                    <SelectValue placeholder="All categories" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All categories</SelectItem>
                    {GALLERY_CATEGORIES.map((category) => (
                      <SelectItem key={category} value={category}>
                        {category}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}

              <div className="relative w-full sm:w-64">
                <Search className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search titles, channels, tags..."
                  className="h-9 pl-8 text-xs"
                  aria-label="Search media center content"
                />
              </div>

              {hasActiveFilters && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="h-9 shrink-0 gap-1 text-xs text-muted-foreground"
                  onClick={() => {
                    setSearch("");
                    setCategoryFilter("all");
                  }}
                >
                  <RotateCcw className="size-3" /> Reset
                </Button>
              )}
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 px-4 py-2.5 text-[11px] text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <ActiveIcon className="size-3.5" />
              {activeMeta.label} · {filteredItems.length} {filteredItems.length === 1 ? "item" : "items"}
            </span>
            <span className="hidden sm:inline">{activeMeta.description}</span>
          </div>

          <div className="p-3 sm:p-4">
            {loading ? (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {Array.from({ length: 6 }).map((_, index) => (
                  <Card key={index} className="overflow-hidden rounded-2xl border-border/60">
                    <div className="aspect-video animate-pulse bg-muted" />
                    <div className="space-y-3 p-4">
                      <div className="h-3 w-1/3 animate-pulse rounded bg-muted" />
                      <div className="h-4 w-4/5 animate-pulse rounded bg-muted" />
                      <div className="h-3 w-full animate-pulse rounded bg-muted" />
                      <div className="h-3 w-2/3 animate-pulse rounded bg-muted" />
                    </div>
                  </Card>
                ))}
              </div>
            ) : filteredItems.length === 0 ? (
              <EmptyState section={activeTab} onAdd={() => openNew(activeTab)} />
            ) : (
              <>
                <TabsContent value="news" className="mt-0">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                    {filteredItems.map((item) => (
                      <NewsCard
                        key={item._id ?? item.itemId}
                        item={item}
                        onEdit={() => openEdit(item)}
                        onDelete={() => setDeleteTarget(item)}
                        onToggleActive={() => toggleActive(item)}
                        onToggleFeatured={() => toggleFeatured(item)}
                      />
                    ))}
                  </div>
                </TabsContent>

                <TabsContent value="press" className="mt-0">
                  <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
                    {filteredItems.map((item) => (
                      <PressCard
                        key={item._id ?? item.itemId}
                        item={item}
                        onEdit={() => openEdit(item)}
                        onDelete={() => setDeleteTarget(item)}
                        onToggleActive={() => toggleActive(item)}
                        onToggleFeatured={() => toggleFeatured(item)}
                      />
                    ))}
                  </div>
                </TabsContent>

                <TabsContent value="gallery" className="mt-0">
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-5">
                    {filteredItems.map((item) => (
                      <GalleryCard
                        key={item._id ?? item.itemId}
                        item={item}
                        onEdit={() => openEdit(item)}
                        onDelete={() => setDeleteTarget(item)}
                        onToggleActive={() => toggleActive(item)}
                        onToggleFeatured={() => toggleFeatured(item)}
                      />
                    ))}
                  </div>
                </TabsContent>
              </>
            )}
          </div>
        </div>
      </Tabs>

      {/* ------------------------------------------------------------------ */}
      {/* Create / edit sheet                                                */}
      {/* ------------------------------------------------------------------ */}
      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetContent
          side="right"
          data-lenis-prevent
          data-scroll-behavior="smooth"
          className="flex w-full flex-col gap-0 overflow-hidden p-0 sm:max-w-2xl lg:max-w-3xl"
        >
          <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
            <SheetHeader className="shrink-0 border-b border-border/60 bg-background/95 px-5 py-4 pr-14 backdrop-blur">
              <div className="flex items-start gap-3">
                <div className={cn("rounded-xl border p-2", SECTION_META[formData.section].tint)}>
                  {(() => {
                    const Icon = SECTION_META[formData.section].icon;
                    return <Icon className="size-4" />;
                  })()}
                </div>
                <div className="min-w-0">
                  <SheetTitle className="flex flex-wrap items-center gap-2 text-base font-semibold">
                    {editingItem ? "Edit" : "New"} {SECTION_META[formData.section].singular}
                    {editingItem && (
                      <Badge variant="secondary" className="font-mono text-[10px] font-normal">
                        #{editingItem.itemId}
                      </Badge>
                    )}
                  </SheetTitle>
                  <SheetDescription className="mt-0.5 text-xs leading-relaxed">
                    Changes are saved to MongoDB and synced to the public Media Center and homepage sections.
                  </SheetDescription>
                </div>
              </div>

              <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-2">
                  <Languages className="size-3.5 text-muted-foreground" />
                  <div className="inline-flex rounded-lg bg-muted p-0.5">
                    {(["en", "hi"] as const).map((language) => (
                      <button
                        key={language}
                        type="button"
                        onClick={() => setLangTab(language)}
                        className={cn(
                          "rounded-md px-3 py-1 text-[11px] font-medium transition-all",
                          langTab === language
                            ? "bg-background text-foreground shadow-sm"
                            : "text-muted-foreground hover:text-foreground"
                        )}
                      >
                        {language === "en" ? "English" : "हिन्दी"}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <label className="flex cursor-pointer items-center gap-1.5 text-[11px] text-muted-foreground">
                    <Switch
                      checked={Boolean(formData.featured)}
                      onCheckedChange={(checked) => updateField("featured", checked)}
                      aria-label="Featured item"
                    />
                    Featured
                  </label>
                  <label className="flex cursor-pointer items-center gap-1.5 text-[11px] text-muted-foreground">
                    <Switch
                      checked={Boolean(formData.isActive)}
                      onCheckedChange={(checked) => updateField("isActive", checked)}
                      aria-label="Published item"
                      className="data-[state=checked]:bg-emerald-500"
                    />
                    Published
                  </label>
                </div>
              </div>
            </SheetHeader>

            <div className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain px-5 py-5">
              {/* Item details */}
              <section className="rounded-xl border border-border/60 bg-card/40 p-4">
                <div className="mb-3 flex items-center gap-2">
                  <Sliders className="size-3.5 text-primary" />
                  <h3 className="text-xs font-semibold uppercase tracking-wide text-foreground">Item details</h3>
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label className="text-xs font-medium">Media section *</Label>
                    <Select
                      value={formData.section}
                      onValueChange={(value) => updateField("section", value as MediaSection)}
                      disabled={Boolean(editingItem)}
                    >
                      <SelectTrigger className="h-9 text-xs">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="news">Synergy in the News</SelectItem>
                        <SelectItem value="press">Press Releases</SelectItem>
                        <SelectItem value="gallery">Media Gallery</SelectItem>
                      </SelectContent>
                    </Select>
                    {editingItem && <p className="text-[10px] text-muted-foreground">The section cannot be changed after creation.</p>}
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-xs font-medium">Item ID / slug</Label>
                    <Input
                      value={formData.itemId}
                      onChange={(event) => updateField("itemId", event.target.value)}
                      placeholder="Auto-generated when left blank"
                      className="h-9 font-mono text-xs"
                    />
                    <p className="text-[10px] text-muted-foreground">Used in detail URLs, e.g. /press-releases/your-slug.</p>
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-xs font-medium">Publication date</Label>
                    <Input
                      type="date"
                      value={formData.date}
                      onChange={(event) => updateField("date", event.target.value)}
                      className="h-9 text-xs"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-xs font-medium">Display order</Label>
                    <Input
                      type="number"
                      value={formData.order}
                      onChange={(event) => updateField("order", Number(event.target.value))}
                      className="h-9 text-xs"
                    />
                    <p className="text-[10px] text-muted-foreground">Lower numbers appear first.</p>
                  </div>

                  {formData.section === "press" && (
                    <div className="space-y-1.5">
                      <Label className="text-xs font-medium">Release type</Label>
                      <Select
                        value={formData.pressType ?? "innovation"}
                        onValueChange={(value) => updateField("pressType", value as PressType)}
                      >
                        <SelectTrigger className="h-9 text-xs">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {PRESS_TYPES.map((type) => (
                            <SelectItem key={type.value} value={type.value}>
                              {type.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  )}

                  {formData.section === "gallery" && (
                    <>
                      <div className="space-y-1.5">
                        <Label className="text-xs font-medium">Gallery category</Label>
                        <Select
                          value={formData.category ?? GALLERY_CATEGORIES[0]}
                          onValueChange={(value) => updateField("category", value as GalleryCategory)}
                        >
                          <SelectTrigger className="h-9 text-xs">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {GALLERY_CATEGORIES.map((category) => (
                              <SelectItem key={category} value={category}>
                                {category}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-1.5">
                        <Label className="text-xs font-medium">Media type</Label>
                        <Select
                          value={formData.mediaType ?? "image"}
                          onValueChange={(value) => updateField("mediaType", value as "image" | "video")}
                        >
                          <SelectTrigger className="h-9 text-xs">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="image">Photo</SelectItem>
                            <SelectItem value="video">Video</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </>
                  )}
                </div>
              </section>

              {/* Bilingual content */}
              <section className="rounded-xl border border-border/60 bg-card/40 p-4">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Languages className="size-3.5 text-primary" />
                    <h3 className="text-xs font-semibold uppercase tracking-wide text-foreground">
                      {langTab === "en" ? "English content" : "हिन्दी सामग्री"}
                    </h3>
                  </div>
                  <span className="text-[10px] text-muted-foreground">
                    Both languages are required for the title.
                  </span>
                </div>

                <div className="space-y-3">
                  <div className="space-y-1.5">
                    <Label className="text-xs font-medium">
                      {langTab === "en" ? "Title (English) *" : "शीर्षक (हिन्दी) *"}
                    </Label>
                    <Input
                      value={langTab === "en" ? formData.titleEn : formData.titleHi}
                      onChange={(event) => updateField(langTab === "en" ? "titleEn" : "titleHi", event.target.value)}
                      placeholder={
                        langTab === "en"
                          ? "e.g. Synergy launches advanced radiotherapy unit"
                          : "उदा. सिनर्जी ने उन्नत रेडियोथेरेपी इकाई का शुभारंभ किया"
                      }
                      className={cn("h-10 text-sm font-medium", langTab === "hi" && "font-hindi")}
                    />
                  </div>

                  {formData.section === "news" && (
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div className="space-y-1.5">
                        <Label className="text-xs font-medium">
                          {langTab === "en" ? "Channel / publication" : "चैनल / प्रकाशन"}
                        </Label>
                        <Input
                          value={langTab === "en" ? formData.channelEn ?? "" : formData.channelHi ?? ""}
                          onChange={(event) => updateField(langTab === "en" ? "channelEn" : "channelHi", event.target.value)}
                          placeholder={langTab === "en" ? "e.g. Doordarshan UP" : "उदा. दूरदर्शन यूपी"}
                          className={cn("h-9 text-xs", langTab === "hi" && "font-hindi")}
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label className="text-xs font-medium">
                          {langTab === "en" ? "Category tag" : "श्रेणी टैग"}
                        </Label>
                        <Input
                          value={langTab === "en" ? formData.tagEn ?? "" : formData.tagHi ?? ""}
                          onChange={(event) => updateField(langTab === "en" ? "tagEn" : "tagHi", event.target.value)}
                          placeholder={langTab === "en" ? "e.g. Cancer Breakthrough" : "उदा. कैंसर उपचार"}
                          className={cn("h-9 text-xs", langTab === "hi" && "font-hindi")}
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label className="text-xs font-medium">Video duration</Label>
                        <Input
                          value={formData.duration ?? ""}
                          onChange={(event) => updateField("duration", event.target.value)}
                          placeholder="e.g. 4:15"
                          className="h-9 font-mono text-xs"
                        />
                      </div>
                    </div>
                  )}

                  {formData.section === "press" && (
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div className="space-y-1.5">
                        <Label className="text-xs font-medium">
                          {langTab === "en" ? "Author / desk" : "लेखक / विभाग"}
                        </Label>
                        <Input
                          value={langTab === "en" ? formData.authorEn ?? "" : formData.authorHi ?? ""}
                          onChange={(event) => updateField(langTab === "en" ? "authorEn" : "authorHi", event.target.value)}
                          className={cn("h-9 text-xs", langTab === "hi" && "font-hindi")}
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label className="text-xs font-medium">
                          {langTab === "en" ? "Location" : "स्थान"}
                        </Label>
                        <Input
                          value={langTab === "en" ? formData.locationEn ?? "" : formData.locationHi ?? ""}
                          onChange={(event) => updateField(langTab === "en" ? "locationEn" : "locationHi", event.target.value)}
                          className={cn("h-9 text-xs", langTab === "hi" && "font-hindi")}
                        />
                      </div>
                    </div>
                  )}

                  {formData.section === "news" && (
                    <div className="space-y-1.5">
                      <Label className="text-xs font-medium">
                        {langTab === "en" ? "Summary" : "सारांश"}
                      </Label>
                      <Textarea
                        value={langTab === "en" ? formData.summaryEn ?? "" : formData.summaryHi ?? ""}
                        onChange={(event) => updateField(langTab === "en" ? "summaryEn" : "summaryHi", event.target.value)}
                        rows={3}
                        placeholder={
                          langTab === "en"
                            ? "Short summary shown on the news card..."
                            : "न्यूज़ कार्ड पर दिखने वाला संक्षिप्त सारांश..."
                        }
                        className={cn("text-xs leading-relaxed", langTab === "hi" && "font-hindi")}
                      />
                    </div>
                  )}

                  {formData.section === "press" && (
                    <>
                      <div className="space-y-1.5">
                        <Label className="text-xs font-medium">
                          {langTab === "en" ? "Executive summary" : "कार्यकारी सारांश"}
                        </Label>
                        <Textarea
                          value={langTab === "en" ? formData.summaryEn ?? "" : formData.summaryHi ?? ""}
                          onChange={(event) => updateField(langTab === "en" ? "summaryEn" : "summaryHi", event.target.value)}
                          rows={3}
                          placeholder={
                            langTab === "en"
                              ? "Short summary shown on the press release card..."
                              : "प्रेस रिलीज़ कार्ड पर दिखने वाला संक्षिप्त सारांश..."
                          }
                          className={cn("text-xs leading-relaxed", langTab === "hi" && "font-hindi")}
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label className="text-xs font-medium">
                          {langTab === "en" ? "Full article body" : "संपूर्ण आलेख"}
                        </Label>
                        <Textarea
                          value={langTab === "en" ? formData.contentEn ?? "" : formData.contentHi ?? ""}
                          onChange={(event) => updateField(langTab === "en" ? "contentEn" : "contentHi", event.target.value)}
                          rows={7}
                          placeholder={
                            langTab === "en"
                              ? "GORAKHPUR, UTTAR PRADESH — Synergy Super Speciality Hospital today announced..."
                              : "गोरखपुर, उत्तर प्रदेश — सिनर्जी सुपर स्पेशलिटी अस्पताल ने आज घोषणा की..."
                          }
                          className={cn("text-xs leading-relaxed", langTab === "hi" && "font-hindi")}
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label className="text-xs font-medium">
                          {langTab === "en" ? "Key highlights (one per line)" : "प्रमुख बिंदु (प्रति पंक्ति एक)"}
                        </Label>
                        <Textarea
                          value={langTab === "en" ? formData.keyHighlightsEn : formData.keyHighlightsHi}
                          onChange={(event) => updateField(langTab === "en" ? "keyHighlightsEn" : "keyHighlightsHi", event.target.value)}
                          rows={3}
                          placeholder={
                            langTab === "en"
                              ? "Over 25,000 patients treated\nFirst VMAT linear accelerator in the region"
                              : "25,000 से अधिक मरीजों का उपचार\nक्षेत्र का पहला VMAT लीनियर एक्सेलेरेटर"
                          }
                          className={cn("text-xs", langTab === "hi" && "font-hindi")}
                        />
                      </div>
                    </>
                  )}

                  {formData.section === "gallery" && (
                    <div className="space-y-1.5">
                      <Label className="text-xs font-medium">
                        {langTab === "en" ? "Description / caption" : "विवरण / कैप्शन"}
                      </Label>
                      <Textarea
                        value={langTab === "en" ? formData.descriptionEn ?? "" : formData.descriptionHi ?? ""}
                        onChange={(event) => updateField(langTab === "en" ? "descriptionEn" : "descriptionHi", event.target.value)}
                        rows={3}
                        placeholder={
                          langTab === "en"
                            ? "Short caption shown in the gallery lightbox..."
                            : "गैलरी लाइटबॉक्स में दिखने वाला संक्षिप्त कैप्शन..."
                        }
                        className={cn("text-xs leading-relaxed", langTab === "hi" && "font-hindi")}
                      />
                    </div>
                  )}
                </div>
              </section>

              {/* Media assets */}
              <section className="rounded-xl border border-border/60 bg-card/40 p-4">
                <div className="mb-3 flex items-center gap-2">
                  <ImageIcon className="size-3.5 text-primary" />
                  <h3 className="text-xs font-semibold uppercase tracking-wide text-foreground">Media assets</h3>
                </div>

                {formData.section === "news" && (
                  <div className="space-y-4">
                    <div className="space-y-1.5">
                      <Label className="text-xs font-medium">
                        Thumbnail image <span className="text-muted-foreground font-normal">(optional for ImageKit videos)</span>
                      </Label>
                      <div className="flex items-center gap-2">
                        <Input
                          value={formData.thumbnail ?? ""}
                          onChange={(event) => updateField("thumbnail", event.target.value)}
                          placeholder="Leave blank to auto-generate from ImageKit video"
                          className="h-9 font-mono text-xs"
                        />
                        <ImageKitUploader
                          value={formData.thumbnail ?? ""}
                          onChange={(value: unknown) => {
                            const url = typeof value === "string" ? value : (value as { url?: string })?.url || "";
                            updateField("thumbnail", url);
                          }}
                          compact
                          folder="/hospital-cms/media-center"
                          accept="image/*"
                        />
                      </div>
                      {!formData.thumbnail?.trim() && resolveVideoThumbnail("", formData.videoUrl) && (
                        <p className="text-[11px] text-emerald-600 dark:text-emerald-400">
                          Auto-thumbnail will be generated from the uploaded ImageKit video frame.
                        </p>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <Label className="text-xs font-medium">Video URL</Label>
                      <div className="flex items-center gap-2">
                        <Input
                          value={formData.videoUrl ?? ""}
                          onChange={(event) => updateField("videoUrl", event.target.value)}
                          placeholder="MP4, ImageKit stream or direct video URL"
                          className="h-9 font-mono text-xs"
                        />
                        <ImageKitUploader
                          value={formData.videoUrl ?? ""}
                          onChange={(value: unknown) => {
                            const url = typeof value === "string" ? value : (value as { url?: string })?.url || "";
                            updateField("videoUrl", url);
                          }}
                          compact
                          folder="/hospital-cms/media-center"
                          accept="video/*"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {formData.section === "press" && (
                  <div className="space-y-4">
                    <div className="space-y-1.5">
                      <Label className="text-xs font-medium">Banner image *</Label>
                      <div className="flex items-center gap-2">
                        <Input
                          value={formData.image ?? ""}
                          onChange={(event) => updateField("image", event.target.value)}
                          placeholder="https://... or /path/to/banner.webp"
                          className="h-9 font-mono text-xs"
                        />
                        <ImageKitUploader
                          value={formData.image ?? ""}
                          onChange={(value: unknown) => {
                            const url = typeof value === "string" ? value : (value as { url?: string })?.url || "";
                            updateField("image", url);
                          }}
                          compact
                          folder="/hospital-cms/media-center"
                          accept="image/*"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {formData.section === "gallery" && (
                  <div className="space-y-1.5">
                    <Label className="text-xs font-medium">Image / video source *</Label>
                    <div className="flex items-center gap-2">
                      <Input
                        value={formData.src ?? ""}
                        onChange={(event) => updateField("src", event.target.value)}
                        placeholder="https://... or /path/to/media.jpg"
                        className="h-9 font-mono text-xs"
                      />
                      <ImageKitUploader
                        value={formData.src ?? ""}
                        onChange={(value: unknown) => {
                          const url = typeof value === "string" ? value : (value as { url?: string })?.url || "";
                          updateField("src", url);
                        }}
                        compact
                        folder="/hospital-cms/media-center"
                        accept="image/*,video/*"
                      />
                    </div>
                  </div>
                )}

              </section>

              <Separator />

              {/* Publishing summary */}
              <section className="rounded-xl border border-border/60 bg-muted/20 p-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className={cn("size-4", formData.isActive ? "text-emerald-500" : "text-muted-foreground")} />
                    <div>
                      <p className="text-xs font-semibold text-foreground">
                        {formData.isActive ? "Ready to publish" : "Saved as draft"}
                      </p>
                      <p className="text-[10px] text-muted-foreground">
                        {formData.isActive
                          ? "Visible on the Media Center page and matching homepage section."
                          : "Hidden from the public site until published."}
                      </p>
                    </div>
                  </div>
                  {formData.featured && (
                    <Badge className="w-fit gap-1 border-0 bg-amber-500 text-[10px] font-semibold text-white hover:bg-amber-500">
                      <Star className="size-3 fill-current" /> Featured
                    </Badge>
                  )}
                </div>
              </section>
            </div>

            <SheetFooter className="shrink-0 flex-row items-center justify-between border-t border-border/60 bg-background/95 px-5 py-3 backdrop-blur">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setSheetOpen(false)}
                disabled={isSubmitting}
                className="text-xs"
              >
                Cancel
              </Button>
              <div className="flex items-center gap-2">
                <Button type="button" variant="outline" size="sm" onClick={saveDraft} disabled={isSubmitting} className="gap-1.5 text-xs">
                  <Save className="size-3.5" />
                  Save draft
                </Button>
                <Button type="submit" size="sm" disabled={isSubmitting} className="gap-1.5 text-xs">
                  {isSubmitting ? <Loader2 className="size-3.5 animate-spin" /> : <CheckCircle2 className="size-3.5" />}
                  {editingItem ? "Update & sync" : "Publish & sync"}
                </Button>
              </div>
            </SheetFooter>
          </form>
        </SheetContent>
      </Sheet>

      {/* ------------------------------------------------------------------ */}
      {/* Delete confirmation                                                */}
      {/* ------------------------------------------------------------------ */}
      <Dialog open={Boolean(deleteTarget)} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-base text-destructive">
              <Trash2 className="size-4" />
              Delete {deleteTarget ? SECTION_META[deleteTarget.section].singular.toLowerCase() : "item"}?
            </DialogTitle>
            <DialogDescription className="mt-2 text-xs leading-relaxed">
              <strong className="text-foreground">“{deleteTarget?.titleEn}”</strong> will be removed from MongoDB and
              the live Media Center / homepage sync. This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="mt-4 gap-2">
            <Button variant="outline" size="sm" onClick={() => setDeleteTarget(null)} disabled={isDeleting} className="text-xs">
              Cancel
            </Button>
            <Button variant="destructive" size="sm" onClick={handleDelete} disabled={isDeleting} className="gap-1.5 text-xs">
              {isDeleting ? <Loader2 className="size-3.5 animate-spin" /> : <Trash2 className="size-3.5" />}
              Delete permanently
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
