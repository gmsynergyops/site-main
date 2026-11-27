'use client';

import type { LucideIcon } from 'lucide-react';
import { patientEducationIconMap } from '@features/health-library/data/cms-json/usePatientEducationData';

/**
 * Renders a patient-education repeater item's lucide icon, colored by the
 * MongoDB-stored Tailwind class (`item.iconColor`, e.g. "text-emerald-600").
 *
 * Tailwind v4 only emits classes that appear literally in source files —
 * all palette strings live in `features/health-library/lib/icon-colors.ts`,
 * so the scanner picks them up even though they are applied dynamically here.
 * When `iconColor` is empty, `fallbackColor` (the page's original per-icon
 * default) keeps legacy data looking the same as before.
 */
export function PatientEducationIcon({
  item,
  fallbackIcon,
  fallbackColor,
  className,
}: {
  /** Item from the tips/stages/treatments arrays (tolerates legacy shapes). */
  item?: { iconKey?: unknown; iconColor?: unknown } | null;
  /** Rendered when the item has no valid iconKey. */
  fallbackIcon?: LucideIcon;
  /** Applied when the item has no stored iconColor. */
  fallbackColor?: string;
  /** Optional className override instead of color resolution. */
  className?: string;
}) {
  const record = (item ?? {}) as { iconKey?: unknown; iconColor?: unknown };
  const iconKey = typeof record.iconKey === 'string' ? record.iconKey : '';
  const iconColor = typeof record.iconColor === 'string' ? record.iconColor : '';
  const Icon = patientEducationIconMap[iconKey] ?? fallbackIcon;
  if (!Icon) return null;
  return <Icon className={className ?? (iconColor || fallbackColor)} />;
}
