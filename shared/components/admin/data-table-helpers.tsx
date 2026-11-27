"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { TableRow, TableCell } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import {
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  ChevronLeft,
  ChevronRight,
  Inbox,
  FilterX,
} from "lucide-react";
import { cn } from "@shared/lib/utils";

// ----------------------------------------------------
// 1. Sortable Column Header
// ----------------------------------------------------
export interface DataTableColumnHeaderProps {
  title: string;
  field: string;
  currentSortField?: string;
  currentSortOrder?: "asc" | "desc";
  onSort: (field: string) => void;
  className?: string;
}

export function DataTableColumnHeader({
  title,
  field,
  currentSortField,
  currentSortOrder = "asc",
  onSort,
  className,
}: DataTableColumnHeaderProps) {
  const isSorted = currentSortField === field;

  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      onClick={() => onSort(field)}
      className={cn(
        "-ml-2.5 h-8 data-[state=open]:bg-accent text-xs font-semibold hover:text-foreground",
        isSorted ? "text-foreground font-bold" : "text-muted-foreground",
        className
      )}
      aria-sort={
        isSorted ? (currentSortOrder === "asc" ? "ascending" : "descending") : "none"
      }
    >
      <span>{title}</span>
      {isSorted ? (
        currentSortOrder === "asc" ? (
          <ArrowUp className="ml-1.5 size-3.5 text-primary" />
        ) : (
          <ArrowDown className="ml-1.5 size-3.5 text-primary" />
        )
      ) : (
        <ArrowUpDown className="ml-1.5 size-3 opacity-40 hover:opacity-100" />
      )}
    </Button>
  );
}

// ----------------------------------------------------
// 2. Data Table Pagination Footer
// ----------------------------------------------------
export interface DataTablePaginationProps {
  page: number;
  pageSize: number;
  totalCount: number;
  onPageChange: (newPage: number) => void;
  onPageSizeChange?: (newPageSize: number) => void;
  pageSizeOptions?: number[];
  className?: string;
}

export function DataTablePagination({
  page,
  pageSize,
  totalCount,
  onPageChange,
  onPageSizeChange,
  pageSizeOptions = [10, 25, 50, 100],
  className,
}: DataTablePaginationProps) {
  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));
  const startRow = totalCount === 0 ? 0 : (page - 1) * pageSize + 1;
  const endRow = Math.min(page * pageSize, totalCount);

  return (
    <div
      className={cn(
        "flex flex-col sm:flex-row items-center justify-between gap-3 px-4 py-3 border-t border-border bg-card/50 text-xs text-muted-foreground",
        className
      )}
    >
      <div className="flex items-center gap-2">
        <span>
          Showing <strong className="text-foreground">{startRow}</strong> to{" "}
          <strong className="text-foreground">{endRow}</strong> of{" "}
          <strong className="text-foreground">{totalCount}</strong> records
        </span>
      </div>

      <div className="flex items-center gap-4">
        {onPageSizeChange && (
          <div className="flex items-center gap-1.5">
            <span className="hidden sm:inline">Rows per page:</span>
            <Select
              value={String(pageSize)}
              onValueChange={(val) => onPageSizeChange(Number(val))}
            >
              <SelectTrigger className="h-8 w-[70px] text-xs border-border bg-background">
                <SelectValue placeholder={String(pageSize)} />
              </SelectTrigger>
              <SelectContent className="border-border bg-popover">
                {pageSizeOptions.map((sz) => (
                  <SelectItem key={sz} value={String(sz)} className="text-xs">
                    {sz}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}

        <div className="flex items-center gap-1">
          <span className="mr-2">
            Page <strong className="text-foreground">{page}</strong> of{" "}
            <strong className="text-foreground">{totalPages}</strong>
          </span>

          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={() => onPageChange(page - 1)}
            disabled={page <= 1}
            aria-label="Previous page"
            className="size-8 border-border bg-background"
          >
            <ChevronLeft className="size-4" />
          </Button>

          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={() => onPageChange(page + 1)}
            disabled={page >= totalPages}
            aria-label="Next page"
            className="size-8 border-border bg-background"
          >
            <ChevronRight className="size-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}

// ----------------------------------------------------
// 3. Shimmer Loading Rows
// ----------------------------------------------------
export function DataTableSkeletonRows({
  columns = 5,
  rows = 5,
}: {
  columns?: number;
  rows?: number;
}) {
  return (
    <>
      {Array.from({ length: rows }).map((_, rIdx) => (
        <TableRow key={`skeleton-row-${rIdx}`} className="border-border hover:bg-transparent">
          {Array.from({ length: columns }).map((_, cIdx) => (
            <TableCell key={`skeleton-cell-${rIdx}-${cIdx}`} className="py-3.5 px-4">
              <Skeleton className="h-4 w-full max-w-[140px] bg-muted/60" />
            </TableCell>
          ))}
        </TableRow>
      ))}
    </>
  );
}

// ----------------------------------------------------
// 4. Empty State
// ----------------------------------------------------
export function DataTableEmptyState({
  title = "No records found",
  description = "No items match your search or filter criteria.",
  onClearFilters,
}: {
  title?: string;
  description?: string;
  onClearFilters?: () => void;
}) {
  return (
    <div className="p-12 text-center flex flex-col items-center justify-center space-y-3">
      <div className="size-12 rounded-2xl bg-muted/40 border border-border flex items-center justify-center text-muted-foreground">
        <Inbox className="size-6 opacity-60" />
      </div>
      <div className="space-y-1">
        <h4 className="text-sm font-semibold text-foreground">{title}</h4>
        <p className="text-xs text-muted-foreground max-w-sm">{description}</p>
      </div>
      {onClearFilters && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onClearFilters}
          className="text-xs gap-1.5 mt-2 border-border bg-background"
        >
          <FilterX className="size-3.5" />
          Reset Filters
        </Button>
      )}
    </div>
  );
}
