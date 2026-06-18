import type { PaymentStatus, Prisma } from "@prisma/client";
import { getPrisma } from "@/lib/db/prisma";
import { getTodayRange } from "@/lib/orders/filters";
import { createPayoutDraft } from "@/lib/finance/rules";
import type { DomainUser } from "@/types/domain";

const paidStatus = "PAID" as const;
const pendingStatuses: PaymentStatus[] = ["PENDING", "WAITING_CONFIRMATION"];

export async function getMerchantFinanceDashboard(user: DomainUser) {
  const prisma = getPrisma();
  const store = await prisma.store.findFirst({
    where: user.role === "ADMIN" ? {} : { OR: [{ ownerId: user.id }, { members: { some: { userId: user.id } } }] },
    orderBy: { createdAt: "asc" },
  });

  if (!store) {
    return null;
  }

  const where: Prisma.OrderWhereInput = { storeId: store.id };
  return buildFinanceDashboard(where, store.name);
}

export async function getAdminFinanceDashboard() {
  return buildFinanceDashboard({}, "Plataforma");
}

async function buildFinanceDashboard(where: Prisma.OrderWhereInput, name: string) {
  const prisma = getPrisma();
  const { start, end } = getTodayRange();
  const paidWhere = { ...where, paymentStatus: paidStatus };
  const pendingWhere: Prisma.OrderWhereInput = { ...where, paymentStatus: { in: pendingStatuses } };

  const [orders, paidOrders, pendingOrders, todayPaidOrders, events] = await Promise.all([
    prisma.order.findMany({
      where,
      include: { store: true, paymentEvents: { orderBy: { createdAt: "desc" } } },
      orderBy: { createdAt: "desc" },
      take: 50,
    }),
    prisma.order.findMany({ where: paidWhere }),
    prisma.order.findMany({ where: pendingWhere }),
    prisma.order.findMany({ where: { ...paidWhere, createdAt: { gte: start, lt: end } } }),
    prisma.paymentEvent.findMany({
      where: typeof where.storeId === "string" ? { order: { storeId: where.storeId } } : {},
      include: { actor: true, order: { include: { store: true } } },
      orderBy: { createdAt: "desc" },
      take: 30,
    }),
  ]);

  const payoutDraft = createPayoutDraft({ paidOrders });
  const todayDraft = createPayoutDraft({ paidOrders: todayPaidOrders });
  const pendingAmount = pendingOrders.reduce((sum, order) => sum + order.total, 0);

  return {
    name,
    orders,
    events,
    metrics: {
      paidCount: paidOrders.length,
      pendingCount: pendingOrders.length,
      grossAmount: payoutDraft.grossAmount,
      todayGrossAmount: todayDraft.grossAmount,
      commissionAmount: payoutDraft.commissionAmount,
      deliveryAmount: payoutDraft.deliveryAmount,
      netAmount: payoutDraft.netAmount,
      pendingAmount,
      byMethod: orders.reduce<Record<string, number>>((acc, order) => {
        acc[order.paymentMethod] = (acc[order.paymentMethod] ?? 0) + 1;
        return acc;
      }, {}),
    },
  };
}
