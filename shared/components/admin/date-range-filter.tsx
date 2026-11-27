"use client";

import React from "react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { Calendar } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export const DATE_FILTER_OPTIONS = [
  { value: "all", label: "All Time" },
  { value: "today", label: "Today" },
  { value: "yesterday", label: "Yesterday" },
  { value: "7days", label: "Last 7 Days" },
  { value: "thisWeek", label: "This Week" },
  { value: "thisMonth", label: "This Month" },
] as const;

export type DateFilterValue = (typeof DATE_FILTER_OPTIONS)[number]["value"];

interface DateRangeFilterProps {
  value?: string;
  onChange?: (val: string) => void;
  syncWithUrl?: boolean;
  className?: string;
}

export function DateRangeFilter({
  value,
  onChange,
  syncWithUrl = true,
  className = "w-[160px]",
}: DateRangeFilterProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const currentVal = value || searchParams.get("dateFilter") || "all";

  const handleChange = (newVal: string) => {
    if (onChange) {
      onChange(newVal);
    }

    if (syncWithUrl) {
      const params = new URLSearchParams(searchParams.toString());
      if (newVal === "all") {
        params.delete("dateFilter");
      } else {
        params.set("dateFilter", newVal);
      }
      params.set("page", "1"); // Reset pagination on filter change
      router.push(`${pathname}?${params.toString()}`);
    }
  };

  return (
    <Select value={currentVal} onValueChange={handleChange}>
      <SelectTrigger
        className={`h-9 text-xs sm:text-sm font-medium border-border/80 bg-background ${className}`}
        aria-label="Filter records by date range"
      >
        <div className="flex items-center gap-1.5 truncate">
          <Calendar className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
          <SelectValue placeholder="Date range" />
        </div>
      </SelectTrigger>
      <SelectContent align="end">
        {DATE_FILTER_OPTIONS.map((opt) => (
          <SelectItem key={opt.value} value={opt.value} className="text-xs sm:text-sm cursor-pointer">
            {opt.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
