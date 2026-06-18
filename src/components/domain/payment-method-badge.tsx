import { Badge } from "@/components/ui/badge";
import type { PaymentMethod } from "@/types/domain";

export const paymentMethodLabels: Record<PaymentMethod, string> = {
  PIX_MANUAL: "Pix manual",
  CASH: "Dinheiro",
  CARD_ON_DELIVERY: "Cartao na entrega",
  PIX_ONLINE: "Pix online",
  CARD_ONLINE: "Cartao online",
};

export function PaymentMethodBadge({ method }: { method: PaymentMethod }) {
  return <Badge tone="warning">{paymentMethodLabels[method]}</Badge>;
}
