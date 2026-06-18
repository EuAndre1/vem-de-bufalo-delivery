import { DomainError } from "@/lib/domain-error";
import type { DeliveryStatus, UserRole } from "@/types/domain";
import type { OrderStatus } from "@/lib/orders/status-machine";

export const deliveryStatuses = [
  "ASSIGNED",
  "ACCEPTED",
  "PICKED_UP",
  "ON_ROUTE",
  "DELIVERED",
  "CANCELED",
] as const;

export const terminalDeliveryStatuses: DeliveryStatus[] = ["DELIVERED", "CANCELED"];

const transitionMatrix: Record<DeliveryStatus, DeliveryStatus[]> = {
  ASSIGNED: ["ACCEPTED", "CANCELED"],
  ACCEPTED: ["PICKED_UP", "CANCELED"],
  PICKED_UP: ["ON_ROUTE", "CANCELED"],
  ON_ROUTE: ["DELIVERED", "CANCELED"],
  DELIVERED: [],
  CANCELED: [],
};

const allowedNextStatusByRole: Record<UserRole, DeliveryStatus[]> = {
  CUSTOMER: [],
  MERCHANT_OWNER: [],
  MERCHANT_STAFF: [],
  COURIER: ["ACCEPTED", "PICKED_UP", "ON_ROUTE", "DELIVERED"],
  ADMIN: deliveryStatuses.slice(),
};

const assignableOrderStatuses: OrderStatus[] = ["ACCEPTED", "PREPARING", "READY", "DISPATCHED"];

export function isActiveDeliveryStatus(status: DeliveryStatus) {
  return !terminalDeliveryStatuses.includes(status);
}

export function canAssignDelivery(input: {
  orderStatus: OrderStatus;
  orderType: "DELIVERY" | "PICKUP";
  courierStatus: "PENDING" | "ACTIVE" | "SUSPENDED" | "OFFLINE";
  hasActiveDelivery: boolean;
}) {
  return (
    input.orderType === "DELIVERY" &&
    assignableOrderStatuses.includes(input.orderStatus) &&
    input.courierStatus === "ACTIVE" &&
    !input.hasActiveDelivery
  );
}

export function canTransitionDeliveryStatus(input: {
  currentStatus: DeliveryStatus;
  nextStatus: DeliveryStatus;
  actorRole: UserRole;
}) {
  return (
    transitionMatrix[input.currentStatus].includes(input.nextStatus) &&
    allowedNextStatusByRole[input.actorRole].includes(input.nextStatus)
  );
}

export function validateDeliveryAssignment(input: {
  orderStatus: OrderStatus;
  orderType: "DELIVERY" | "PICKUP";
  courierStatus: "PENDING" | "ACTIVE" | "SUSPENDED" | "OFFLINE";
  hasActiveDelivery: boolean;
}) {
  if (!canAssignDelivery(input)) {
    throw new DomainError("VALIDATION_ERROR", "Entrega nao pode ser atribuida neste estado.");
  }
}

export function validateDeliveryStatusTransition(input: {
  currentStatus: DeliveryStatus;
  nextStatus: DeliveryStatus;
  actorRole: UserRole;
  orderStatus: OrderStatus;
  reason?: string;
}) {
  if (!canTransitionDeliveryStatus(input)) {
    throw new DomainError(
      "INVALID_ORDER_STATUS_TRANSITION",
      `Transicao invalida de entrega de ${input.currentStatus} para ${input.nextStatus}.`,
    );
  }

  if (input.nextStatus === "PICKED_UP" && input.orderStatus !== "READY") {
    throw new DomainError("VALIDATION_ERROR", "Pedido precisa estar pronto para ser coletado.");
  }

  if (input.nextStatus === "ON_ROUTE" && input.currentStatus !== "PICKED_UP") {
    throw new DomainError("VALIDATION_ERROR", "Entrega precisa estar coletada para entrar em rota.");
  }

  if (input.nextStatus === "DELIVERED" && input.currentStatus !== "ON_ROUTE") {
    throw new DomainError("VALIDATION_ERROR", "Entrega precisa estar em rota para ser concluida.");
  }

  if ((input.nextStatus === "CANCELED" || input.actorRole === "ADMIN") && !input.reason?.trim()) {
    throw new DomainError("VALIDATION_ERROR", "Motivo e obrigatorio para esta mudanca de entrega.");
  }

  return {
    from: input.currentStatus,
    to: input.nextStatus,
    auditAction: "DELIVERY_STATUS_TRANSITION",
    auditMetadata: {
      from: input.currentStatus,
      to: input.nextStatus,
      reason: input.reason,
    },
  };
}

export function getOrderStatusForDeliveryTransition(nextStatus: DeliveryStatus): OrderStatus | null {
  if (nextStatus === "ON_ROUTE") {
    return "DISPATCHED";
  }

  if (nextStatus === "DELIVERED") {
    return "DELIVERED";
  }

  return null;
}
