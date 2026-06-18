import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { AppShell } from "@/components/layout/app-shell";
import { CourierActionPanel } from "@/components/domain/courier-action-panel";
import { DeliveryAddressBox } from "@/components/domain/delivery-address-box";
import { DeliveryAuditTimeline } from "@/components/domain/delivery-audit-timeline";
import { DeliveryStatusBadge } from "@/components/domain/delivery-status-badge";
import { DeliveryTimeline } from "@/components/domain/delivery-timeline";
import { OrderFinancialSummary } from "@/components/domain/order-financial-summary";
import { OrderItemsSummary } from "@/components/domain/order-items-summary";
import { OrderStatusBadge } from "@/components/domain/order-status-badge";
import { requireCurrentCourier } from "@/lib/auth/session";
import { getCourierDeliveryById } from "@/server/repositories/courier-repository";

export const dynamic = "force-dynamic";

export default async function CourierDeliveryDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await requireCurrentCourier();
  const detail = await getCourierDeliveryById(id);

  if (!detail) {
    notFound();
  }

  if (user.role !== "ADMIN" && user.courierId !== detail.delivery.courierId) {
    redirect("/entregador");
  }

  const addressSnapshot = detail.delivery.order.addressSnapshot as
    | { city?: string; neighborhood?: string; street?: string; number?: string | null; reference?: string | null }
    | null;

  return (
    <AppShell>
      <main className="mx-auto max-w-5xl px-4 py-5 md:px-8">
        <Link href="/entregador" className="text-sm font-bold text-primary">
          Voltar as entregas
        </Link>
        <div className="mt-3 flex flex-wrap items-start justify-between gap-3">
          <div>
            <DeliveryStatusBadge status={detail.delivery.status} />
            <h1 className="mt-3 text-3xl font-black">Entrega {detail.delivery.order.publicCode}</h1>
            <p className="mt-2 text-sm text-muted">{detail.delivery.order.store.name}</p>
          </div>
          <OrderStatusBadge status={detail.delivery.order.status} />
        </div>

        <div className="mt-6 grid gap-4 lg:grid-cols-[1fr_340px]">
          <div className="grid gap-4">
            <section className="rounded-lg border border-border bg-white p-4">
              <h2 className="mb-3 font-black">Timeline da entrega</h2>
              <DeliveryTimeline currentStatus={detail.delivery.status} events={detail.delivery.statusEvents} />
            </section>
            <DeliveryAddressBox storeName={detail.delivery.order.store.name} deliveryAddress={addressSnapshot} />
            <OrderItemsSummary items={detail.delivery.order.items} />
            <DeliveryAuditTimeline events={detail.delivery.statusEvents} auditLogs={detail.auditLogs} />
          </div>
          <div className="grid content-start gap-4">
            <CourierActionPanel deliveryId={detail.delivery.id} currentStatus={detail.delivery.status} actorRole={user.role} />
            <OrderFinancialSummary
              subtotal={detail.delivery.order.subtotal}
              deliveryFee={detail.delivery.order.deliveryFee}
              serviceFee={detail.delivery.order.serviceFee}
              discount={detail.delivery.order.discount}
              total={detail.delivery.order.total}
            />
            {detail.delivery.order.ageCheckRequired ? (
              <p className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm font-semibold text-danger">
                Conferir documento 18+ antes de concluir a entrega.
              </p>
            ) : null}
          </div>
        </div>
      </main>
    </AppShell>
  );
}
