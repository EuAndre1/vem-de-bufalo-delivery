import { Badge } from "@/components/ui/badge";
import type { DeliveryStatus } from "@/types/domain";

export const deliveryStatusLabels: Record<DeliveryStatus, string> = {
  ASSIGNED: "Atribuida",
  ACCEPTED: "Aceita",
  PICKED_UP: "Coletada",
  ON_ROUTE: "Em rota",
  DELIVERED: "Entregue",
  CANCELED: "Cancelada",
};

export function DeliveryStatusBadge({ status }: { status: DeliveryStatus }) {
  const tone =
    status === "DELIVERED"
      ? "success"
      : status === "CANCELED"
        ? "danger"
        : status === "ASSIGNED"
          ? "warning"
          : "success";

  return <Badge tone={tone}>{deliveryStatusLabels[status]}</Badge>;
}
