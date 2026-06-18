import type { Prisma } from "@prisma/client";
import { getPrisma } from "@/lib/db/prisma";
import { getTodayRange, type OrderListFilters } from "@/lib/orders/filters";

export async function getAdminDashboardData(filters: OrderListFilters = { date: "all", q: "" }) {
  const prisma = getPrisma();
  const { start, end } = getTodayRange();
  const where = buildAdminOrderWhere(filters);

  const [
    storeCount,
    activeStoreCount,
    orderCount,
    ordersToday,
    pendingOrders,
    userCount,
    gross,
    recentOrders,
    cities,
    stores,
  ] = await Promise.all([
    prisma.store.count(),
    prisma.store.count({ where: { status: "ACTIVE" } }),
    prisma.order.count(),
    prisma.order.count({ where: { createdAt: { gte: start, lt: end } } }),
    prisma.order.count({ where: { status: "SENT_TO_STORE" } }),
    prisma.user.count(),
    prisma.order.aggregate({ _sum: { total: true } }),
    prisma.order.findMany({
      where,
      include: { store: true, city: true, customer: true },
      orderBy: { createdAt: "desc" },
      take: 50,
    }),
    prisma.city.findMany({ orderBy: { name: "asc" } }),
    prisma.store.findMany({ orderBy: { name: "asc" } }),
  ]);

  return {
    storeCount,
    activeStoreCount,
    orderCount,
    ordersToday,
    pendingOrders,
    userCount,
    grossTotalCents: gross._sum.total ?? 0,
    recentOrders,
    cities,
    stores,
  };
}

function buildAdminOrderWhere(filters: OrderListFilters): Prisma.OrderWhereInput {
  const where: Prisma.OrderWhereInput = {};

  if (filters.status) {
    where.status = filters.status;
  }

  if (filters.cityId) {
    where.cityId = filters.cityId;
  }

  if (filters.storeId) {
    where.storeId = filters.storeId;
  }

  if (filters.date === "today") {
    const { start, end } = getTodayRange();
    where.createdAt = { gte: start, lt: end };
  }

  if (filters.q) {
    where.OR = [
      { publicCode: { contains: filters.q, mode: "insensitive" } },
      { customerName: { contains: filters.q, mode: "insensitive" } },
      { customerPhone: { contains: filters.q, mode: "insensitive" } },
      { store: { name: { contains: filters.q, mode: "insensitive" } } },
    ];
  }

  return where;
}
