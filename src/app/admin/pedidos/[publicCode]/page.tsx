import Link from "next/link";
import { notFound } from "next/navigation";
import { AppShell } from "@/components/layout/app-shell";
import { CourierAssignmentPanel } from "@/components/domain/courier-assignment-panel";
import { DeliveryAuditTimeline } from "@/components/domain/delivery-audit-timeline";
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
import { requireCurrentAdmin } from "@/lib/auth/session";
import { isActiveDeliveryStatus } from "@/lib/delivery/status-machine";
import { getActiveCouriers } from "@/server/repositories/courier-repository";
import { getOrderDetailByPublicCode } from "@/server/repositories/order-repository";

export const dynamic = "force-dynamic";

export default async function AdminOrderDetailPage({
  params,
}: {
  params: Promise<{ publicCode: string }>;
}) {
  const { publicCode } = await params;
  const user = await requireCurrentAdmin();
  const [detail, couriers] = await Promise.all([
    getOrderDetailByPublicCode(publicCode),
    getActiveCouriers(),
  ]);

  if (!detail) {
    notFound();
  }

  const addressSnapshot = detail.order.addressSnapshot as
    | { city?: string; neighborhood?: string; street?: string; number?: string | null; reference?: string | null }
    | null;
  const activeDelivery = detail.order.deliveries.find((delivery) => isActiveDeliveryStatus(delivery.status));

  return (
    <AppShell>
      <main className="mx-auto max-w-6xl px-4 py-5 md:px-8">
        <Link href="/admin" className="text-sm font-bold text-primary">
          Voltar ao admin
        </Link>
        <div className="mt-3 flex flex-wrap items-start justify-between gap-3">
          <div>
            <OrderStatusBadge status={detail.order.status} />
            <h1 className="mt-3 text-3xl font-black">Auditoria {detail.order.publicCode}</h1>
            <p className="mt-2 text-sm text-muted">
              {detail.order.store.name} - {detail.order.city.name} - {formatMoney(detail.order.total)}
            </p>
          </div>
          <div className="rounded-lg border border-border bg-white px-4 py-3 text-sm font-bold">
            {detail.order.customerName}
          </div>
        </div>

        <div className="mt-6 grid gap-4 lg:grid-cols-[1fr_380px]">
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
            <OrderAuditTimeline events={detail.order.statusEvents} auditLogs={detail.auditLogs} />
            <PaymentEventsTimeline events={detail.order.paymentEvents} />
            {activeDelivery ? (
              <DeliveryAuditTimeline events={activeDelivery.statusEvents} auditLogs={detail.auditLogs.filter((log) => log.entity === "Delivery")} />
            ) : null}
          </div>
          <div className="grid content-start gap-4">
            <CourierAssignmentPanel
              orderId={detail.order.id}
              orderStatus={detail.order.status}
              orderType={detail.order.type}
              hasActiveDelivery={Boolean(activeDelivery)}
              couriers={couriers}
            />
            {activeDelivery ? (
              <section className="rounded-lg border border-border bg-white p-4">
                <h2 className="font-black">Entrega atribuida</h2>
                <div className="mt-2 flex flex-wrap items-center gap-2 text-sm">
                  <DeliveryStatusBadge status={activeDelivery.status} />
                  <strong>{activeDelivery.courier?.user.name ?? "Sem entregador"}</strong>
                </div>
                <div className="mt-4">
                  <DeliveryTimeline currentStatus={activeDelivery.status} events={activeDelivery.statusEvents} />
                </div>
              </section>
            ) : null}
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
            <PaymentConfirmationPanel orderId={detail.order.id} paymentStatus={detail.order.paymentStatus} requireNotes />
            {detail.order.rejectionReason ? (
              <p className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm font-semibold text-danger">
                Recusa: {detail.order.rejectionReason}
              </p>
            ) : null}
            {detail.order.cancellationReason ? (
              <p className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm font-semibold text-danger">
                Cancelamento: {detail.order.cancellationReason}
              </p>
            ) : null}
          </div>
        </div>
      </main>
    </AppShell>
  );
}
