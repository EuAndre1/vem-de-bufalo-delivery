import Link from "next/link";
import { AppShell } from "@/components/layout/app-shell";
import { FinancialSummaryCard } from "@/components/domain/financial-summary-card";
import { PaymentEventsTimeline } from "@/components/domain/payment-events-timeline";
import { PaymentMethodBadge } from "@/components/domain/payment-method-badge";
import { PaymentStatusBadge } from "@/components/domain/payment-status-badge";
import { formatMoney } from "@/lib/money/format";
import { requireCurrentAdmin } from "@/lib/auth/session";
import { getAdminFinanceDashboard } from "@/server/repositories/finance-repository";

export const dynamic = "force-dynamic";

export default async function AdminFinancePage() {
  await requireCurrentAdmin();
  const dashboard = await getAdminFinanceDashboard();

  return (
    <AppShell>
      <main className="mx-auto max-w-6xl px-4 py-5 md:px-8">
        <Link href="/admin" className="text-sm font-bold text-primary">
          Voltar ao admin
        </Link>
        <p className="mt-3 text-sm font-bold text-primary">Financeiro administrativo</p>
        <h1 className="text-3xl font-black">Financeiro Vem de Bufalo</h1>

        <section className="mt-5 grid gap-3 md:grid-cols-2">
          <FinancialSummaryCard
            title="Resumo global confirmado"
            grossAmount={dashboard.metrics.grossAmount}
            commissionAmount={dashboard.metrics.commissionAmount}
            deliveryAmount={dashboard.metrics.deliveryAmount}
            netAmount={dashboard.metrics.netAmount}
            pendingAmount={dashboard.metrics.pendingAmount}
          />
          <section className="rounded-lg border border-border bg-white p-4">
            <h2 className="font-black">Operacao financeira</h2>
            <dl className="mt-3 grid gap-2 text-sm">
              <div className="flex justify-between"><dt>Pagos</dt><dd className="font-bold">{dashboard.metrics.paidCount}</dd></div>
              <div className="flex justify-between"><dt>Pendentes</dt><dd className="font-bold">{dashboard.metrics.pendingCount}</dd></div>
              <div className="flex justify-between"><dt>GMV hoje</dt><dd className="font-bold">{formatMoney(dashboard.metrics.todayGrossAmount)}</dd></div>
            </dl>
          </section>
        </section>

        <section className="mt-6 overflow-hidden rounded-lg border border-border bg-white">
          <div className="border-b border-border p-4">
            <h2 className="font-black">Pedidos</h2>
          </div>
          {dashboard.orders.map((order) => (
            <article key={order.id} className="border-b border-border p-4 text-sm last:border-0">
              <div className="grid gap-3 md:grid-cols-[130px_1fr_150px_150px_120px_120px] md:items-center">
                <strong>{order.publicCode}</strong>
                <span>{order.store.name}</span>
                <PaymentMethodBadge method={order.paymentMethod} />
                <PaymentStatusBadge status={order.paymentStatus} />
                <strong>{formatMoney(order.total)}</strong>
                <Link href={`/admin/pedidos/${order.publicCode}`} className="font-bold text-primary">
                  Auditar
                </Link>
              </div>
            </article>
          ))}
        </section>

        <div className="mt-6">
          <PaymentEventsTimeline events={dashboard.events} />
        </div>
      </main>
    </AppShell>
  );
}
