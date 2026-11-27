"use client";

import React, { useState, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { toast } from "sonner";
import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  Languages,
  ListPlus,
  Plus,
  Trash2,
  Copy,
  Check,
  Code2,
  Sparkles,
  AlertCircle,
  CheckCircle2,
  RotateCcw,
  Image as ImageIcon,
} from "lucide-react";
import ImageKitUploader from "@features/media/components/admin/ImageKitUploader";
import {
  getBilingualArrayDiscrepancies,
  harmonizeHindiArray,
} from "@features/cms/lib/cms-bilingual-sync";

/* =========================================================
   Shared helpers & Studio UI for the Department Module
   (administrative / patient-care / tpa-insurance / specialized /
    diagnostic / support / clinical).
   ========================================================= */

export type Locale = "en" | "hi";

/* ----------------------- locale context ----------------------- */

export const EditorLocaleContext = React.createContext<{ locale: Locale; isHindi: boolean }>({
  locale: "en",
  isHindi: false,
});

export const useEditorLocale = () => React.useContext(EditorLocaleContext);

export function EditorLocaleProvider({
  locale,
  children,
}: {
  locale: Locale;
  children: React.ReactNode;
}) {
  return (
    <EditorLocaleContext.Provider value={{ locale, isHindi: locale === "hi" }}>
      {children}
    </EditorLocaleContext.Provider>
  );
}

/* ----------------------- path helpers ----------------------- */

export function getPath(obj: any, path: string): any {
  try {
    return path.split(".").reduce((acc, key) => (acc == null ? undefined : acc[key]), obj);
  } catch {
    return undefined;
  }
}

export function setPath(obj: any, path: string, value: any): any {
  const keys = path.split(".");
  const clone = Array.isArray(obj) ? [...obj] : { ...(obj || {}) };
  let cursor = clone;
  for (let i = 0; i < keys.length - 1; i++) {
    const key = keys[i];
    const next = cursor[key];
    if (Array.isArray(next)) cursor[key] = [...next];
    else if (next && typeof next === "object") cursor[key] = { ...next };
    else cursor[key] = isNaN(Number(keys[i + 1])) ? {} : [];
    cursor = cursor[key];
  }
  cursor[keys[keys.length - 1]] = value;
  return clone;
}

/* ----------------------- bilingual parity helpers ----------------------- */

export function computeBilingualDiscrepancies(enObj: any, hiObj: any): Array<{ path: string; enCount: number; hiCount: number }> {
  return getBilingualArrayDiscrepancies(enObj, hiObj);
}

export function BilingualParityBadge({
  contentEn,
  contentHi,
  onHarmonize,
  className,
}: {
  contentEn: any;
  contentHi: any;
  onHarmonize?: () => void;
  className?: string;
}) {
  const discrepancies = computeBilingualDiscrepancies(contentEn, contentHi);
  const isSync = discrepancies.length === 0;

  if (isSync) {
    return (
      <Badge
        variant="outline"
        className={`text-[10px] text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border-emerald-300 dark:border-emerald-800 flex items-center gap-1 font-mono py-1 px-2 ${className || ""}`}
        title="All arrays between English and Hindi have matching lengths"
      >
        <CheckCircle2 className="size-3 text-emerald-500" />
        <span>Bilingual Parity OK</span>
      </Badge>
    );
  }

  return (
    <div className={`flex items-center gap-1.5 ${className || ""}`}>
      <Badge
        variant="outline"
        className="text-[10px] text-amber-700 dark:text-amber-300 bg-amber-500/10 border-amber-300 dark:border-amber-800 flex items-center gap-1 font-mono py-1 px-2"
        title={`Array drift:\n${discrepancies.map((d) => `${d.path} (EN: ${d.enCount}, HI: ${d.hiCount})`).join("\n")}`}
      >
        <AlertCircle className="size-3 text-amber-500" />
        <span>{discrepancies.length} Parity Drift</span>
      </Badge>
      {onHarmonize && (
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={onHarmonize}
          className="h-7 text-[10px] px-2 border-amber-400 text-amber-700 hover:bg-amber-100 dark:text-amber-300 dark:hover:bg-amber-950/40"
          title="Auto-align Hindi array item counts to match English"
        >
          Harmonize Hindi
        </Button>
      )}
    </div>
  );
}

/* ----------------------- raw json editor ----------------------- */

export function RawJsonEditor({
  value,
  onChange,
  className,
}: {
  value: any;
  onChange: (updated: any) => void;
  className?: string;
}) {
  const [text, setText] = useState(() => {
    try {
      return JSON.stringify(value ?? {}, null, 2);
    } catch {
      return "{}";
    }
  });
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    try {
      const currentParsed = JSON.parse(text);
      if (JSON.stringify(currentParsed) !== JSON.stringify(value)) {
        setText(JSON.stringify(value ?? {}, null, 2));
        setError(null);
      }
    } catch {
      // Keep in-progress typing if invalid
    }
  }, [value]);

  const handleTextChange = (newText: string) => {
    setText(newText);
    try {
      const parsed = JSON.parse(newText);
      setError(null);
      onChange(parsed);
    } catch (e: any) {
      setError(e.message || "Invalid JSON syntax");
    }
  };

  const handleFormat = () => {
    try {
      const parsed = JSON.parse(text);
      const formatted = JSON.stringify(parsed, null, 2);
      setText(formatted);
      setError(null);
      onChange(parsed);
      toast.success("JSON formatted cleanly!");
    } catch (e: any) {
      toast.error("Cannot format invalid JSON: " + e.message);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    toast.success("JSON copied to clipboard!");
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className={`space-y-3 ${className || ""}`}>
      <div className="flex items-center justify-between gap-2 p-2.5 rounded-lg border border-border bg-muted/40">
        <div className="flex items-center gap-2 text-xs">
          <Code2 className="size-4 text-primary" />
          <span className="font-semibold text-foreground">Raw JSON Editor</span>
          <Badge variant="outline" className="text-[10px] font-mono">
            {text.split("\n").length} lines
          </Badge>
          {error ? (
            <Badge variant="destructive" className="text-[10px] gap-1">
              <AlertCircle className="size-3" /> Syntax Error
            </Badge>
          ) : (
            <Badge variant="outline" className="text-[10px] text-emerald-600 bg-emerald-500/10 border-emerald-300 gap-1 font-mono">
              <CheckCircle2 className="size-3" /> Valid JSON
            </Badge>
          )}
        </div>
        <div className="flex items-center gap-1.5">
          <Button type="button" size="sm" variant="outline" onClick={handleFormat} className="h-7 text-xs gap-1">
            <Sparkles className="size-3 text-primary" /> Format
          </Button>
          <Button type="button" size="sm" variant="outline" onClick={handleCopy} className="h-7 text-xs gap-1">
            {copied ? <Check className="size-3 text-emerald-600" /> : <Copy className="size-3" />}
            {copied ? "Copied" : "Copy"}
          </Button>
        </div>
      </div>

      {error && (
        <div className="p-2.5 rounded-lg border border-destructive/40 bg-destructive/10 text-destructive text-xs flex items-start gap-2">
          <AlertCircle className="size-4 shrink-0 mt-0.5" />
          <div className="min-w-0">
            <span className="font-semibold block">JSON Parse Error</span>
            <span className="font-mono text-[11px] break-all">{error}</span>
          </div>
        </div>
      )}

      <Textarea
        value={text}
        onChange={(e) => handleTextChange(e.target.value)}
        rows={22}
        className="font-mono text-xs leading-relaxed resize-y bg-background"
        spellCheck={false}
      />
    </div>
  );
}

/* ----------------------- locale switcher ----------------------- */

export function LocaleSwitch({
  locale,
  onChange,
  className,
}: {
  locale: Locale;
  onChange: (l: Locale) => void;
  className?: string;
}) {
  return (
    <div
      className={`inline-flex items-center gap-1 rounded-lg border border-border bg-muted/70 p-0.5 ${className || ""}`}
      role="group"
      aria-label="Content language"
    >
      <span className="flex items-center gap-1 pl-2 pr-0.5 text-muted-foreground" title="Bilingual content (English / Hindi)">
        <Languages className="size-3.5" />
      </span>
      {([
        { key: "en" as Locale, label: "English Content", short: "EN" },
        { key: "hi" as Locale, label: "हिन्दी कंटेंट", short: "HI" },
      ]).map((opt) => {
        const active = locale === opt.key;
        return (
          <button
            key={opt.key}
            type="button"
            onClick={() => onChange(opt.key)}
            aria-pressed={active}
            title={opt.key === "en" ? "English content" : "Hindi (हिंदी) content"}
            className={`px-3 py-1 text-[11px] font-semibold rounded-md transition-all ${
              active
                ? "bg-primary text-primary-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground hover:bg-background/60"
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

/* ----------------------- studio header bar ----------------------- */

export function StudioHeaderBar({
  locale,
  onLocaleChange,
  contentEn,
  contentHi,
  onHarmonize,
  onPrefill,
  showPrefill,
  prefillLabel = "Prefill",
  extraBadge,
  rightActions,
}: {
  locale: Locale;
  onLocaleChange: (l: Locale) => void;
  contentEn?: any;
  contentHi?: any;
  onHarmonize?: (arrayKey?: string) => void;
  onPrefill?: () => void;
  showPrefill?: boolean;
  prefillLabel?: string;
  extraBadge?: React.ReactNode;
  rightActions?: React.ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-border/70">
      <LocaleSwitch locale={locale} onChange={onLocaleChange} />
      <div className="flex flex-wrap items-center gap-2">
        {extraBadge}
        {contentEn && contentHi && (
          <BilingualParityBadge
            contentEn={contentEn}
            contentHi={contentHi}
            onHarmonize={onHarmonize}
          />
        )}
        {showPrefill && onPrefill && (
          <Button size="sm" variant="outline" onClick={onPrefill} className="h-7 text-xs gap-1.5">
            <RotateCcw className="size-3" /> {prefillLabel}
          </Button>
        )}
        {rightActions}
      </div>
    </div>
  );
}

/* ----------------------- basic fields ----------------------- */

export function LabeledInput({
  label,
  value,
  onChange,
  placeholder,
  monospace,
  type = "text",
  isHindi,
  helperText,
}: {
  label: string;
  value: any;
  onChange: (v: string) => void;
  placeholder?: string;
  monospace?: boolean;
  type?: string;
  isHindi?: boolean;
  helperText?: string;
}) {
  const ctx = useEditorLocale();
  const effectiveHindi = isHindi !== undefined ? isHindi : ctx.isHindi;

  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between">
        <Label className="text-[11px] font-medium">{label}</Label>
        {effectiveHindi && <span className="text-[10px] text-primary/80 font-hindi">हिंदी</span>}
      </div>
      <Input
        type={type}
        placeholder={placeholder}
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value)}
        className={`h-8 text-xs ${monospace ? "font-mono" : ""} ${effectiveHindi ? "font-hindi" : ""}`}
      />
      {helperText && <p className="text-[10px] text-muted-foreground">{helperText}</p>}
    </div>
  );
}

export function LabeledTextarea({
  label,
  value,
  onChange,
  placeholder,
  rows = 3,
  isHindi,
  helperText,
}: {
  label: string;
  value: any;
  onChange: (v: string) => void;
  placeholder?: string;
  rows?: number;
  isHindi?: boolean;
  helperText?: string;
}) {
  const ctx = useEditorLocale();
  const effectiveHindi = isHindi !== undefined ? isHindi : ctx.isHindi;

  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between">
        <Label className="text-[11px] font-medium">{label}</Label>
        {effectiveHindi && <span className="text-[10px] text-primary/80 font-hindi">हिंदी</span>}
      </div>
      <Textarea
        placeholder={placeholder}
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value)}
        className={`text-xs leading-relaxed resize-y ${effectiveHindi ? "font-hindi" : ""}`}
        rows={rows}
      />
      {helperText && <p className="text-[10px] text-muted-foreground">{helperText}</p>}
    </div>
  );
}

/* ----------------------- image uploader field ----------------------- */

export function ImageField({
  label,
  value,
  onChange,
  folder = "/department",
  recommendedDimensions,
  helperText,
}: {
  label: string;
  value?: string;
  onChange: (url: string) => void;
  folder?: string;
  recommendedDimensions?: string;
  helperText?: string;
}) {
  return (
    <div className="space-y-2 p-3.5 rounded-xl border border-border bg-card/60">
      <div className="flex items-center justify-between">
        <Label className="text-xs font-semibold flex items-center gap-1.5">
          <ImageIcon className="size-3.5 text-primary" />
          {label}
        </Label>
        {recommendedDimensions && (
          <Badge variant="outline" className="text-[10px] font-mono text-muted-foreground">
            {recommendedDimensions}
          </Badge>
        )}
      </div>
      <ImageKitUploader
        value={value}
        onChange={(res) => {
          const url = typeof res === "string" ? res : res?.url || "";
          onChange(url);
        }}
        folder={folder}
        label=""
        helperText={helperText}
      />
    </div>
  );
}

/* ----------------------- section wrapper ----------------------- */

export function EditorSection({
  title,
  hint,
  count,
  children,
  action,
}: {
  title: string;
  hint?: string;
  /** Optional item count shown as a badge next to the title. */
  count?: number;
  children: React.ReactNode;
  action?: React.ReactNode;
}) {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-3 border-b border-border pb-2">
        <div className="flex items-start gap-2.5 min-w-0">
          <span className="mt-0.5 h-4.5 w-1 rounded-full bg-primary/70 shrink-0" aria-hidden />
          <div className="min-w-0">
            <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
              {title}
              {typeof count === "number" && (
                <Badge variant="outline" className="text-[10px] px-1.5 py-0 font-semibold text-muted-foreground">
                  {count}
                </Badge>
              )}
            </h3>
            {hint && <p className="text-[11px] text-muted-foreground mt-0.5">{hint}</p>}
          </div>
        </div>
        {action && <div className="shrink-0">{action}</div>}
      </div>
      {children}
    </div>
  );
}

/* ----------------------- repeater ----------------------- */

export function moveRepeaterItem<T>(arr: T[], index: number, direction: "up" | "down"): T[] {
  const targetIdx = direction === "up" ? index - 1 : index + 1;
  if (targetIdx < 0 || targetIdx >= arr.length) return arr;
  const copy = [...arr];
  const temp = copy[index];
  copy[index] = copy[targetIdx];
  copy[targetIdx] = temp;
  return copy;
}

export function duplicateRepeaterItem<T>(arr: T[], index: number): T[] {
  if (index < 0 || index >= arr.length) return arr;
  const copy = [...arr];
  const itemToClone = JSON.parse(JSON.stringify(arr[index]));
  // If item has unique id, regenerate it
  if (itemToClone && typeof itemToClone === "object" && itemToClone.id) {
    itemToClone.id = `${itemToClone.id}-copy-${Date.now().toString().slice(-4)}`;
  }
  copy.splice(index + 1, 0, itemToClone);
  return copy;
}

export function RepeaterCard({
  index,
  title,
  badge,
  children,
  onMoveUp,
  onMoveDown,
  onRemove,
  onDuplicate,
  disableUp,
  disableDown,
  defaultOpen = true,
}: {
  index: number;
  title: string;
  badge?: string;
  children: React.ReactNode;
  onMoveUp: () => void;
  onMoveDown: () => void;
  onRemove: () => void;
  onDuplicate?: () => void;
  disableUp?: boolean;
  disableDown?: boolean;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <Card className="border-border bg-card/60 shadow-xs overflow-hidden transition-all hover:border-border">
      <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 bg-muted/40 border-b border-border/70">
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          className="flex items-center gap-2 min-w-0 flex-1 text-left group cursor-pointer"
        >
          <ChevronDown
            className={`size-3.5 text-muted-foreground transition-transform shrink-0 ${open ? "" : "-rotate-90"}`}
          />
          <Badge variant="outline" className="text-[11px] font-semibold bg-blue-50 text-blue-700 border-blue-200">
            Card #{index + 1}
          </Badge>
          {badge && (
            <Badge variant="secondary" className="text-[10px] font-mono px-1.5 py-0 truncate max-w-28">
              {badge}
            </Badge>
          )}
          <span
            className={`text-xs font-semibold text-foreground truncate group-hover:text-primary transition-colors ${
              open ? "" : "opacity-80"
            }`}
          >
            {title || `Item ${index + 1}`}
          </span>
        </button>
        <div className="flex items-center gap-0.5 shrink-0">
          {onDuplicate && (
            <Button
              size="icon"
              variant="ghost"
              className="size-7 text-muted-foreground hover:text-foreground"
              onClick={(e) => {
                e.stopPropagation();
                onDuplicate();
              }}
              title="Duplicate Card"
            >
              <Copy className="size-3.5" />
            </Button>
          )}
          <Button
            size="icon"
            variant="ghost"
            className="size-7"
            disabled={disableUp}
            onClick={(e) => {
              e.stopPropagation();
              onMoveUp();
            }}
            title="Move up"
          >
            <ArrowUp className="size-3.5" />
          </Button>
          <Button
            size="icon"
            variant="ghost"
            className="size-7"
            disabled={disableDown}
            onClick={(e) => {
              e.stopPropagation();
              onMoveDown();
            }}
            title="Move down"
          >
            <ArrowDown className="size-3.5" />
          </Button>
          <Button
            size="icon"
            variant="ghost"
            className="size-7 text-destructive hover:bg-destructive/10"
            onClick={(e) => {
              e.stopPropagation();
              onRemove();
            }}
            title="Remove"
          >
            <Trash2 className="size-3.5" />
          </Button>
        </div>
      </div>
      {open && <CardContent className="p-3.5 space-y-3">{children}</CardContent>}
    </Card>
  );
}

export function EmptyRepeater({
  label,
  onAdd,
}: {
  label: string;
  onAdd: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onAdd}
      className="w-full py-10 text-center rounded-xl border-2 border-dashed border-border bg-muted/20 hover:bg-muted/40 hover:border-primary/50 transition-colors group cursor-pointer"
    >
      <ListPlus className="size-6 mx-auto text-muted-foreground/70 group-hover:text-primary transition-colors mb-2" />
      <p className="text-xs text-muted-foreground group-hover:text-foreground transition-colors">{label}</p>
      <span className="mt-3 inline-flex items-center gap-1 text-[11px] font-semibold text-primary">
        <Plus className="size-3" /> Add First Item
      </span>
    </button>
  );
}

/* ----------------------- string list editor ----------------------- */

export function StringListEditor({
  label,
  items,
  onChange,
  placeholder,
  isHindi,
}: {
  label: string;
  items: string[];
  onChange: (items: string[]) => void;
  placeholder?: string;
  isHindi?: boolean;
}) {
  const ctx = useEditorLocale();
  const effectiveHindi = isHindi !== undefined ? isHindi : ctx.isHindi;

  const [newItem, setNewItem] = useState("");
  const list = items || [];

  const add = () => {
    if (!newItem.trim()) return;
    onChange([...list, newItem.trim()]);
    setNewItem("");
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <Label className="text-[11px] font-semibold">{label}</Label>
        <Badge variant="outline" className="text-[10px]">
          {list.length}
        </Badge>
      </div>
      <div className="flex gap-2">
        <Input
          placeholder={placeholder || (effectiveHindi ? "नया बिंदु जोड़ें..." : "Add new bullet point...")}
          value={newItem}
          onChange={(e) => setNewItem(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              add();
            }
          }}
          className={`h-7 text-xs ${effectiveHindi ? "font-hindi" : ""}`}
        />
        <Button size="sm" variant="outline" onClick={add} className="h-7 text-xs px-2.5 shrink-0">
          <Plus className="size-3" />
        </Button>
      </div>
      <div className="space-y-1.5">
        {list.map((item, idx) => (
          <div
            key={idx}
            className="flex items-center gap-0.5 pl-0.5 pr-1 py-0.5 rounded-md border border-border/80 bg-background text-xs hover:border-border transition-colors"
          >
            <span className="text-[9px] text-muted-foreground/60 w-4 text-center shrink-0 select-none">{idx + 1}</span>
            <Input
              value={item}
              onChange={(e) => {
                const next = [...list];
                next[idx] = e.target.value;
                onChange(next);
              }}
              className={`h-6 text-[11px] border-none focus-visible:ring-0 px-0.5 shadow-none bg-transparent ${
                effectiveHindi ? "font-hindi" : ""
              }`}
              placeholder={placeholder}
            />
            <Button
              size="icon"
              variant="ghost"
              className="size-6 shrink-0"
              disabled={idx === 0}
              onClick={() => onChange(moveRepeaterItem(list, idx, "up"))}
              title="Move up"
            >
              <ArrowUp className="size-3" />
            </Button>
            <Button
              size="icon"
              variant="ghost"
              className="size-6 shrink-0"
              disabled={idx === list.length - 1}
              onClick={() => onChange(moveRepeaterItem(list, idx, "down"))}
              title="Move down"
            >
              <ArrowDown className="size-3" />
            </Button>
            <Button
              size="icon"
              variant="ghost"
              className="size-6 shrink-0 text-destructive"
              onClick={() => onChange(list.filter((_, i) => i !== idx))}
              title="Remove"
            >
              <Trash2 className="size-3" />
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ----------------------- bilingual blob binding ----------------------- */

/**
 * Props contract used by every Department-module content editor:
 *  - contentEn / contentHi: the two locale shapes for pageContent
 *  - onPatch(lo, nextLo): partial update of a single locale shape
 */
export interface ContentEditorProps {
  contentEn: any;
  contentHi: any;
  onPatch: (locale: Locale, next: any) => void;
}

/** Internal hook: keeps UI bound onto one locale object with patch semantics. */
export function useLocaleBinding({ contentEn, contentHi, onPatch }: ContentEditorProps) {
  const [locale, setLocale] = useState<Locale>("en");
  const current = locale === "en" ? contentEn : contentHi;

  const patchPath = (path: string, value: any) => {
    const next = setPath(current ?? {}, path, value);
    onPatch(locale, next);
  };

  const patchArray = (path: string, nextArray: any[]) => {
    patchPath(path, nextArray);
  };

  const harmonize = () => {
    let updatedHi = contentHi || {};
    const discrepancies = computeBilingualDiscrepancies(contentEn, contentHi);
    discrepancies.forEach((d) => {
      updatedHi = harmonizeHindiArray(contentEn, updatedHi, d.path);
    });
    onPatch("hi", updatedHi);
    toast.success("Harmonized Hindi array items to match English!");
  };

  return { locale, setLocale, current, patchPath, patchArray, harmonize };
}
