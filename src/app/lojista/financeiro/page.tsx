import Link from "next/link";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/layout/app-shell";
import { FinancialSummaryCard } from "@/components/domain/financial-summary-card";
import { PaymentMethodBadge } from "@/components/domain/payment-method-badge";
import { PaymentStatusBadge } from "@/components/domain/payment-status-badge";
import { EmptyState } from "@/components/ui/empty-state";
import { formatMoney } from "@/lib/money/format";
import { requireCurrentMerchant } from "@/lib/auth/session";
import { getMerchantFinanceDashboard } from "@/server/repositories/finance-repository";

export const dynamic = "force-dynamic";

export default async function MerchantFinancePage() {
  const user = await requireCurrentMerchant();
  const dashboard = await getMerchantFinanceDashboard(user);

  if (!dashboard) {
    redirect("/delivery");
  }

  return (
    <AppShell>
      <main className="mx-auto max-w-6xl px-4 py-5 md:px-8">
        <Link href="/lojista" className="text-sm font-bold text-primary">
          Voltar ao painel
        </Link>
        <p className="mt-3 text-sm font-bold text-primary">Financeiro do estabelecimento</p>
        <h1 className="text-3xl font-black">{dashboard.name}</h1>

        <section className="mt-5 grid gap-3 md:grid-cols-2">
          <FinancialSummaryCard
            title="Resumo confirmado"
            grossAmount={dashboard.metrics.grossAmount}
            commissionAmount={dashboard.metrics.commissionAmount}
            deliveryAmount={dashboard.metrics.deliveryAmount}
            netAmount={dashboard.metrics.netAmount}
            pendingAmount={dashboard.metrics.pendingAmount}
          />
          <section className="rounded-lg border border-border bg-white p-4">
            <h2 className="font-black">Indicadores</h2>
            <dl className="mt-3 grid gap-2 text-sm">
              <div className="flex justify-between"><dt>Pagos</dt><dd className="font-bold">{dashboard.metrics.paidCount}</dd></div>
              <div className="flex justify-between"><dt>Pendentes</dt><dd className="font-bold">{dashboard.metrics.pendingCount}</dd></div>
              <div className="flex justify-between"><dt>Bruto hoje</dt><dd className="font-bold">{formatMoney(dashboard.metrics.todayGrossAmount)}</dd></div>
            </dl>
          </section>
        </section>

        <section className="mt-6 overflow-hidden rounded-lg border border-border bg-white">
          <div className="border-b border-border p-4">
            <h2 className="font-black">Pedidos financeiros</h2>
          </div>
          {dashboard.orders.length === 0 ? (
            <div className="p-4">
              <EmptyState title="Nenhum pedido financeiro" description="Os pedidos da loja aparecerao aqui." />
            </div>
          ) : (
            dashboard.orders.map((order) => (
              <article key={order.id} className="border-b border-border p-4 text-sm last:border-0">
                <div className="grid gap-3 md:grid-cols-[130px_1fr_150px_120px_120px] md:items-center">
                  <strong>{order.publicCode}</strong>
                  <PaymentMethodBadge method={order.paymentMethod} />
                  <PaymentStatusBadge status={order.paymentStatus} />
                  <strong>{formatMoney(order.total)}</strong>
                  <Link href={`/lojista/pedidos/${order.publicCode}`} className="font-bold text-primary">
                    Abrir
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
