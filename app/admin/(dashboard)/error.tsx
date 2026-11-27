"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { AlertCircle, RefreshCw, Home, ShieldAlert } from "lucide-react";
import Link from "next/link";

interface AdminErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function AdminDashboardError({ error, reset }: AdminErrorProps) {
  useEffect(() => {
    // Log error securely with digest for administrative tracing
    console.error("[Admin Portal Error Boundary]:", {
      message: error?.message,
      digest: error?.digest,
      timestamp: new Date().toISOString(),
    });
  }, [error]);

  return (
    <div className="min-h-[60vh] flex items-center justify-center p-4">
      <Card className="max-w-md w-full border-destructive/20 bg-card text-card-foreground shadow-xl rounded-2xl overflow-hidden">
        <CardHeader className="text-center pb-2">
          <div className="size-14 rounded-2xl bg-destructive/10 text-destructive border border-destructive/20 flex items-center justify-center mx-auto mb-3">
            <ShieldAlert className="size-7" />
          </div>
          <CardTitle className="text-lg font-bold text-foreground">
            Administrative Portal Error
          </CardTitle>
          <CardDescription className="text-xs text-muted-foreground pt-1">
            An unexpected error occurred while loading this administrative view. Your session and data remain secure.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4 pt-2">
          {error?.digest && (
            <div className="p-2.5 rounded-lg bg-muted/50 border border-border text-center">
              <span className="text-[10px] text-muted-foreground font-mono">
                Error Reference ID: <strong className="text-foreground">{error.digest}</strong>
              </span>
            </div>
          )}

          <div className="flex flex-col sm:flex-row items-center gap-2 pt-2">
            <Button
              type="button"
              onClick={() => reset()}
              className="w-full sm:flex-1 h-9 text-xs font-semibold gap-1.5 bg-primary text-primary-foreground hover:bg-primary/90"
            >
              <RefreshCw className="size-3.5" />
              Try Again
            </Button>
            <Button
              variant="outline"
              size="sm"
              asChild
              className="w-full sm:w-auto h-9 text-xs gap-1.5 border-border bg-background"
            >
              <Link href="/admin">
                <Home className="size-3.5" />
                Dashboard Home
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
