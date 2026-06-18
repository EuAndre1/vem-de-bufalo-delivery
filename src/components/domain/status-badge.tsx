import { Badge } from "@/components/ui/badge";
import type { OrderStatus } from "@/lib/orders/status-machine";

export const statusLabels: Record<OrderStatus, string> = {
  CREATED: "Criado",
  WAITING_PAYMENT: "Aguardando pagamento",
  PAID: "Pago",
  SENT_TO_STORE: "Enviado à loja",
  ACCEPTED: "Aceito",
  PREPARING: "Em preparo",
  READY: "Pronto",
  DISPATCHED: "Saiu para entrega",
  DELIVERED: "Entregue",
  CANCELED: "Cancelado",
  REJECTED: "Recusado",
  REFUNDED: "Reembolsado",
};

export function StatusBadge({ status }: { status: OrderStatus }) {
  const tone =
    status === "DELIVERED"
      ? "success"
      : status === "CANCELED" || status === "REJECTED" || status === "REFUNDED"
        ? "danger"
        : "warning";

  return <Badge tone={tone}>{statusLabels[status]}</Badge>;
}
