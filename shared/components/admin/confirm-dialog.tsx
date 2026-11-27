"use client";

import * as React from "react";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogCancel,
  AlertDialogAction,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Loader2, AlertTriangle, Info } from "lucide-react";

export interface ConfirmDialogProps {
  /** Supports both isOpen and standard Radix open prop */
  isOpen?: boolean;
  open?: boolean;
  /** Supports both onClose and standard Radix onOpenChange prop */
  onClose?: () => void;
  onOpenChange?: (open: boolean) => void;
  onConfirm: (reason?: string) => void | Promise<void>;
  title: string;
  description: React.ReactNode;
  confirmLabel?: string;
  confirmText?: string;
  cancelLabel?: string;
  cancelText?: string;
  variant?: "destructive" | "default";
  loading?: boolean;
  /** Optional reason selection / input (e.g. for cancellation or deletion audit) */
  requireReason?: boolean;
  reasonLabel?: string;
  reasonOptions?: { value: string; label: string }[];
  reasonPlaceholder?: string;
}

export function ConfirmDialog({
  isOpen,
  open,
  onClose,
  onOpenChange,
  onConfirm,
  title,
  description,
  confirmLabel,
  confirmText,
  cancelLabel,
  cancelText,
  variant = "destructive",
  loading = false,
  requireReason = false,
  reasonLabel = "Reason for this action",
  reasonOptions,
  reasonPlaceholder = "Select a reason or enter details...",
}: ConfirmDialogProps) {
  const isDialogOpen = open !== undefined ? open : (isOpen ?? false);
  const effectiveConfirmLabel = confirmText || confirmLabel || "Confirm";
  const effectiveCancelLabel = cancelText || cancelLabel || "Cancel";

  const handleClose = React.useCallback(() => {
    if (onOpenChange) onOpenChange(false);
    if (onClose) onClose();
  }, [onClose, onOpenChange]);

  const [selectedReason, setSelectedReason] = React.useState<string>("");
  const [customReason, setCustomReason] = React.useState<string>("");
  const [internalLoading, setInternalLoading] = React.useState(false);

  React.useEffect(() => {
    if (isDialogOpen) {
      setSelectedReason(reasonOptions?.[0]?.value || "");
      setCustomReason("");
      setInternalLoading(false);
    }
  }, [isDialogOpen, reasonOptions]);

  const isLoading = loading || internalLoading;

  const handleConfirm = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (isLoading) return;

    const finalReason =
      selectedReason === "other" || !reasonOptions?.length
        ? customReason.trim()
        : selectedReason;

    try {
      setInternalLoading(true);
      await onConfirm(finalReason || undefined);
      handleClose();
    } catch {
      // Handled by caller's toast
    } finally {
      setInternalLoading(false);
    }
  };

  const isConfirmDisabled =
    isLoading ||
    (requireReason &&
      (!selectedReason || (selectedReason === "other" && !customReason.trim())));

  return (
    <AlertDialog open={isDialogOpen} onOpenChange={(openVal) => !isLoading && !openVal && handleClose()}>
      <AlertDialogContent className="sm:max-w-md bg-card border-border text-card-foreground shadow-2xl">
        <AlertDialogHeader className="space-y-2">
          <div className="flex items-center gap-2.5">
            <div
              className={`size-9 rounded-xl flex items-center justify-center shrink-0 ${
                variant === "destructive"
                  ? "bg-destructive/15 text-destructive"
                  : "bg-primary/15 text-primary"
              }`}
            >
              {variant === "destructive" ? (
                <AlertTriangle className="size-4.5" />
              ) : (
                <Info className="size-4.5" />
              )}
            </div>
            <AlertDialogTitle className="text-base font-bold text-foreground">
              {title}
            </AlertDialogTitle>
          </div>
          <AlertDialogDescription className="text-xs text-muted-foreground leading-relaxed pt-1">
            {description}
          </AlertDialogDescription>
        </AlertDialogHeader>

        {requireReason && (
          <div className="space-y-3 py-2">
            <Label className="text-xs font-semibold text-foreground">
              {reasonLabel}
            </Label>
            {reasonOptions && reasonOptions.length > 0 ? (
              <div className="space-y-2">
                <Select value={selectedReason} onValueChange={setSelectedReason}>
                  <SelectTrigger className="h-9 text-xs border-border bg-background">
                    <SelectValue placeholder={reasonPlaceholder} />
                  </SelectTrigger>
                  <SelectContent className="border-border bg-popover">
                    {reasonOptions.map((opt) => (
                      <SelectItem key={opt.value} value={opt.value} className="text-xs">
                        {opt.label}
                      </SelectItem>
                    ))}
                    <SelectItem value="other" className="text-xs">
                      Other / Custom Reason
                    </SelectItem>
                  </SelectContent>
                </Select>

                {selectedReason === "other" && (
                  <Input
                    placeholder="Specify custom reason..."
                    value={customReason}
                    onChange={(e) => setCustomReason(e.target.value)}
                    className="h-9 text-xs border-border bg-background"
                    autoFocus
                  />
                )}
              </div>
            ) : (
              <Input
                placeholder={reasonPlaceholder}
                value={customReason}
                onChange={(e) => setCustomReason(e.target.value)}
                className="h-9 text-xs border-border bg-background"
              />
            )}
          </div>
        )}

        <AlertDialogFooter className="mt-4 gap-2 sm:gap-0">
          <AlertDialogCancel
            disabled={isLoading}
            onClick={handleClose}
            className="text-xs h-9 border-border bg-background hover:bg-muted text-foreground"
          >
            {effectiveCancelLabel}
          </AlertDialogCancel>
          <Button
            type="button"
            disabled={isConfirmDisabled}
            onClick={handleConfirm}
            className={`text-xs h-9 font-semibold gap-1.5 ${
              variant === "destructive"
                ? "bg-destructive text-destructive-foreground hover:bg-destructive/90 shadow-xs"
                : "bg-primary text-primary-foreground hover:bg-primary/90"
            }`}
          >
            {isLoading ? (
              <>
                <Loader2 className="size-3.5 animate-spin" />
                Processing...
              </>
            ) : (
              effectiveConfirmLabel
            )}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

/**
 * Imperative Hook for ConfirmDialog
 */
interface UseConfirmOptions {
  title: string;
  description: React.ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: "destructive" | "default";
  requireReason?: boolean;
  reasonLabel?: string;
  reasonOptions?: { value: string; label: string }[];
}

export function useConfirm() {
  const [state, setState] = React.useState<{
    isOpen: boolean;
    options: UseConfirmOptions;
    resolve: ((value: { confirmed: boolean; reason?: string }) => void) | null;
  }>({
    isOpen: false,
    options: { title: "", description: "" },
    resolve: null,
  });

  const confirm = React.useCallback(
    (options: UseConfirmOptions): Promise<{ confirmed: boolean; reason?: string }> => {
      return new Promise((resolve) => {
        setState({
          isOpen: true,
          options,
          resolve,
        });
      });
    },
    []
  );

  const handleClose = React.useCallback(() => {
    state.resolve?.({ confirmed: false });
    setState((prev) => ({ ...prev, isOpen: false, resolve: null }));
  }, [state]);

  const handleConfirm = React.useCallback(
    (reason?: string) => {
      state.resolve?.({ confirmed: true, reason });
      setState((prev) => ({ ...prev, isOpen: false, resolve: null }));
    },
    [state]
  );

  const DialogComponent = React.useCallback(
    () => (
      <ConfirmDialog
        isOpen={state.isOpen}
        onClose={handleClose}
        onConfirm={handleConfirm}
        title={state.options.title}
        description={state.options.description}
        confirmLabel={state.options.confirmLabel}
        cancelLabel={state.options.cancelLabel}
        variant={state.options.variant}
        requireReason={state.options.requireReason}
        reasonLabel={state.options.reasonLabel}
        reasonOptions={state.options.reasonOptions}
      />
    ),
    [state, handleClose, handleConfirm]
  );

  return { confirm, ConfirmDialogComponent: DialogComponent };
}
