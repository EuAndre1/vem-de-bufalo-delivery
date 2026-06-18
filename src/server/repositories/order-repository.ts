import { getPrisma } from "@/lib/db/prisma";

export async function getOrderByPublicCode(publicCode: string) {
  return getPrisma().order.findUnique({
    where: { publicCode },
    include: {
      store: true,
      city: true,
      customer: true,
      deliveries: {
        orderBy: { createdAt: "desc" },
        include: {
          courier: { include: { user: true } },
          statusEvents: { orderBy: { createdAt: "asc" }, include: { actor: true } },
        },
      },
      statusEvents: { orderBy: { createdAt: "asc" } },
      paymentEvents: { orderBy: { createdAt: "asc" }, include: { actor: true } },
      paymentReceipts: { orderBy: { createdAt: "asc" }, include: { uploadedBy: true, reviewedBy: true } },
      items: { include: { addons: true } },
    },
  });
}

export async function getOrderDetailByPublicCode(publicCode: string) {
  const prisma = getPrisma();
  const order = await prisma.order.findUnique({
    where: { publicCode },
    include: {
      store: { include: { city: true } },
      city: true,
      customer: true,
      address: true,
      deliveries: {
        orderBy: { createdAt: "desc" },
        include: {
          courier: { include: { user: true } },
          statusEvents: { orderBy: { createdAt: "asc" }, include: { actor: true } },
        },
      },
      statusEvents: { orderBy: { createdAt: "asc" } },
      paymentEvents: { orderBy: { createdAt: "asc" }, include: { actor: true } },
      paymentReceipts: { orderBy: { createdAt: "asc" }, include: { uploadedBy: true, reviewedBy: true } },
      items: { include: { addons: true } },
    },
  });

  if (!order) {
    return null;
  }

  const auditLogs = await prisma.auditLog.findMany({
    where: {
      OR: [
        { entity: "Order", entityId: order.id },
        { entity: "Delivery", entityId: { in: order.deliveries.map((delivery) => delivery.id) } },
      ],
    },
    include: { actor: true },
    orderBy: { createdAt: "asc" },
  });

  return { order, auditLogs };
}
