import { AdminShell } from "@/components/admin/AdminShell";
import { getAdminPath, requireAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const user = await requireAdmin();
  return (
    <AdminShell base={getAdminPath()} email={user.email ?? ""}>
      {children}
    </AdminShell>
  );
}
