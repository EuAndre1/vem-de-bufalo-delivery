import { getPrisma } from "@/lib/db/prisma";
import type { DomainUser } from "@/types/domain";

const deliveryInclude = {
  courier: { include: { user: true } },
  statusEvents: { orderBy: { createdAt: "asc" as const }, include: { actor: true } },
  order: {
    include: {
      store: true,
      city: true,
      deliveries: true,
      statusEvents: { orderBy: { createdAt: "asc" as const } },
      items: { include: { addons: true } },
    },
  },
};

export async function getCourierDeliveries(user: DomainUser) {
  if (user.role === "ADMIN") {
    return getPrisma().delivery.findMany({
      include: deliveryInclude,
      orderBy: { createdAt: "desc" },
      take: 10,
    });
  }

  return getPrisma().delivery.findMany({
    where: { courierId: user.courierId },
    include: deliveryInclude,
    orderBy: { createdAt: "desc" },
  });
}

export async function getCourierDeliveryById(id: string) {
  const prisma = getPrisma();
  const delivery = await prisma.delivery.findUnique({
    where: { id },
    include: deliveryInclude,
  });

  if (!delivery) {
    return null;
  }

  const auditLogs = await prisma.auditLog.findMany({
    where: { entity: "Delivery", entityId: delivery.id },
    include: { actor: true },
    orderBy: { createdAt: "asc" },
  });

  return { delivery, auditLogs };
}

export async function getActiveCouriers() {
  return getPrisma().courier.findMany({
    where: { status: "ACTIVE" },
    include: { user: true, city: true },
    orderBy: { createdAt: "asc" },
  });
}
