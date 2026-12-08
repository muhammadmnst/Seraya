import { INTERNAL_ROLES } from "@/lib/auth";
import { requireRole } from "@/lib/dal";
import { prisma } from "@/lib/prisma";
import { SettingsClient } from "@/components/dashboard/SettingsClient";

export default async function SettingsPage() {
  const session = await requireRole(INTERNAL_ROLES);

  const users = await prisma.user.findMany({
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      created_at: true,
    },
    orderBy: { created_at: "asc" },
  });

  const initialUsers = users.map((u) => ({
    id: u.id,
    name: u.name,
    email: u.email,
    role: u.role,
    created_at: u.created_at.toISOString(),
  }));

  const canManage = session.role === "DIREKTUR" || session.role === "ADMIN_KEUANGAN";
  const isDirector = session.role === "DIREKTUR";

  return (
    <div className="space-y-6">
      <div className="rounded-lg border border-[#E2E8F0] bg-white p-6">
        <h1 className="font-[family-name:var(--font-jakarta)] text-xl font-semibold text-[#0F172A]">
          Pengaturan Akun &amp; Grup Autentikasi
        </h1>
        <p className="mt-1 text-sm text-[#475569]">
          Kelola akun pengguna internal/supplier serta pengelompokan hak akses (RBAC) pada SIM PT
          SERAYA JANGKOS.
        </p>
      </div>

      <SettingsClient
        initialUsers={initialUsers}
        currentUserId={session.userId}
        canManage={canManage}
        isDirector={isDirector}
      />
    </div>
  );
}
