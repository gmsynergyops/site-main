"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@shared/lib/utils";

export interface IconButtonProps extends Omit<React.ComponentProps<typeof Button>, "children"> {
  /**
   * Mandatory accessible label for screen readers.
   * Icon-only buttons MUST declare this to comply with WCAG 2.2 SC 4.1.2.
   */
  "aria-label": string;
  icon: React.ReactNode;
  tooltip?: string;
  children?: React.ReactNode;
}

/**
 * Accessible Icon Button ensuring minimum 44x44px touch target on mobile/touch interfaces
 * while retaining a compact visual appearance on desktop screens.
 */
export const IconButton = React.forwardRef<HTMLButtonElement, IconButtonProps>(
  ({ className, icon, children, "aria-label": ariaLabel, size = "icon", variant = "ghost", ...props }, ref) => {
    return (
      <Button
        ref={ref}
        variant={variant}
        size={size}
        aria-label={ariaLabel}
        className={cn(
          // Touch Target: Minimum 44x44px hit-box on touch/mobile, compact on desktop
          "relative min-h-[44px] min-w-[44px] sm:min-h-[36px] sm:min-w-[36px] p-2 inline-flex items-center justify-center transition-colors rounded-lg",
          "focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-hidden",
          className
        )}
        {...props}
      >
        {icon}
        {children}
      </Button>
    );
  }
);

IconButton.displayName = "IconButton";
