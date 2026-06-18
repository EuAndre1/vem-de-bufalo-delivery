import Link from "next/link";
import { AppShell } from "@/components/layout/app-shell";
import { AdminStoreForm } from "@/components/domain/admin-store-form";
import { PageHeader } from "@/components/ui/page-header";
import { requireCurrentAdmin } from "@/lib/auth/session";
import { getPrisma } from "@/lib/db/prisma";
import { adminCreateStoreAction } from "@/server/actions/merchant-management-actions";

export const dynamic = "force-dynamic";

export default async function NewAdminStorePage() {
  await requireCurrentAdmin();
  const prisma = getPrisma();
  const [cities, categories, users] = await Promise.all([
    prisma.city.findMany({ where: { isActive: true }, orderBy: { name: "asc" } }),
    prisma.globalCategory.findMany({ where: { isActive: true }, orderBy: { sortOrder: "asc" } }),
    prisma.user.findMany({
      where: { role: { in: ["MERCHANT_OWNER", "MERCHANT_STAFF", "ADMIN"] } },
      orderBy: { name: "asc" },
      select: { id: true, name: true, email: true, role: true },
    }),
  ]);

  return (
    <AppShell>
      <main className="mx-auto max-w-5xl px-4 py-5 md:px-8">
        <PageHeader
          eyebrow="Admin"
          title="Nova loja"
          description="Cadastre uma loja real com cidade, dono, status, midia e regras operacionais."
          action={<Link className="text-sm font-bold text-primary" href="/admin/lojas">Voltar</Link>}
        />
        <div className="mt-5">
          <AdminStoreForm action={adminCreateStoreAction} cities={cities} categories={categories} users={users} submitLabel="Criar loja" />
        </div>
      </main>
    </AppShell>
  );
}
