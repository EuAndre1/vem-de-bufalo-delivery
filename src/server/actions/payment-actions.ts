"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getCurrentSessionUser } from "@/lib/auth/session";
import { getPrisma } from "@/lib/db/prisma";
import { DomainError } from "@/lib/domain-error";
import { assertCanConfirmPayment, buildPaymentSideEffects } from "@/lib/finance/rules";

export async function registerPixReceiptAction(formData: FormData) {
  const user = await getCurrentSessionUser();

  if (!user || user.role !== "CUSTOMER") {
    redirect("/login");
  }

  const orderId = String(formData.get("orderId") ?? "");
  const referenceText = String(formData.get("referenceText") ?? "").trim();

  if (!referenceText) {
    throw new DomainError("VALIDATION_ERROR", "Referencia do comprovante e obrigatoria.");
  }

  const prisma = getPrisma();
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    select: {
      id: true,
      publicCode: true,
      customerId: true,
      paymentMethod: true,
      paymentStatus: true,
      total: true,
    },
  });

  if (!order) {
    throw new DomainError("NOT_FOUND", "Pedido nao encontrado.");
  }

  if (order.customerId !== user.id || order.paymentMethod !== "PIX_MANUAL") {
    throw new DomainError("FORBIDDEN", "Cliente nao pode registrar comprovante neste pedido.");
  }

  const sideEffects = buildPaymentSideEffects({
    orderId: order.id,
    actorId: user.id,
    fromStatus: order.paymentStatus,
    toStatus: "WAITING_CONFIRMATION",
    paymentMethod: order.paymentMethod,
    amount: order.total,
    notes: referenceText,
    type: "RECEIPT_REGISTERED",
  });

  await prisma.$transaction([
    prisma.paymentReceipt.create({
      data: {
        orderId: order.id,
        uploadedById: user.id,
        referenceText,
        amount: order.total,
        status: "PENDING_REVIEW",
      },
    }),
    prisma.paymentEvent.create({ data: sideEffects.paymentEvent }),
    prisma.auditLog.create({ data: sideEffects.auditLog }),
  ]);

  revalidatePaymentPaths(order.publicCode);
}

export async function confirmOrderPaymentAction(formData: FormData) {
  const user = await getCurrentSessionUser();

  if (!user) {
    redirect("/login");
  }

  const orderId = String(formData.get("orderId") ?? "");
  const notes = String(formData.get("notes") ?? formData.get("reasonNote") ?? "").trim();

  const prisma = getPrisma();
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: { store: true },
  });

  if (!order) {
    throw new DomainError("NOT_FOUND", "Pedido nao encontrado.");
  }

  if (user.role === "ADMIN" && !notes) {
    throw new DomainError("VALIDATION_ERROR", "Motivo e obrigatorio para confirmacao administrativa.");
  }

  assertCanConfirmPayment({
    actorRole: user.role,
    actorStoreIds: user.storeIds,
    orderStoreId: order.storeId,
    orderStatus: order.status,
    paymentStatus: order.paymentStatus,
  });

  const sideEffects = buildPaymentSideEffects({
    orderId: order.id,
    actorId: user.id,
    fromStatus: order.paymentStatus,
    toStatus: "PAID",
    paymentMethod: order.paymentMethod,
    amount: order.total,
    notes,
  });

  await prisma.$transaction([
    prisma.order.update({
      where: { id: order.id },
      data: {
        paymentStatus: "PAID",
        paidAt: new Date(),
        paymentConfirmedById: user.id,
      },
    }),
    prisma.paymentReceipt.updateMany({
      where: { orderId: order.id, status: "PENDING_REVIEW" },
      data: { status: "APPROVED", reviewedAt: new Date(), reviewedById: user.id },
    }),
    prisma.paymentEvent.create({ data: sideEffects.paymentEvent }),
    prisma.auditLog.create({ data: sideEffects.auditLog }),
  ]);

  revalidatePaymentPaths(order.publicCode);
}

function revalidatePaymentPaths(publicCode: string) {
  revalidatePath(`/pedido/${publicCode}`);
  revalidatePath(`/lojista/pedidos/${publicCode}`);
  revalidatePath(`/admin/pedidos/${publicCode}`);
  revalidatePath("/lojista");
  revalidatePath("/lojista/financeiro");
  revalidatePath("/admin");
  revalidatePath("/admin/financeiro");
  revalidatePath("/entregador");
}
