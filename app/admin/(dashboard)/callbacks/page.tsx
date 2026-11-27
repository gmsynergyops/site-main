import { getSession } from "@features/users/lib/auth";
import { canAccessModule } from "@features/users/lib/rbac";
import { redirect } from "next/navigation";
import CallbacksClient from "@features/callbacks/components/admin/callbacks-client";

export default async function CallbacksPage() {
  const session = await getSession();

  // Strict server-side RBAC guard: Only roles with callbacks permission can view
  if (!session || !canAccessModule(session, "callbacks")) {
    redirect("/admin");
  }

  return <CallbacksClient />;
}
