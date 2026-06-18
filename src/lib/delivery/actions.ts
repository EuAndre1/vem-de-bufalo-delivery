import type { DeliveryStatus } from "@/types/domain";

export function buildDeliveryOperationalReason(input: {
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

export function buildDeliverySideEffects(input: {
  deliveryId: string;
  actorId: string;
  from?: DeliveryStatus;
  to: DeliveryStatus;
  reason?: string;
  action?: string;
}) {
  const metadata = {
    from: input.from,
    to: input.to,
    reason: input.reason,
  };

  return {
    statusEvent: {
      deliveryId: input.deliveryId,
      status: input.to,
      actorId: input.actorId,
      reason: input.reason || undefined,
      metadata,
    },
    auditLog: {
      actorId: input.actorId,
      action: input.action ?? "DELIVERY_STATUS_TRANSITION",
      entity: "Delivery",
      entityId: input.deliveryId,
      metadata,
    },
  };
}
