"use client";

import * as React from "react";
import { Input } from "@/components/ui/input";
import { Search, X } from "lucide-react";
import { cn } from "@shared/lib/utils";

export interface AdminSearchInputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "onChange"> {
  /**
   * Mandatory accessible label for screen readers.
   * Required to satisfy WCAG 2.2 SC 3.3.2.
   */
  label: string;
  value: string;
  onChange: (value: string) => void;
  onClear?: () => void;
  className?: string;
  wrapperClassName?: string;
}

export const AdminSearchInput = React.forwardRef<HTMLInputElement, AdminSearchInputProps>(
  ({ label, value, onChange, onClear, className, wrapperClassName, placeholder, ...props }, ref) => {
    const handleClear = () => {
      onChange("");
      onClear?.();
    };

    return (
      <div className={cn("relative w-full flex items-center", wrapperClassName)}>
        <label className="sr-only">{label}</label>
        <Search
          className="absolute left-3 size-4 text-muted-foreground pointer-events-none"
          aria-hidden="true"
        />
        <Input
          ref={ref}
          type="search"
          aria-label={label}
          placeholder={placeholder || label}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={cn(
            "pl-9 pr-9 h-9 text-xs border-border bg-background placeholder:text-muted-foreground/70",
            "focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-hidden",
            className
          )}
          {...props}
        />
        {value && (
          <button
            type="button"
            onClick={handleClear}
            aria-label="Clear search"
            className="absolute right-2.5 size-5 flex items-center justify-center rounded-md text-muted-foreground hover:text-foreground hover:bg-muted/60 transition-colors"
          >
            <X className="size-3.5" />
          </button>
        )}
      </div>
    );
  }
);

AdminSearchInput.displayName = "AdminSearchInput";
