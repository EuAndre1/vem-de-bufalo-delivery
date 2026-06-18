import { getPrisma } from "@/lib/db/prisma";
import type { DomainUser } from "@/types/domain";

export async function getCurrentMerchantStore(user: DomainUser) {
  const prisma = getPrisma();

  if (user.role === "ADMIN") {
    return prisma.store.findFirst({
      include: {
        orders: { orderBy: { createdAt: "desc" }, take: 10 },
        products: true,
      },
      orderBy: { createdAt: "asc" },
    });
  }

  return prisma.store.findFirst({
    where: {
      OR: [{ ownerId: user.id }, { members: { some: { userId: user.id } } }],
    },
    include: {
      orders: { orderBy: { createdAt: "desc" }, take: 10 },
      products: true,
    },
  });
}
