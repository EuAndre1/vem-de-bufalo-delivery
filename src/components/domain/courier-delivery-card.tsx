import Link from "next/link";
import { Bike, CheckCircle2, MapPin } from "lucide-react";
import { DeliveryStatusBadge } from "@/components/domain/delivery-status-badge";
import { OrderStatusBadge } from "@/components/domain/order-status-badge";
import { formatMoney } from "@/lib/money/format";
import type { DeliveryStatus, OrderType, PaymentMethod, PaymentStatus } from "@/types/domain";
import type { OrderStatus } from "@/lib/orders/status-machine";

type CourierDeliveryCardProps = {
  id: string;
  status: DeliveryStatus;
  order: {
    publicCode: string;
    status: OrderStatus;
    type: OrderType;
    total: number;
    paymentMethod: PaymentMethod;
    paymentStatus: PaymentStatus;
    ageCheckRequired: boolean;
    addressSnapshot?: unknown;
    store: { name: string };
    city: { name: string };
  };
};

export function CourierDeliveryCard({ delivery }: { delivery: CourierDeliveryCardProps }) {
  const addressSnapshot = delivery.order.addressSnapshot as
    | { neighborhood?: string; reference?: string | null }
    | null
    | undefined;

  return (
    <article aria-label={`Entrega ${delivery.order.publicCode}`} className="rounded-lg border border-border bg-white p-4">
      <div className="flex items-start justify-between gap-3">
        <Bike className="h-6 w-6 text-primary" aria-hidden />
        <DeliveryStatusBadge status={delivery.status} />
      </div>
      <h2 className="mt-3 text-xl font-black">{delivery.order.publicCode}</h2>
      <p className="mt-2 flex items-center gap-2 text-sm text-muted">
        <MapPin className="h-4 w-4" aria-hidden /> {delivery.order.city.name} - {delivery.order.store.name}
      </p>
      <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
        <OrderStatusBadge status={delivery.order.status} />
        <strong>{formatMoney(delivery.order.total)}</strong>
        <span className="text-muted">{delivery.order.paymentMethod}</span>
      </div>
      {addressSnapshot?.neighborhood ? (
        <p className="mt-2 text-sm text-muted">
          Bairro: {addressSnapshot.neighborhood}
          {addressSnapshot.reference ? ` - ${addressSnapshot.reference}` : ""}
        </p>
      ) : null}
      {delivery.order.ageCheckRequired ? (
        <p className="mt-3 flex items-center gap-2 rounded-lg bg-red-50 p-3 text-sm font-semibold text-danger">
          <CheckCircle2 className="h-4 w-4" aria-hidden /> Conferir documento na entrega.
        </p>
      ) : null}
      <Link href={`/entregador/entregas/${delivery.id}`} className="mt-4 inline-flex font-bold text-primary">
        Abrir entrega
      </Link>
    </article>
  );
}
