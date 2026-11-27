import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { FileQuestion, Home, ArrowLeft } from "lucide-react";

export default function AdminNotFound() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center p-4">
      <Card className="max-w-md w-full border-border bg-card text-card-foreground shadow-xl rounded-2xl text-center p-6">
        <div className="size-14 rounded-2xl bg-muted/60 text-muted-foreground border border-border flex items-center justify-center mx-auto mb-3">
          <FileQuestion className="size-7" />
        </div>
        <CardTitle className="text-lg font-bold text-foreground">
          Module or Record Not Found
        </CardTitle>
        <CardDescription className="text-xs text-muted-foreground pt-1.5 leading-relaxed">
          The administrative module, sub-page, or entity you are looking for does not exist or may have been deleted.
        </CardDescription>

        <div className="flex items-center justify-center gap-2 pt-6">
          <Button size="sm" asChild className="h-9 text-xs font-semibold gap-1.5 bg-primary text-primary-foreground">
            <Link href="/admin">
              <Home className="size-3.5" />
              Return to Dashboard
            </Link>
          </Button>
        </div>
      </Card>
    </div>
  );
}
