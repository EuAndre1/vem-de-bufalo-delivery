import { StatusBadge } from "@/components/domain/status-badge";
import type { OrderStatus } from "@/lib/orders/status-machine";

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  return <StatusBadge status={status} />;
}
