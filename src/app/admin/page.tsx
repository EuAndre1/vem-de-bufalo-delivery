import Link from "next/link";
import { AlertTriangle, Building2, ClipboardList, Map, Users } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { AdminOrderFilters } from "@/components/domain/admin-order-filters";
import { DashboardStatCard } from "@/components/domain/dashboard-stat-card";
import { OrderStatusBadge } from "@/components/domain/order-status-badge";
import { EmptyState } from "@/components/ui/empty-state";
import { formatMoney } from "@/lib/money/format";
import { requireCurrentAdmin } from "@/lib/auth/session";
import { normalizeOrderFilters } from "@/lib/orders/filters";
import { getAdminDashboardData } from "@/server/repositories/admin-repository";

export const dynamic = "force-dynamic";

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireCurrentAdmin();
  const filters = normalizeOrderFilters(await searchParams);
  const data = await getAdminDashboardData(filters);

  const adminStats = [
    { label: "Pedidos hoje", value: String(data.ordersToday), icon: ClipboardList },
    { label: "Pendentes", value: String(data.pendingOrders), icon: AlertTriangle },
    { label: "Lojas ativas", value: `${data.activeStoreCount}/${data.storeCount}`, icon: Building2 },
    { label: "Bruto total", value: formatMoney(data.grossTotalCents), icon: Map },
    { label: "Usuarios", value: String(data.userCount), icon: Users },
  ];

  return (
    <AppShell>
      <main className="mx-auto max-w-6xl px-4 py-5 md:px-8">
        <p className="text-sm font-bold text-primary">Administracao da plataforma</p>
        <h1 className="text-3xl font-black">Operacao Vem de Bufalo</h1>
        <div className="mt-2 flex flex-wrap gap-3 text-sm font-bold text-primary">
          <Link href="/admin/lojas">Gerenciar lojas</Link>
          <Link href="/admin/usuarios">Usuarios</Link>
          <Link href="/admin/cidades">Cidades</Link>
          <Link href="/admin/bairros">Bairros</Link>
          <Link href="/admin/categorias">Categorias</Link>
          <Link href="/admin/configuracoes">Configuracoes</Link>
          <Link href="/admin/financeiro">Ver financeiro global</Link>
        </div>
        <section className="mt-5 grid gap-3 md:grid-cols-5">
          {adminStats.map((stat) => (
            <DashboardStatCard key={stat.label} label={stat.label} value={stat.value} icon={stat.icon} />
          ))}
        </section>

        <section className="mt-6">
          <AdminOrderFilters filters={filters} cities={data.cities} stores={data.stores} />
        </section>

        <section className="mt-4 overflow-hidden rounded-lg border border-border bg-white">
          <div className="border-b border-border p-4">
            <h2 className="font-black">Pedidos da plataforma</h2>
          </div>
          {data.recentOrders.length === 0 ? (
            <div className="p-4">
              <EmptyState title="Nenhum pedido no filtro" description="Nao ha pedidos correspondentes aos criterios informados." />
            </div>
          ) : (
            data.recentOrders.map((order) => (
              <article key={order.id} className="border-b border-border p-4 text-sm last:border-0">
                <div className="grid gap-3 md:grid-cols-[130px_1fr_150px_140px_120px] md:items-center">
                  <strong>{order.publicCode}</strong>
                  <div>
                    <div className="font-bold">{order.store.name}</div>
                    <div className="text-xs text-muted">
                      {order.city.name} - {order.customerName}
                    </div>
                  </div>
                  <OrderStatusBadge status={order.status} />
                  <strong>{formatMoney(order.total)}</strong>
                  <Link href={`/admin/pedidos/${order.publicCode}`} className="font-bold text-primary">
                    Auditar
                  </Link>
                </div>
              </article>
            ))
          )}
        </section>
      </main>
    </AppShell>
  );
}
