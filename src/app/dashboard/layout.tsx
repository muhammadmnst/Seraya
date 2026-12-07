import { INTERNAL_ROLES } from "@/lib/auth";
import { requireRole } from "@/lib/dal";
import { DashboardShell } from "@/components/dashboard/DashboardShell";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await requireRole(INTERNAL_ROLES);

  return (
    <DashboardShell user={{ name: session.name, role: session.role }}>
      {children}
    </DashboardShell>
  );
}
