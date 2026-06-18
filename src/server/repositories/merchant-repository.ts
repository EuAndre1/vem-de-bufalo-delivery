import type { Prisma } from "@prisma/client";
import { getPrisma } from "@/lib/db/prisma";
import { getTodayRange, type OrderListFilters } from "@/lib/orders/filters";
import type { DomainUser } from "@/types/domain";

export async function getCurrentMerchantStore(user: DomainUser) {
  const dashboard = await getMerchantDashboard(user, { date: "all", q: "" });
  return dashboard?.store ?? null;
}

export async function getMerchantDashboard(user: DomainUser, filters: OrderListFilters) {
  const prisma = getPrisma();
  const storeWhere =
    user.role === "ADMIN"
      ? {}
      : {
          OR: [{ ownerId: user.id }, { members: { some: { userId: user.id } } }],
        };

  const stores = await prisma.store.findMany({
    where: storeWhere,
    include: {
      orders: { orderBy: { createdAt: "desc" }, take: 1 },
      schedules: { orderBy: { weekday: "asc" } },
      productCategories: { orderBy: { sortOrder: "asc" }, include: { products: true } },
    },
    orderBy: { createdAt: "asc" },
  });

  const store =
    stores.sort((left, right) => {
      const leftTime = left.orders[0]?.createdAt.getTime() ?? 0;
      const rightTime = right.orders[0]?.createdAt.getTime() ?? 0;
      return rightTime - leftTime;
    })[0] ?? null;

  if (!store) {
    return null;
  }

  const where = buildMerchantOrderWhere(store.id, filters);
  const { start, end } = getTodayRange();

  const [orders, products, metrics] = await Promise.all([
    prisma.order.findMany({
      where,
      include: { customer: true },
      orderBy: { createdAt: "desc" },
      take: 50,
    }),
    prisma.product.findMany({ where: { storeId: store.id }, orderBy: { name: "asc" } }),
    Promise.all([
      prisma.order.count({
        where: { storeId: store.id, createdAt: { gte: start, lt: end } },
      }),
      prisma.order.count({
        where: { storeId: store.id, status: "SENT_TO_STORE" },
      }),
      prisma.order.count({
        where: { storeId: store.id, status: "PREPARING" },
      }),
      prisma.order.aggregate({
        where: { storeId: store.id, createdAt: { gte: start, lt: end } },
        _sum: { total: true },
      }),
    ]),
  ]);

  const [ordersToday, pendingOrders, preparingOrders, grossToday] = metrics;

  return {
    store: { ...store, orders, products },
    orders,
    products,
    metrics: {
      ordersToday,
      pendingOrders,
      preparingOrders,
      grossTodayCents: grossToday._sum.total ?? 0,
      unavailableProducts: products.filter((product) => !product.isAvailable).length,
    },
  };
}

function buildMerchantOrderWhere(storeId: string, filters: OrderListFilters): Prisma.OrderWhereInput {
  const where: Prisma.OrderWhereInput = { storeId };

  if (filters.status) {
    where.status = filters.status;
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
    ];
  }

  return where;
}
