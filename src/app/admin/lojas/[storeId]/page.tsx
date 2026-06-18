import Link from "next/link";
import { notFound } from "next/navigation";
import { AppShell } from "@/components/layout/app-shell";
import { AdminStoreForm } from "@/components/domain/admin-store-form";
import { StoreVisibilityBadge } from "@/components/domain/store-visibility-badge";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { requireCurrentAdmin } from "@/lib/auth/session";
import { getPrisma } from "@/lib/db/prisma";
import { formatMoney } from "@/lib/money/format";
import { adminUpdateStoreDetailsAction } from "@/server/actions/merchant-management-actions";

export const dynamic = "force-dynamic";

export default async function EditAdminStorePage({ params }: { params: Promise<{ storeId: string }> }) {
  await requireCurrentAdmin();
  const { storeId } = await params;
  const prisma = getPrisma();
  const [store, cities, categories, users, finance] = await Promise.all([
    prisma.store.findUnique({
      where: { id: storeId },
      include: {
        city: true,
        category: true,
        owner: true,
        productCategories: { include: { products: true } },
        products: true,
        orders: { orderBy: { createdAt: "desc" }, take: 5 },
      },
    }),
    prisma.city.findMany({ where: { isActive: true }, orderBy: { name: "asc" } }),
    prisma.globalCategory.findMany({ where: { isActive: true }, orderBy: { sortOrder: "asc" } }),
    prisma.user.findMany({
      where: { role: { in: ["MERCHANT_OWNER", "MERCHANT_STAFF", "ADMIN"] } },
      orderBy: { name: "asc" },
      select: { id: true, name: true, email: true, role: true },
    }),
    prisma.order.aggregate({ where: { storeId }, _sum: { total: true }, _count: true }),
  ]);

  if (!store) {
    notFound();
  }

  return (
    <AppShell>
      <main className="mx-auto max-w-6xl px-4 py-5 md:px-8">
        <PageHeader
          eyebrow="Admin"
          title={store.name}
          description="Onboarding, midia, dono, status comercial e resumo operacional da loja."
          action={<Link className="text-sm font-bold text-primary" href="/admin/lojas">Voltar</Link>}
        />

        <section className="mt-5 grid gap-3 md:grid-cols-4">
          <Card>
            <p className="text-sm text-muted">Status</p>
            <div className="mt-2"><StoreVisibilityBadge status={store.status} isOpen={store.isOpen} /></div>
          </Card>
          <Card>
            <p className="text-sm text-muted">Produtos</p>
            <strong className="text-2xl">{store.products.length}</strong>
          </Card>
          <Card>
            <p className="text-sm text-muted">Pedidos</p>
            <strong className="text-2xl">{finance._count}</strong>
          </Card>
          <Card>
            <p className="text-sm text-muted">Bruto historico</p>
            <strong className="text-2xl">{formatMoney(finance._sum.total ?? 0)}</strong>
          </Card>
        </section>

        <section className="mt-5">
          <AdminStoreForm
            action={adminUpdateStoreDetailsAction}
            store={store}
            cities={cities}
            categories={categories}
            users={users}
            submitLabel="Salvar loja"
          />
        </section>
      </main>
    </AppShell>
  );
}
