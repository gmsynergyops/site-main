import { redirect } from "next/navigation";
import { getSession } from "@features/users/lib/auth";
import AdminShell from "./admin-shell";


export default async function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();

  if (!session) {
    redirect("/admin/login");
  }

  return <AdminShell user={session}>{children}</AdminShell>;
}
