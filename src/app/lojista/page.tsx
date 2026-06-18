import Link from "next/link";
import { PackageCheck, Power, ReceiptText, Timer } from "lucide-react";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/layout/app-shell";
import { DashboardStatCard } from "@/components/domain/dashboard-stat-card";
import { EmptyState } from "@/components/ui/empty-state";
import { MerchantOrderFilters } from "@/components/domain/merchant-order-filters";
import { OrderStatusBadge } from "@/components/domain/order-status-badge";
import { formatMoney } from "@/lib/money/format";
import { requireCurrentMerchant } from "@/lib/auth/session";
import { normalizeOrderFilters } from "@/lib/orders/filters";
import { getMerchantDashboard } from "@/server/repositories/merchant-repository";

export const dynamic = "force-dynamic";

export default async function MerchantPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requireCurrentMerchant();
  const filters = normalizeOrderFilters(await searchParams);
  const dashboard = await getMerchantDashboard(user, filters);

  if (!dashboard) {
    redirect("/delivery");
  }

  const { store, orders, metrics } = dashboard;
  const merchantStats = [
    { label: "Pedidos hoje", value: String(metrics.ordersToday), icon: ReceiptText },
    { label: "Pendentes", value: String(metrics.pendingOrders), icon: Timer },
    { label: "Em preparo", value: String(metrics.preparingOrders), icon: PackageCheck },
    { label: "Bruto hoje", value: formatMoney(metrics.grossTodayCents), icon: ReceiptText },
  ];

  return (
    <AppShell>
      <main className="mx-auto max-w-6xl px-4 py-5 md:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm font-bold text-primary">Painel do estabelecimento</p>
            <h1 className="text-3xl font-black">{store.name}</h1>
            <div className="mt-2 flex flex-wrap gap-3 text-sm font-bold text-primary">
              <Link href="/lojista/configuracoes">Configuracoes</Link>
              <Link href="/lojista/horarios">Horarios</Link>
              <Link href="/lojista/categorias">Categorias</Link>
              <Link href="/lojista/produtos">Produtos</Link>
              <Link href="/lojista/financeiro">Financeiro</Link>
            </div>
          </div>
          <div className="inline-flex items-center gap-2 rounded-lg border border-border bg-white px-4 py-2 text-sm font-bold">
            <Power className="h-4 w-4" aria-hidden />
            {store.isOpen ? "Loja aberta" : "Loja fechada"}
          </div>
        </div>
        <section className="mt-5 grid gap-3 md:grid-cols-4">
          {merchantStats.map((stat) => (
            <DashboardStatCard key={stat.label} label={stat.label} value={stat.value} icon={stat.icon} />
          ))}
        </section>

        <section className="mt-6">
          <MerchantOrderFilters filters={filters} />
        </section>

        <section className="mt-4 overflow-hidden rounded-lg border border-border bg-white">
          <div className="border-b border-border p-4">
            <h2 className="font-black">Pedidos da loja</h2>
          </div>
          {orders.length === 0 ? (
            <div className="p-4">
              <EmptyState title="Nenhum pedido encontrado" description="Ajuste os filtros ou aguarde novos pedidos da loja." />
            </div>
          ) : (
            orders.map((order) => (
              <article key={order.id} aria-label={`Pedido ${order.publicCode}`} className="border-b border-border p-4 text-sm last:border-0">
                <div className="grid gap-3 md:grid-cols-[130px_1fr_140px_140px_120px] md:items-center">
                  <strong>{order.publicCode}</strong>
                  <div>
                    <div className="font-bold">{order.customerName}</div>
                    <div className="text-xs text-muted">{order.createdAt.toLocaleString("pt-BR")}</div>
                  </div>
                  <OrderStatusBadge status={order.status} />
                  <strong>{formatMoney(order.total)}</strong>
                  <Link href={`/lojista/pedidos/${order.publicCode}`} className="font-bold text-primary">
                    Abrir detalhe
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
