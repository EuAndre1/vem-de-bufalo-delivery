import { DomainError } from "@/lib/domain-error";
import type { UserRole } from "@/types/domain";

export const orderStatuses = [
  "CREATED",
  "WAITING_PAYMENT",
  "PAID",
  "SENT_TO_STORE",
  "ACCEPTED",
  "PREPARING",
  "READY",
  "DISPATCHED",
  "DELIVERED",
  "CANCELED",
  "REJECTED",
  "REFUNDED",
] as const;

export type OrderStatus = (typeof orderStatuses)[number];

export const terminalOrderStatuses: OrderStatus[] = [
  "DELIVERED",
  "CANCELED",
  "REJECTED",
  "REFUNDED",
];

const transitionMatrix: Record<OrderStatus, OrderStatus[]> = {
  CREATED: ["WAITING_PAYMENT", "SENT_TO_STORE", "CANCELED"],
  WAITING_PAYMENT: ["PAID", "SENT_TO_STORE", "CANCELED"],
  PAID: ["SENT_TO_STORE", "REFUNDED"],
  SENT_TO_STORE: ["ACCEPTED", "REJECTED", "CANCELED"],
  ACCEPTED: ["PREPARING", "CANCELED"],
  PREPARING: ["READY", "CANCELED"],
  READY: ["DISPATCHED", "DELIVERED", "CANCELED"],
  DISPATCHED: ["DELIVERED", "CANCELED"],
  DELIVERED: [],
  CANCELED: [],
  REJECTED: [],
  REFUNDED: [],
};

const allowedNextStatusByRole: Record<UserRole, OrderStatus[]> = {
  CUSTOMER: ["CANCELED"],
  MERCHANT_OWNER: ["ACCEPTED", "REJECTED", "PREPARING", "READY", "DISPATCHED", "DELIVERED"],
  MERCHANT_STAFF: ["ACCEPTED", "REJECTED", "PREPARING", "READY", "DISPATCHED", "DELIVERED"],
  COURIER: ["DISPATCHED", "DELIVERED"],
  ADMIN: orderStatuses.slice(),
};

export function canTransitionOrderStatus(input: {
  currentStatus: OrderStatus;
  nextStatus: OrderStatus;
  actorRole: UserRole;
}) {
  const allowedByFlow = transitionMatrix[input.currentStatus].includes(input.nextStatus);
  const allowedByRole = allowedNextStatusByRole[input.actorRole].includes(input.nextStatus);

  return allowedByFlow && allowedByRole;
}

export function validateOrderStatusTransition(input: {
  currentStatus: OrderStatus;
  nextStatus: OrderStatus;
  actorRole: UserRole;
  reason?: string;
}) {
  if (!canTransitionOrderStatus(input)) {
    throw new DomainError(
      "INVALID_ORDER_STATUS_TRANSITION",
      `Transição inválida de ${input.currentStatus} para ${input.nextStatus}.`,
    );
  }

  const needsReason =
    input.actorRole === "ADMIN" ||
    input.nextStatus === "CANCELED" ||
    input.nextStatus === "REJECTED" ||
    input.nextStatus === "REFUNDED";

  if (needsReason && !input.reason?.trim()) {
    throw new DomainError(
      "VALIDATION_ERROR",
      "Motivo é obrigatório para esta mudança de status.",
    );
  }

  return {
    from: input.currentStatus,
    to: input.nextStatus,
    actorRole: input.actorRole,
    auditAction: "ORDER_STATUS_TRANSITION",
    auditMetadata: {
      from: input.currentStatus,
      to: input.nextStatus,
      reason: input.reason,
    },
  };
}
