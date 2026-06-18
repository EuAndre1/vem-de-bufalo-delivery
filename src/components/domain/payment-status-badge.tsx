import { Badge } from "@/components/ui/badge";
import type { PaymentStatus } from "@/types/domain";

export const paymentStatusLabels: Record<PaymentStatus, string> = {
  PENDING: "Pendente",
  WAITING_CONFIRMATION: "Aguardando confirmacao",
  PAID: "Pago",
  FAILED: "Falhou",
  CANCELED: "Cancelado",
  REFUNDED: "Reembolsado",
};

export function PaymentStatusBadge({ status }: { status: PaymentStatus }) {
  const tone =
    status === "PAID"
      ? "success"
      : status === "FAILED" || status === "CANCELED" || status === "REFUNDED"
        ? "danger"
        : "warning";

  return <Badge tone={tone}>{paymentStatusLabels[status]}</Badge>;
}
