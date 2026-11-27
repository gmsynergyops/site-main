/**
 * Icon color palette for Patient Education items — Tailwind v4 safe.
 *
 * IMPORTANT: every class string below is written out LITERALLY (never
 * `text-${hue}-${shade}` composed at runtime). Tailwind v4's source scanner
 * only picks up class names that appear verbatim in source files, so this
 * file doubles as the safelist — the scanner reads it and emits all of these
 * utilities even though they are only referenced dynamically via
 * `item.iconColor` from MongoDB data.
 *
 * Shades 300–700 are the light-mode-friendly range: icons render inside
 * `bg-white/80` circles on light-gray cards on the public pages, so very
 * light (50–200) and very dark (800–950) tones are excluded.
 */

export const ICON_COLOR_SHADES = [300, 400, 500, 600, 700] as const;

export const ICON_COLOR_HUES = [
  "red",
  "orange",
  "amber",
  "yellow",
  "lime",
  "green",
  "emerald",
  "teal",
  "cyan",
  "sky",
  "blue",
  "indigo",
  "violet",
  "purple",
  "fuchsia",
  "pink",
  "rose",
  "slate",
  "gray",
  "zinc",
  "neutral",
  "stone",
] as const;

export type IconColorHue = (typeof ICON_COLOR_HUES)[number];

/** All palette classes — LITERAL strings only (Tailwind scanner requirement). */
export const ICON_COLOR_CLASSES = [
  // red
  "text-red-300",
  "text-red-400",
  "text-red-500",
  "text-red-600",
  "text-red-700",
  // orange
  "text-orange-300",
  "text-orange-400",
  "text-orange-500",
  "text-orange-600",
  "text-orange-700",
  // amber
  "text-amber-300",
  "text-amber-400",
  "text-amber-500",
  "text-amber-600",
  "text-amber-700",
  // yellow
  "text-yellow-300",
  "text-yellow-400",
  "text-yellow-500",
  "text-yellow-600",
  "text-yellow-700",
  // lime
  "text-lime-300",
  "text-lime-400",
  "text-lime-500",
  "text-lime-600",
  "text-lime-700",
  // green
  "text-green-300",
  "text-green-400",
  "text-green-500",
  "text-green-600",
  "text-green-700",
  // emerald
  "text-emerald-300",
  "text-emerald-400",
  "text-emerald-500",
  "text-emerald-600",
  "text-emerald-700",
  // teal
  "text-teal-300",
  "text-teal-400",
  "text-teal-500",
  "text-teal-600",
  "text-teal-700",
  // cyan
  "text-cyan-300",
  "text-cyan-400",
  "text-cyan-500",
  "text-cyan-600",
  "text-cyan-700",
  // sky
  "text-sky-300",
  "text-sky-400",
  "text-sky-500",
  "text-sky-600",
  "text-sky-700",
  // blue
  "text-blue-300",
  "text-blue-400",
  "text-blue-500",
  "text-blue-600",
  "text-blue-700",
  // indigo
  "text-indigo-300",
  "text-indigo-400",
  "text-indigo-500",
  "text-indigo-600",
  "text-indigo-700",
  // violet
  "text-violet-300",
  "text-violet-400",
  "text-violet-500",
  "text-violet-600",
  "text-violet-700",
  // purple
  "text-purple-300",
  "text-purple-400",
  "text-purple-500",
  "text-purple-600",
  "text-purple-700",
  // fuchsia
  "text-fuchsia-300",
  "text-fuchsia-400",
  "text-fuchsia-500",
  "text-fuchsia-600",
  "text-fuchsia-700",
  // pink
  "text-pink-300",
  "text-pink-400",
  "text-pink-500",
  "text-pink-600",
  "text-pink-700",
  // rose
  "text-rose-300",
  "text-rose-400",
  "text-rose-500",
  "text-rose-600",
  "text-rose-700",
  // slate
  "text-slate-300",
  "text-slate-400",
  "text-slate-500",
  "text-slate-600",
  "text-slate-700",
  // gray
  "text-gray-300",
  "text-gray-400",
  "text-gray-500",
  "text-gray-600",
  "text-gray-700",
  // zinc
  "text-zinc-300",
  "text-zinc-400",
  "text-zinc-500",
  "text-zinc-600",
  "text-zinc-700",
  // neutral
  "text-neutral-300",
  "text-neutral-400",
  "text-neutral-500",
  "text-neutral-600",
  "text-neutral-700",
  // stone
  "text-stone-300",
  "text-stone-400",
  "text-stone-500",
  "text-stone-600",
  "text-stone-700",
] as const;

export type IconColorClass = (typeof ICON_COLOR_CLASSES)[number];

const ICON_COLOR_SET: ReadonlySet<string> = new Set<string>(ICON_COLOR_CLASSES);

/** Type guard — validates a stored `item.iconColor` value against the palette. */
export function isIconColorClass(value: string): value is IconColorClass {
  return ICON_COLOR_SET.has(value);
}

/**
 * Tailwind v4 exposes every theme color as a CSS variable:
 * `--color-<hue>-<shade>`. Used for swatch backgrounds in the admin picker
 * (safe to compose at runtime — this is a style value, not a class name).
 */
export function swatchColorFor(className: string): string {
  // "text-emerald-600" -> "var(--color-emerald-600)"
  if (className.startsWith("text-")) {
    return `var(--color-${className.slice("text-".length)})`;
  }
  return "transparent";
}

/** Formatted label for a class, e.g. "text-emerald-600" -> "emerald-600". */
export function iconColorLabel(className: string): string {
  return className.startsWith("text-") ? className.slice("text-".length) : className;
}
