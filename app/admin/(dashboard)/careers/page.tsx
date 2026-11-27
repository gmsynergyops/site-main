import { getSession } from "@features/users/lib/auth";
import { canAccessModule } from "@features/users/lib/rbac";
import { redirect } from "next/navigation";
import CareersClient from "@features/careers/components/admin/careers-client";

export default async function CareersPage() {
  const session = await getSession();

  // Strict server-side RBAC guard: Only roles with careers permission can view
  if (!session || !canAccessModule(session, "careers")) {
    redirect("/admin");
  }

  return <CareersClient />;
}
