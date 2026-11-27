import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent, CardHeader } from "@/components/ui/card";

export default function AdminDashboardLoading() {
  return (
    <div className="space-y-6 animate-in fade-in-50 duration-200">
      {/* Hero Banner Skeleton */}
      <div className="rounded-2xl border border-border bg-card/60 p-6 sm:p-8 space-y-3">
        <Skeleton className="h-5 w-36 rounded-full bg-muted/70" />
        <Skeleton className="h-8 w-64 rounded-lg bg-muted/80" />
        <Skeleton className="h-4 w-full max-w-md rounded-md bg-muted/60" />
      </div>

      {/* Metric Cards Skeleton Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        {Array.from({ length: 4 }).map((_, idx) => (
          <Card key={`kpi-skeleton-${idx}`} className="rounded-xl border-border bg-card/60">
            <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
              <Skeleton className="h-3.5 w-24 bg-muted/70" />
              <Skeleton className="size-8 rounded-lg bg-muted/60" />
            </CardHeader>
            <CardContent className="space-y-2">
              <Skeleton className="h-7 w-16 bg-muted/80" />
              <Skeleton className="h-3 w-32 bg-muted/50" />
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Main Table / Content Skeleton */}
      <Card className="rounded-xl border-border bg-card/60 overflow-hidden">
        <div className="p-4 border-b border-border flex items-center justify-between">
          <Skeleton className="h-5 w-40 bg-muted/70" />
          <Skeleton className="h-8 w-28 bg-muted/60 rounded-lg" />
        </div>
        <div className="p-6 space-y-4">
          {Array.from({ length: 5 }).map((_, idx) => (
            <div key={`row-skel-${idx}`} className="flex items-center justify-between gap-4">
              <Skeleton className="h-4 w-44 bg-muted/60" />
              <Skeleton className="h-4 w-28 bg-muted/50" />
              <Skeleton className="h-4 w-32 bg-muted/50" />
              <Skeleton className="h-6 w-20 rounded-full bg-muted/60" />
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
