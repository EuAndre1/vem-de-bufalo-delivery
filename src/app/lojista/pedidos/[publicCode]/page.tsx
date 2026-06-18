import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { AppShell } from "@/components/layout/app-shell";
import { DeliveryStatusBadge } from "@/components/domain/delivery-status-badge";
import { DeliveryTimeline } from "@/components/domain/delivery-timeline";
import { OrderActionPanel } from "@/components/domain/order-action-panel";
import { OrderAuditTimeline } from "@/components/domain/order-audit-timeline";
import { OrderCustomerBox } from "@/components/domain/order-customer-box";
import { OrderDeliveryBox } from "@/components/domain/order-delivery-box";
import { OrderFinancialSummary } from "@/components/domain/order-financial-summary";
import { OrderItemsSummary } from "@/components/domain/order-items-summary";
import { OrderStatusBadge } from "@/components/domain/order-status-badge";
import { OrderStatusTimeline } from "@/components/domain/order-status-timeline";
import { PaymentConfirmationPanel } from "@/components/domain/payment-confirmation-panel";
import { PaymentEventsTimeline } from "@/components/domain/payment-events-timeline";
import { PaymentInstructionsBox } from "@/components/domain/payment-instructions-box";
import { formatMoney } from "@/lib/money/format";
import { requireCurrentMerchant } from "@/lib/auth/session";
import { requireMerchantStoreAccess } from "@/lib/permissions/roles";
import { getOrderDetailByPublicCode } from "@/server/repositories/order-repository";

export const dynamic = "force-dynamic";

export default async function MerchantOrderDetailPage({
  params,
}: {
  params: Promise<{ publicCode: string }>;
}) {
  const { publicCode } = await params;
  const user = await requireCurrentMerchant();
  const detail = await getOrderDetailByPublicCode(publicCode);

  if (!detail) {
    notFound();
  }

  try {
    requireMerchantStoreAccess({ user }, detail.order.storeId);
  } catch {
    redirect("/lojista");
  }

  const addressSnapshot = detail.order.addressSnapshot as
    | { city?: string; neighborhood?: string; street?: string; number?: string | null; reference?: string | null }
    | null;
  const activeDelivery = detail.order.deliveries.find((delivery) => delivery.status !== "DELIVERED" && delivery.status !== "CANCELED");
  const latestDelivery = activeDelivery ?? detail.order.deliveries[0];

  return (
    <AppShell>
      <main className="mx-auto max-w-6xl px-4 py-5 md:px-8">
        <Link href="/lojista" className="text-sm font-bold text-primary">
          Voltar aos pedidos
        </Link>
        <div className="mt-3 flex flex-wrap items-start justify-between gap-3">
          <div>
            <OrderStatusBadge status={detail.order.status} />
            <h1 className="mt-3 text-3xl font-black">Pedido {detail.order.publicCode}</h1>
            <p className="mt-2 text-sm text-muted">
              {detail.order.store.name} - {formatMoney(detail.order.total)}
            </p>
          </div>
          <div className="rounded-lg border border-border bg-white px-4 py-3 text-sm font-bold">
            {detail.order.type === "DELIVERY" ? "Entrega" : "Retirada"}
          </div>
        </div>

        <div className="mt-6 grid gap-4 lg:grid-cols-[1fr_360px]">
          <div className="grid gap-4">
            <section className="rounded-lg border border-border bg-white p-4">
              <OrderStatusTimeline currentStatus={detail.order.status} events={detail.order.statusEvents} />
            </section>
            <OrderItemsSummary items={detail.order.items} />
            <div className="grid gap-4 md:grid-cols-2">
              <OrderCustomerBox
                name={detail.order.customerName}
                phone={detail.order.customerPhone}
                note={detail.order.customerNote}
              />
              <OrderDeliveryBox
                type={detail.order.type}
                addressSnapshot={addressSnapshot}
                paymentMethod={detail.order.paymentMethod}
                paymentStatus={detail.order.paymentStatus}
              />
            </div>
            <OrderAuditTimeline events={detail.order.statusEvents} />
            <PaymentEventsTimeline events={detail.order.paymentEvents} />
            {latestDelivery ? (
              <section className="rounded-lg border border-border bg-white p-4">
                <h2 className="font-black">Entrega</h2>
                <div className="mt-2 flex flex-wrap items-center gap-2 text-sm">
                  <DeliveryStatusBadge status={latestDelivery.status} />
                  <strong>{latestDelivery.courier?.user.name ?? "Aguardando entregador"}</strong>
                </div>
                <div className="mt-4">
                  <DeliveryTimeline currentStatus={latestDelivery.status} events={latestDelivery.statusEvents} />
                </div>
              </section>
            ) : (
              <section className="rounded-lg border border-border bg-white p-4 text-sm text-muted">
                Entrega ainda nao atribuida pela plataforma.
              </section>
            )}
          </div>
          <div className="grid content-start gap-4">
            <OrderActionPanel orderId={detail.order.id} currentStatus={detail.order.status} actorRole={user.role} />
            <OrderFinancialSummary
              subtotal={detail.order.subtotal}
              deliveryFee={detail.order.deliveryFee}
              serviceFee={detail.order.serviceFee}
              discount={detail.order.discount}
              total={detail.order.total}
            />
            <PaymentInstructionsBox
              orderId={detail.order.id}
              method={detail.order.paymentMethod}
              status={detail.order.paymentStatus}
              total={detail.order.total}
              pixKey={detail.order.store.pixKey}
              changeFor={detail.order.changeFor}
            />
            <PaymentConfirmationPanel orderId={detail.order.id} paymentStatus={detail.order.paymentStatus} />
            {detail.order.ageCheckRequired ? (
              <p className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm font-semibold text-danger">
                Exige conferencia de documento 18+ na entrega.
              </p>
            ) : null}
          </div>
        </div>
      </main>
    </AppShell>
  );
}
