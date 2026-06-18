import { notFound, redirect } from "next/navigation";
import { AppShell } from "@/components/layout/app-shell";
import { DeliveryStatusBadge } from "@/components/domain/delivery-status-badge";
import { DeliveryTimeline } from "@/components/domain/delivery-timeline";
import { OrderDeliveryBox } from "@/components/domain/order-delivery-box";
import { OrderFinancialSummary } from "@/components/domain/order-financial-summary";
import { OrderItemsSummary } from "@/components/domain/order-items-summary";
import { OrderStatusBadge } from "@/components/domain/order-status-badge";
import { OrderStatusTimeline } from "@/components/domain/order-status-timeline";
import { PaymentInstructionsBox } from "@/components/domain/payment-instructions-box";
import { PaymentEventsTimeline } from "@/components/domain/payment-events-timeline";
import { statusLabels } from "@/components/domain/status-badge";
import { formatMoney } from "@/lib/money/format";
import { getCurrentSessionUser } from "@/lib/auth/session";
import { canReadOrder } from "@/lib/permissions/roles";
import { getOrderByPublicCode } from "@/server/repositories/order-repository";
import type { OrderStatus } from "@/lib/orders/status-machine";

export const dynamic = "force-dynamic";

const customerMessages: Record<OrderStatus, string> = {
  CREATED: "Seu pedido foi criado e ainda esta sendo preparado para envio.",
  WAITING_PAYMENT: "Estamos aguardando a confirmacao do pagamento.",
  PAID: "Pagamento confirmado. O pedido sera enviado para a loja.",
  SENT_TO_STORE: "Pedido enviado para a loja. Aguarde a confirmacao.",
  ACCEPTED: "A loja aceitou seu pedido.",
  PREPARING: "Seu pedido esta em preparo.",
  READY: "Pedido pronto.",
  DISPATCHED: "Pedido saiu para entrega.",
  DELIVERED: "Pedido entregue.",
  CANCELED: "Pedido cancelado.",
  REJECTED: "A loja recusou o pedido.",
  REFUNDED: "Pedido reembolsado.",
};

const deliveryMessages = {
  ASSIGNED: "Aguardando o entregador aceitar.",
  ACCEPTED: "Entregador aceitou a entrega.",
  PICKED_UP: "Pedido coletado pelo entregador.",
  ON_ROUTE: "Saiu para entrega.",
  DELIVERED: "Entrega concluida.",
  CANCELED: "Entrega cancelada.",
} as const;

export default async function OrderPage({
  params,
}: {
  params: Promise<{ publicCode: string }>;
}) {
  const { publicCode } = await params;
  const user = await getCurrentSessionUser();

  if (!user) {
    redirect(`/login?next=/pedido/${publicCode}`);
  }

  const order = await getOrderByPublicCode(publicCode);

  if (!order) {
    notFound();
  }

  const courierId = order.deliveries[0]?.courierId;
  const canRead = canReadOrder({
    userId: order.customerId,
    storeId: order.storeId,
    courierId,
    actor: user,
  });

  if (!canRead) {
    redirect("/delivery");
  }

  const addressSnapshot = order.addressSnapshot as
    | { city?: string; neighborhood?: string; street?: string; number?: string | null; reference?: string | null }
    | null;
  const latestDelivery = order.deliveries[0];

  return (
    <AppShell>
      <main className="mx-auto max-w-3xl px-4 py-5 md:px-8">
        <OrderStatusBadge status={order.status} />
        <h1 className="mt-3 text-3xl font-black">Acompanhar pedido</h1>
        <p className="mt-2 text-sm text-muted">
          {order.publicCode} - {order.store.name} - {order.city.name} - {formatMoney(order.total)}
        </p>
        <p className="mt-4 rounded-lg border border-border bg-white p-4 text-sm font-bold">
          {customerMessages[order.status]}
        </p>

        <section className="mt-6 rounded-lg border border-border bg-white p-4">
          <OrderStatusTimeline currentStatus={order.status} events={order.statusEvents} />
        </section>

        {(order.rejectionReason || order.cancellationReason) ? (
          <p className="mt-4 rounded-lg border border-red-200 bg-red-50 p-4 text-sm font-semibold text-danger">
            {statusLabels[order.status]}: {order.rejectionReason ?? order.cancellationReason}
          </p>
        ) : null}

        <div className="mt-4 grid gap-4">
          <OrderItemsSummary items={order.items} />
          {latestDelivery ? (
            <section className="rounded-lg border border-border bg-white p-4">
              <h2 className="font-black">Entrega</h2>
              <div className="mt-2 flex flex-wrap items-center gap-2 text-sm">
                <DeliveryStatusBadge status={latestDelivery.status} />
                <strong>{deliveryMessages[latestDelivery.status]}</strong>
              </div>
              {latestDelivery.courier?.user.name ? (
                <p className="mt-2 text-sm text-muted">Entregador: {latestDelivery.courier.user.name}</p>
              ) : null}
              <div className="mt-4">
                <DeliveryTimeline currentStatus={latestDelivery.status} events={latestDelivery.statusEvents} />
              </div>
            </section>
          ) : null}
          <OrderDeliveryBox
            type={order.type}
            addressSnapshot={addressSnapshot}
            paymentMethod={order.paymentMethod}
            paymentStatus={order.paymentStatus}
          />
          <PaymentInstructionsBox
            orderId={order.id}
            method={order.paymentMethod}
            status={order.paymentStatus}
            total={order.total}
            pixKey={order.store.pixKey}
            changeFor={order.changeFor}
            canRegisterReceipt={user.role === "CUSTOMER"}
          />
          <PaymentEventsTimeline events={order.paymentEvents} />
          <OrderFinancialSummary
            subtotal={order.subtotal}
            deliveryFee={order.deliveryFee}
            serviceFee={order.serviceFee}
            discount={order.discount}
            total={order.total}
          />
        </div>

        {order.ageCheckRequired ? (
          <p className="mt-4 rounded-lg border border-red-200 bg-red-50 p-4 text-sm font-semibold text-danger">
            Este pedido exige conferencia de documento na entrega.
          </p>
        ) : null}
      </main>
    </AppShell>
  );
}
