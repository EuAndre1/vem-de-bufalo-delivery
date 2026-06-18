import { notFound, redirect } from "next/navigation";
import { AppShell } from "@/components/layout/app-shell";
import { OrderStatusTimeline } from "@/components/domain/order-status-timeline";
import { StatusBadge } from "@/components/domain/status-badge";
import { formatMoney } from "@/lib/money/format";
import { getCurrentSessionUser } from "@/lib/auth/session";
import { canReadOrder } from "@/lib/permissions/roles";
import { getOrderByPublicCode } from "@/server/repositories/order-repository";

export const dynamic = "force-dynamic";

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

  return (
    <AppShell>
      <main className="mx-auto max-w-3xl px-4 py-5 md:px-8">
        <StatusBadge status={order.status} />
        <h1 className="mt-3 text-3xl font-black">Acompanhar pedido</h1>
        <p className="mt-2 text-sm text-muted">
          {order.publicCode} · {order.store.name} · {order.city.name} · {formatMoney(order.total)}
        </p>

        <section className="mt-6 rounded-lg border border-border bg-white p-4">
          <OrderStatusTimeline currentStatus={order.status} />
        </section>

        {order.ageCheckRequired ? (
          <p className="mt-4 rounded-lg border border-red-200 bg-red-50 p-4 text-sm font-semibold text-danger">
            Este pedido exige conferência de documento na entrega.
          </p>
        ) : null}
      </main>
    </AppShell>
  );
}
