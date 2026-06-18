import { buildAuditLog } from "@/server/services/audit-log-service";
import { validateCheckout, type ValidateCheckoutInput } from "@/lib/checkout/validate-checkout";

export function createOrderDraftFromCheckout(input: ValidateCheckoutInput) {
  const checkout = validateCheckout(input);

  return {
    status: input.paymentMethod === "PIX_ONLINE" || input.paymentMethod === "CARD_ONLINE"
      ? "WAITING_PAYMENT"
      : "SENT_TO_STORE",
    paymentStatus: "PENDING",
    totals: checkout.totals,
    ageCheckRequired: checkout.ageCheckRequired,
    auditLog: buildAuditLog({
      action: "ORDER_DRAFT_VALIDATED",
      entity: "Order",
      entityId: "draft",
      metadata: {
        storeId: input.store.id,
        cityId: input.cityId,
        orderType: input.orderType,
        paymentMethod: input.paymentMethod,
      },
    }),
  };
}
