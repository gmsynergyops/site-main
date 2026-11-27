"use client";

import React from "react";
import { Badge } from "@/components/ui/badge";
import {
  PAGE_CATEGORIES,
  AVAILABLE_PAGES,
  type AvailablePage,
} from "@features/cms/constants/cms-pages";

interface CmsPageSelectorProps {
  selectedCategory: string;
  onSelectCategory: (catId: string) => void;
  selectedPage: string;
  onSelectPage: (pageSlug: string) => void;
}

export function CmsPageSelector({
  selectedCategory,
  onSelectCategory,
  selectedPage,
  onSelectPage,
}: CmsPageSelectorProps) {
  const filteredPages = AVAILABLE_PAGES.filter(
    (p) => selectedCategory === "all" || p.category === selectedCategory
  );

  return (
    <div className="space-y-4">
      {/* Category Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b pb-2">
        {PAGE_CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => onSelectCategory(cat.id)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              selectedCategory === cat.id
                ? "bg-primary text-primary-foreground shadow-sm"
                : "bg-muted/60 text-muted-foreground hover:bg-muted hover:text-foreground"
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Dedicated Page Selection Hub Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-3">
        {filteredPages.map((page: AvailablePage) => {
          const Icon = page.icon;
          const isSelected = selectedPage === page.slug;
          return (
            <button
              key={page.slug}
              type="button"
              onClick={() => onSelectPage(page.slug)}
              className={`p-3 rounded-xl border text-left transition-all flex flex-col justify-between gap-2.5 ${
                isSelected
                  ? "bg-primary text-primary-foreground border-primary shadow-sm"
                  : "bg-card hover:bg-muted/50 border-border/70 text-foreground"
              }`}
            >
              <div className="flex items-center justify-between w-full">
                <div
                  className={`p-1.5 rounded-lg ${
                    isSelected ? "bg-white/20 text-white" : "bg-primary/10 text-primary"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                </div>
                {isSelected && (
                  <Badge variant="secondary" className="bg-white/20 text-white text-[10px] px-1.5 py-0">
                    Active
                  </Badge>
                )}
              </div>

              <div>
                <h4 className="font-bold text-xs leading-tight line-clamp-1">{page.label}</h4>
                <p
                  className={`text-[10px] line-clamp-1 mt-0.5 ${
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
    </div>
  );
}

