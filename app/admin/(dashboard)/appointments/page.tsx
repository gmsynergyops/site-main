import { getSession } from "@features/users/lib/auth";
import { canAccessModule } from "@features/users/lib/rbac";
import { redirect } from "next/navigation";
import AppointmentsClient from "@features/appointments/components/admin/appointments-client";

export default async function AppointmentsPage() {
  const session = await getSession();

  // Strict server-side RBAC guard: Only roles with appointments permission can view
  if (!session || !canAccessModule(session, "appointments")) {
    redirect("/admin");
  }

  return <AppointmentsClient />;
}
