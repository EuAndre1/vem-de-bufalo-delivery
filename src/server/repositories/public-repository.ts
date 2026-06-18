import { getPrisma } from "@/lib/db/prisma";
import { getPublicStoreCategoryName } from "@/lib/stores/category";
import { getStoreOperationalStatus } from "@/lib/stores/schedule";

export async function getDeliveryHomeData() {
  const prisma = getPrisma();
  const [cities, categories, stores, banners] = await Promise.all([
    prisma.city.findMany({ where: { isActive: true }, orderBy: { name: "asc" } }),
    prisma.globalCategory.findMany({ where: { isActive: true }, orderBy: { sortOrder: "asc" } }),
    prisma.store.findMany({
      where: { status: "ACTIVE", city: { isActive: true } },
      include: { city: true, category: true, schedules: true },
      orderBy: [{ isOpen: "desc" }, { name: "asc" }],
    }),
    prisma.banner.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
      take: 3,
    }),
  ]);

  return {
    cities,
    categories,
    stores: stores.map((store) => ({
      ...store,
      publicCategoryName: getPublicStoreCategoryName(store.category),
      isOpen: getStoreOperationalStatus({
        status: store.status,
        manualOpen: store.isOpen,
        schedules: store.schedules,
      }).canReceiveOrders,
    })),
    banners,
  };
}

export async function getStoreCatalogBySlug(slug: string) {
  return getPrisma().store.findUnique({
    where: { slug },
    include: {
      city: true,
      category: true,
      schedules: true,
      productCategories: {
        where: { isActive: true },
        orderBy: { sortOrder: "asc" },
        include: {
          products: {
            orderBy: { sortOrder: "asc" },
            include: {
              addonGroups: {
                where: { isActive: true },
                orderBy: { sortOrder: "asc" },
                include: { options: { where: { isAvailable: true }, orderBy: { sortOrder: "asc" } } },
              },
            },
          },
        },
      },
    },
  });
}
