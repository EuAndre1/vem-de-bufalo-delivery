import type { UserRole } from "@/types/domain";
import {
  canTransitionOrderStatus,
  orderStatuses,
  type OrderStatus,
} from "@/lib/orders/status-machine";

export type OrderActionIntent = {
  nextStatus: OrderStatus;
  label: string;
  variant: "primary" | "secondary" | "danger";
  requiresReason: boolean;
};

const actionLabels: Record<OrderStatus, string> = {
  CREATED: "Criar",
  WAITING_PAYMENT: "Aguardar pagamento",
  PAID: "Marcar pago",
  SENT_TO_STORE: "Enviar para loja",
  ACCEPTED: "Aceitar",
  PREPARING: "Preparando",
  READY: "Pronto",
  DISPATCHED: "Saiu para entrega",
  DELIVERED: "Entregue",
  CANCELED: "Cancelar",
  REJECTED: "Recusar",
  REFUNDED: "Reembolsar",
};

export function requiresStatusReason(nextStatus: OrderStatus, actorRole: UserRole) {
  return (
    actorRole === "ADMIN" ||
    nextStatus === "CANCELED" ||
    nextStatus === "REJECTED" ||
    nextStatus === "REFUNDED"
  );
}

export function buildOperationalReason(input: {
  category?: string | null;
  note?: string | null;
}) {
  const category = input.category?.trim();
  const note = input.note?.trim();

  if (category && note) {
    return `${category}: ${note}`;
  }

  return category || note || "";
}

export function getAllowedOrderActions(input: {
  currentStatus: OrderStatus;
  actorRole: UserRole;
}) {
  return orderStatuses
    .filter((nextStatus) =>
      canTransitionOrderStatus({
        currentStatus: input.currentStatus,
        nextStatus,
        actorRole: input.actorRole,
      }),
    )
    .map<OrderActionIntent>((nextStatus) => ({
      nextStatus,
      label: actionLabels[nextStatus],
      variant:
        nextStatus === "CANCELED" || nextStatus === "REJECTED" || nextStatus === "REFUNDED"
          ? "danger"
          : nextStatus === "DELIVERED"
            ? "secondary"
            : "primary",
      requiresReason: requiresStatusReason(nextStatus, input.actorRole),
    }));
}

export function buildOrderStatusSideEffects(input: {
  orderId: string;
  actorId: string;
  from: OrderStatus;
  to: OrderStatus;
  reason?: string;
}) {
  const metadata = {
    from: input.from,
    to: input.to,
    reason: input.reason,
  };

  return {
    statusEvent: {
      orderId: input.orderId,
      status: input.to,
      actorId: input.actorId,
      reason: input.reason || undefined,
      metadata,
    },
    auditLog: {
      actorId: input.actorId,
      action: "ORDER_STATUS_TRANSITION",
      entity: "Order",
      entityId: input.orderId,
      metadata,
    },
  };
}
