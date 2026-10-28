import { getSession } from "@/lib/auth";
import { canAccessModule } from "@/lib/rbac";
import { redirect } from "next/navigation";
import CareersClient from "./careers-client";

export default async function CareersPage() {
  const session = await getSession();

  // Strict server-side RBAC guard: Only roles with careers permission can view
  if (!session || !canAccessModule(session, "careers")) {
    redirect("/admin");
  }

  return <CareersClient />;
}
