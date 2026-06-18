"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getCurrentSessionUser } from "@/lib/auth/session";
import { getPrisma } from "@/lib/db/prisma";
import { DomainError } from "@/lib/domain-error";
import { requireMerchantStoreAccess } from "@/lib/permissions/roles";
import { buildOperationalReason, buildOrderStatusSideEffects } from "@/lib/orders/actions";
import { orderStatuses, validateOrderStatusTransition, type OrderStatus } from "@/lib/orders/status-machine";

const timestampFieldByStatus: Partial<Record<OrderStatus, string>> = {
  ACCEPTED: "acceptedAt",
  PREPARING: "preparingAt",
  READY: "readyAt",
  DISPATCHED: "dispatchedAt",
  DELIVERED: "deliveredAt",
  CANCELED: "canceledAt",
};

export async function transitionOrderStatusAction(formData: FormData) {
  const user = await getCurrentSessionUser();

  if (!user) {
    redirect("/login");
  }

  const orderId = String(formData.get("orderId") ?? "");
  const nextStatus = String(formData.get("nextStatus") ?? "") as OrderStatus;
  const reason = buildOperationalReason({
    category: String(formData.get("reasonCategory") ?? formData.get("reason") ?? ""),
    note: String(formData.get("reasonNote") ?? ""),
  });

  if (!orderStatuses.includes(nextStatus)) {
    throw new DomainError("VALIDATION_ERROR", "Status invalido.");
  }

  const prisma = getPrisma();
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    select: { id: true, publicCode: true, storeId: true, status: true },
  });

  if (!order) {
    throw new DomainError("NOT_FOUND", "Pedido nao encontrado.");
  }

  if (user.role !== "ADMIN") {
    requireMerchantStoreAccess({ user }, order.storeId);
  }

  const transition = validateOrderStatusTransition({
    currentStatus: order.status,
    nextStatus,
    actorRole: user.role,
    reason,
  });

  const timestampField = timestampFieldByStatus[nextStatus];
  const updateData: Record<string, unknown> = { status: nextStatus };

  if (timestampField) {
    updateData[timestampField] = new Date();
  }

  if (nextStatus === "REJECTED") {
    updateData.rejectionReason = reason;
  }

  if (nextStatus === "CANCELED") {
    updateData.cancellationReason = reason;
  }

  const sideEffects = buildOrderStatusSideEffects({
    orderId: order.id,
    actorId: user.id,
    from: transition.from,
    to: transition.to,
    reason,
  });

  await prisma.$transaction([
    prisma.order.update({ where: { id: order.id }, data: updateData }),
    prisma.orderStatusEvent.create({ data: sideEffects.statusEvent }),
    prisma.auditLog.create({ data: sideEffects.auditLog }),
  ]);

  revalidatePath("/lojista");
  revalidatePath("/admin");
  revalidatePath(`/pedido/${order.publicCode}`);
  revalidatePath(`/lojista/pedidos/${order.publicCode}`);
  revalidatePath(`/admin/pedidos/${order.publicCode}`);
}
