import { getSession } from "@features/users/lib/auth";
import { canAccessModule } from "@features/users/lib/rbac";
import { redirect } from "next/navigation";
import UsersManagementClient from "@features/users/components/admin/users-client";

export default async function UsersManagementPage() {
  const session = await getSession();

  // Strict server-side RBAC guard: Only super_admin can view staff management
  if (!session || !canAccessModule(session, "users")) {
    redirect("/admin");
  }

  return <UsersManagementClient />;
}
