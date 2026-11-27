"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import type { SessionPayload } from "@features/users/lib/auth";
import AdminShell from "./admin-shell";

export default function AdminAuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<SessionPayload | null>(null);

  useEffect(() => {
    let cancelled = false;

    fetch("/api/admin/auth/me", { credentials: "include" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (cancelled) return;
        if (!data?.authenticated || !data?.user) {
          router.replace("/admin/login");
          return;
        }
        setUser(data.user);
      })
      .catch(() => {
        if (!cancelled) {
          router.replace("/admin/login");
        }
      });

    return () => {
      cancelled = true;
    };
  }, [router]);

  if (!user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background text-sm text-muted-foreground">
        Verifying session...
      </div>
    );
  }

  return <AdminShell user={user}>{children}</AdminShell>;
}
