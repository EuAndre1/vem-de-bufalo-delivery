import { DomainError } from "@/lib/domain-error";
import type { PaymentMethod, PaymentStatus, UserRole } from "@/types/domain";
import type { OrderStatus } from "@/lib/orders/status-machine";

export type OrderFinancialInput = {
  subtotalCents: number;
  deliveryFeeCents: number;
  serviceFeeCents: number;
  discountCents: number;
  totalCents: number;
  commissionRate: number;
};

export function getInitialPaymentStatus(paymentMethod: PaymentMethod): PaymentStatus {
  if (paymentMethod === "PIX_MANUAL") {
    return "WAITING_CONFIRMATION";
  }

  return "PENDING";
}

export function calculatePlatformCommission(input: {
  subtotalCents: number;
  discountCents: number;
  commissionRate: number;
}) {
  const base = Math.max(0, input.subtotalCents - input.discountCents);
  return Math.round(base * input.commissionRate);
}

export function calculateMerchantNetAmount(input: {
  totalCents: number;
  deliveryFeeCents: number;
  platformCommissionAmountCents: number;
}) {
  return Math.max(0, input.totalCents - input.deliveryFeeCents - input.platformCommissionAmountCents);
}

export function calculateOrderFinancials(input: OrderFinancialInput) {
  if (input.totalCents < 0) {
    throw new DomainError("VALIDATION_ERROR", "Total financeiro nao pode ser negativo.");
  }

  const platformCommissionAmountCents = calculatePlatformCommission({
    subtotalCents: input.subtotalCents,
    discountCents: input.discountCents,
    commissionRate: input.commissionRate,
  });

  return {
    platformCommissionAmountCents,
    merchantNetAmountCents: calculateMerchantNetAmount({
      totalCents: input.totalCents,
      deliveryFeeCents: input.deliveryFeeCents,
      platformCommissionAmountCents,
    }),
  };
}

export function canConfirmPayment(input: {
  actorRole: UserRole;
  actorStoreIds?: string[];
  orderStoreId: string;
  orderStatus: OrderStatus;
  paymentStatus: PaymentStatus;
}) {
  if (input.paymentStatus === "PAID" || input.paymentStatus === "REFUNDED" || input.paymentStatus === "CANCELED") {
    return false;
  }

  if (input.orderStatus === "CANCELED" || input.orderStatus === "REJECTED" || input.orderStatus === "REFUNDED") {
    return input.actorRole === "ADMIN";
  }

  if (input.actorRole === "ADMIN") {
    return true;
  }

  if (input.actorRole === "MERCHANT_OWNER" || input.actorRole === "MERCHANT_STAFF") {
    return input.actorStoreIds?.includes(input.orderStoreId) ?? false;
  }

  return false;
}

export function assertCanConfirmPayment(input: Parameters<typeof canConfirmPayment>[0]) {
  if (!canConfirmPayment(input)) {
    throw new DomainError("FORBIDDEN", "Usuario nao pode confirmar pagamento deste pedido.");
  }
}

export function buildPaymentSideEffects(input: {
  orderId: string;
  actorId: string;
  fromStatus: PaymentStatus;
  toStatus: PaymentStatus;
  paymentMethod: PaymentMethod;
  amount: number;
  notes?: string;
  type?: "PAYMENT_CONFIRMED" | "PAYMENT_ADJUSTED" | "PAYMENT_CANCELED" | "RECEIPT_REGISTERED";
}) {
  const metadata = {
    fromStatus: input.fromStatus,
    toStatus: input.toStatus,
    paymentMethod: input.paymentMethod,
    amount: input.amount,
    notes: input.notes,
  };

  return {
    paymentEvent: {
      orderId: input.orderId,
      actorId: input.actorId,
      type: input.type ?? "PAYMENT_CONFIRMED",
      fromStatus: input.fromStatus,
      toStatus: input.toStatus,
      paymentMethod: input.paymentMethod,
      amount: input.amount,
      notes: input.notes || undefined,
    },
    auditLog: {
      actorId: input.actorId,
      action: input.type ?? "PAYMENT_CONFIRMED",
      entity: "Order",
      entityId: input.orderId,
      metadata,
    },
  };
}

export function createPayoutDraft(input: {
  paidOrders: Array<{
    total: number;
    deliveryFee: number;
    discount: number;
    platformCommissionAmount: number;
    merchantNetAmount: number;
  }>;
}) {
  return input.paidOrders.reduce(
    (summary, order) => ({
      grossAmount: summary.grossAmount + order.total,
      deliveryAmount: summary.deliveryAmount + order.deliveryFee,
      discountAmount: summary.discountAmount + order.discount,
      commissionAmount: summary.commissionAmount + order.platformCommissionAmount,
      netAmount: summary.netAmount + order.merchantNetAmount,
    }),
    { grossAmount: 0, deliveryAmount: 0, discountAmount: 0, commissionAmount: 0, netAmount: 0 },
  );
}
