"use server";

import type { Prisma } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getCurrentSessionUser } from "@/lib/auth/session";
import { getPrisma } from "@/lib/db/prisma";
import { DomainError } from "@/lib/domain-error";
import { buildDeliveryOperationalReason, buildDeliverySideEffects } from "@/lib/delivery/actions";
import {
  deliveryStatuses,
  getOrderStatusForDeliveryTransition,
  isActiveDeliveryStatus,
  validateDeliveryAssignment,
  validateDeliveryStatusTransition,
} from "@/lib/delivery/status-machine";
import { buildOrderStatusSideEffects } from "@/lib/orders/actions";
import { validateOrderStatusTransition, type OrderStatus } from "@/lib/orders/status-machine";
import type { DeliveryStatus } from "@/types/domain";

const deliveryTimestampFieldByStatus: Partial<Record<DeliveryStatus, string>> = {
  ASSIGNED: "assignedAt",
  ACCEPTED: "acceptedAt",
  PICKED_UP: "pickedUpAt",
  ON_ROUTE: "onRouteAt",
  DELIVERED: "deliveredAt",
  CANCELED: "canceledAt",
};

const orderTimestampFieldByStatus: Partial<Record<OrderStatus, string>> = {
  DISPATCHED: "dispatchedAt",
  DELIVERED: "deliveredAt",
};

export async function assignCourierToOrderAction(formData: FormData) {
  const user = await getCurrentSessionUser();

  if (!user) {
    redirect("/login");
  }

  if (user.role !== "ADMIN") {
    throw new DomainError("FORBIDDEN", "Apenas admin pode atribuir entregador.");
  }

  const orderId = String(formData.get("orderId") ?? "");
  const courierId = String(formData.get("courierId") ?? "");
  const reason = buildDeliveryOperationalReason({
    category: String(formData.get("reasonCategory") ?? "Atribuicao manual"),
    note: String(formData.get("reasonNote") ?? ""),
  });

  const prisma = getPrisma();
  const [order, courier, activeDelivery] = await Promise.all([
    prisma.order.findUnique({
      where: { id: orderId },
      include: { deliveries: true },
    }),
    prisma.courier.findUnique({
      where: { id: courierId },
      include: { user: true },
    }),
    prisma.delivery.findFirst({
      where: {
        orderId,
        status: { in: ["ASSIGNED", "ACCEPTED", "PICKED_UP", "ON_ROUTE"] },
      },
    }),
  ]);

  if (!order) {
    throw new DomainError("NOT_FOUND", "Pedido nao encontrado.");
  }

  if (!courier) {
    throw new DomainError("NOT_FOUND", "Entregador nao encontrado.");
  }

  validateDeliveryAssignment({
    orderStatus: order.status,
    orderType: order.type,
    courierStatus: courier.status,
    hasActiveDelivery: Boolean(activeDelivery),
  });

  const delivery = await prisma.delivery.create({
    data: {
      orderId: order.id,
      courierId: courier.id,
      status: "ASSIGNED",
      assignedAt: new Date(),
      notes: reason || undefined,
    },
  });

  const sideEffects = buildDeliverySideEffects({
    deliveryId: delivery.id,
    actorId: user.id,
    to: "ASSIGNED",
    reason,
    action: "DELIVERY_ASSIGNED",
  });

  await prisma.$transaction([
    prisma.deliveryStatusEvent.create({ data: sideEffects.statusEvent }),
    prisma.auditLog.create({ data: sideEffects.auditLog }),
  ]);

  revalidateDeliveryPaths(order.publicCode, delivery.id);
}

export async function transitionDeliveryStatusAction(formData: FormData) {
  const user = await getCurrentSessionUser();

  if (!user) {
    redirect("/login");
  }

  const deliveryId = String(formData.get("deliveryId") ?? "");
  const nextStatus = String(formData.get("nextStatus") ?? "") as DeliveryStatus;
  const reason = buildDeliveryOperationalReason({
    category: String(formData.get("reasonCategory") ?? formData.get("reason") ?? ""),
    note: String(formData.get("reasonNote") ?? ""),
  });

  if (!deliveryStatuses.includes(nextStatus)) {
    throw new DomainError("VALIDATION_ERROR", "Status de entrega invalido.");
  }

  const prisma = getPrisma();
  const delivery = await prisma.delivery.findUnique({
    where: { id: deliveryId },
    include: { order: true, courier: true },
  });

  if (!delivery) {
    throw new DomainError("NOT_FOUND", "Entrega nao encontrada.");
  }

  if (user.role !== "ADMIN") {
    if (user.role !== "COURIER" || user.courierId !== delivery.courierId) {
      throw new DomainError("FORBIDDEN", "Entregador nao tem acesso a esta entrega.");
    }
  }

  if (!isActiveDeliveryStatus(delivery.status)) {
    throw new DomainError("VALIDATION_ERROR", "Entrega ja esta em status terminal.");
  }

  const transition = validateDeliveryStatusTransition({
    currentStatus: delivery.status,
    nextStatus,
    actorRole: user.role,
    orderStatus: delivery.order.status,
    reason,
  });

  const deliveryUpdateData: Record<string, unknown> = { status: nextStatus };
  const deliveryTimestampField = deliveryTimestampFieldByStatus[nextStatus];
  if (deliveryTimestampField) {
    deliveryUpdateData[deliveryTimestampField] = new Date();
  }
  if (reason) {
    deliveryUpdateData.notes = reason;
  }

  const writes: Prisma.PrismaPromise<unknown>[] = [
    prisma.delivery.update({ where: { id: delivery.id }, data: deliveryUpdateData }),
  ];

  const sideEffects = buildDeliverySideEffects({
    deliveryId: delivery.id,
    actorId: user.id,
    from: transition.from,
    to: transition.to,
    reason,
  });

  writes.push(prisma.deliveryStatusEvent.create({ data: sideEffects.statusEvent }));
  writes.push(prisma.auditLog.create({ data: sideEffects.auditLog }));

  const nextOrderStatus = getOrderStatusForDeliveryTransition(nextStatus);
  if (nextOrderStatus && delivery.order.status !== nextOrderStatus) {
    const orderTransition = validateOrderStatusTransition({
      currentStatus: delivery.order.status,
      nextStatus: nextOrderStatus,
      actorRole: user.role,
      reason,
    });
    const orderUpdateData: Record<string, unknown> = { status: nextOrderStatus };
    const orderTimestampField = orderTimestampFieldByStatus[nextOrderStatus];
    if (orderTimestampField) {
      orderUpdateData[orderTimestampField] = new Date();
    }
    const orderSideEffects = buildOrderStatusSideEffects({
      orderId: delivery.order.id,
      actorId: user.id,
      from: orderTransition.from,
      to: orderTransition.to,
      reason,
    });
    writes.push(prisma.order.update({ where: { id: delivery.order.id }, data: orderUpdateData }));
    writes.push(prisma.orderStatusEvent.create({ data: orderSideEffects.statusEvent }));
    writes.push(prisma.auditLog.create({ data: orderSideEffects.auditLog }));
  }

  await prisma.$transaction(writes);

  revalidateDeliveryPaths(delivery.order.publicCode, delivery.id);
}

function revalidateDeliveryPaths(publicCode: string, deliveryId: string) {
  revalidatePath("/entregador");
  revalidatePath(`/entregador/entregas/${deliveryId}`);
  revalidatePath("/admin");
  revalidatePath(`/admin/pedidos/${publicCode}`);
  revalidatePath("/lojista");
  revalidatePath(`/lojista/pedidos/${publicCode}`);
  revalidatePath(`/pedido/${publicCode}`);
}
