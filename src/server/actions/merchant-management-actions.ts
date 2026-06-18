"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getCurrentSessionUser } from "@/lib/auth/session";
import { hashPassword } from "@/lib/auth/password";
import { getPrisma } from "@/lib/db/prisma";
import { DomainError } from "@/lib/domain-error";
import { extractImageMetadata, normalizeImageUrl } from "@/lib/media/media";
import {
  assertMerchantCanManageStore,
  slugify,
  validateAdminStoreInput,
  validateAddonGroupInput,
  validateAddonOptionInput,
  validateProductCategory,
  validateProductInput,
  validateStoreSettings,
} from "@/lib/stores/management";
import { validateSchedule, validateScheduleIntervals } from "@/lib/stores/schedule";
import { buildAuditLog } from "@/server/services/audit-log-service";

function requireActor() {
  return getCurrentSessionUser().then((user) => {
    if (!user) {
      redirect("/login?next=/lojista");
    }
    return user;
  });
}

function text(formData: FormData, key: string) {
  return String(formData.get(key) ?? "").trim();
}

function bool(formData: FormData, key: string) {
  return formData.get(key) === "on";
}

function int(formData: FormData, key: string, fallback = 0) {
  const raw = text(formData, key);
  if (!raw) {
    return fallback;
  }
  const parsed = Number.parseInt(raw, 10);
  if (!Number.isFinite(parsed)) {
    throw new DomainError("VALIDATION_ERROR", `${key} invalido.`);
  }
  return parsed;
}

function moneyToCents(formData: FormData, key: string, fallback = 0) {
  const raw = text(formData, key).replace(",", ".");
  if (!raw) {
    return fallback;
  }
  const parsed = Number(raw);
  if (!Number.isFinite(parsed)) {
    throw new DomainError("VALIDATION_ERROR", `${key} invalido.`);
  }
  return Math.round(parsed * 100);
}

function percent(formData: FormData, key: string, fallback = 0) {
  const raw = text(formData, key).replace(",", ".");
  if (!raw) {
    return fallback;
  }
  const parsed = Number(raw);
  if (!Number.isFinite(parsed)) {
    throw new DomainError("VALIDATION_ERROR", `${key} invalido.`);
  }
  return parsed > 1 ? parsed / 100 : parsed;
}

async function requireManagedStore(storeId: string) {
  const actor = await requireActor();
  assertMerchantCanManageStore(actor, storeId);
  return actor;
}

function revalidateStorePaths(slug?: string) {
  revalidatePath("/delivery");
  revalidatePath("/checkout");
  revalidatePath("/lojista");
  revalidatePath("/lojista/configuracoes");
  revalidatePath("/lojista/horarios");
  revalidatePath("/lojista/categorias");
  revalidatePath("/lojista/produtos");
  if (slug) {
    revalidatePath(`/lojas/${slug}`);
  }
}

export async function updateMerchantStoreSettingsAction(formData: FormData) {
  const storeId = text(formData, "storeId");
  const actor = await requireManagedStore(storeId);
  const prisma = getPrisma();
  const store = await prisma.store.findUnique({ where: { id: storeId } });

  if (!store) {
    redirect("/lojista");
  }

  const data = {
    name: text(formData, "name"),
    description: text(formData, "description") || null,
    phone: text(formData, "phone") || null,
    whatsapp: text(formData, "whatsapp") || null,
    logoUrl: normalizeImageUrl(text(formData, "logoUrl")),
    coverUrl: normalizeImageUrl(text(formData, "coverUrl")),
    minOrderValue: moneyToCents(formData, "minOrderValue"),
    avgPrepTimeMinutes: int(formData, "avgPrepTimeMinutes", 30),
    pixKey: text(formData, "pixKey") || null,
    acceptsPixManual: bool(formData, "acceptsPixManual"),
    acceptsCash: bool(formData, "acceptsCash"),
    acceptsCardOnDelivery: bool(formData, "acceptsCardOnDelivery"),
    acceptsOnlinePayment: false,
    serviceMode: bool(formData, "acceptsDelivery") && bool(formData, "acceptsPickup")
      ? "DELIVERY_AND_PICKUP"
      : bool(formData, "acceptsPickup")
        ? "PICKUP"
        : "DELIVERY",
    isOpen: bool(formData, "isOpen"),
  } as const;

  validateStoreSettings(data);

  await prisma.$transaction([
    prisma.store.update({ where: { id: store.id }, data }),
    ...(data.logoUrl && data.logoUrl !== store.logoUrl
      ? [
          prisma.mediaAsset.create({
            data: { actorId: actor.id, storeId: store.id, type: "STORE_LOGO", url: data.logoUrl, ...extractImageMetadata(data.logoUrl) },
          }),
        ]
      : []),
    ...(data.coverUrl && data.coverUrl !== store.coverUrl
      ? [
          prisma.mediaAsset.create({
            data: { actorId: actor.id, storeId: store.id, type: "STORE_COVER", url: data.coverUrl, ...extractImageMetadata(data.coverUrl) },
          }),
        ]
      : []),
    prisma.auditLog.create({
      data: buildAuditLog({
        actorId: actor.id,
        action: "STORE_SETTINGS_UPDATED",
        entity: "Store",
        entityId: store.id,
        metadata: {
          before: {
            name: store.name,
            logoUrl: store.logoUrl,
            coverUrl: store.coverUrl,
            minOrderValue: store.minOrderValue,
            avgPrepTimeMinutes: store.avgPrepTimeMinutes,
            isOpen: store.isOpen,
          },
          after: data,
        },
      }),
    }),
  ]);

  revalidateStorePaths(store.slug);
  redirect("/lojista/configuracoes?updated=1");
}

export async function toggleStoreOpenAction(formData: FormData) {
  const storeId = text(formData, "storeId");
  const isOpen = text(formData, "isOpen") === "true";
  const actor = await requireManagedStore(storeId);
  const prisma = getPrisma();
  const store = await prisma.store.update({ where: { id: storeId }, data: { isOpen } });

  await prisma.auditLog.create({
    data: buildAuditLog({
      actorId: actor.id,
      action: isOpen ? "STORE_OPENED_MANUALLY" : "STORE_CLOSED_MANUALLY",
      entity: "Store",
      entityId: store.id,
      metadata: { isOpen },
    }),
  });

  revalidateStorePaths(store.slug);
  redirect("/lojista/configuracoes?openStatus=updated");
}

export async function upsertStoreScheduleAction(formData: FormData) {
  const storeId = text(formData, "storeId");
  const actor = await requireManagedStore(storeId);
  const input = {
    weekday: int(formData, "weekday"),
    openTime: text(formData, "openTime") || "08:00",
    closeTime: text(formData, "closeTime") || "18:00",
    isClosed: bool(formData, "isClosed"),
  };
  validateSchedule(input);

  const prisma = getPrisma();
  const store = await prisma.store.findUnique({ where: { id: storeId }, select: { id: true, slug: true } });
  if (!store) {
    redirect("/lojista");
  }

  const scheduleId = text(formData, "scheduleId");
  const sameDaySchedules = await prisma.storeSchedule.findMany({
    where: { storeId, weekday: input.weekday, ...(scheduleId ? { NOT: { id: scheduleId } } : {}) },
  });
  validateScheduleIntervals([...sameDaySchedules, input]);

  const schedule = scheduleId
    ? await prisma.storeSchedule.update({ where: { id: scheduleId }, data: input })
    : await prisma.storeSchedule.create({ data: { storeId, ...input } });

  await prisma.auditLog.create({
    data: buildAuditLog({
      actorId: actor.id,
      action: "STORE_SCHEDULE_UPSERTED",
      entity: "StoreSchedule",
      entityId: schedule.id,
      metadata: input,
    }),
  });

  revalidateStorePaths(store.slug);
  redirect("/lojista/horarios?updated=1");
}

export async function deleteStoreScheduleAction(formData: FormData) {
  const scheduleId = text(formData, "scheduleId");
  const prisma = getPrisma();
  const schedule = await prisma.storeSchedule.findUnique({ where: { id: scheduleId }, include: { store: true } });
  if (!schedule) {
    redirect("/lojista/horarios");
  }
  const actor = await requireManagedStore(schedule.storeId);

  await prisma.$transaction([
    prisma.storeSchedule.delete({ where: { id: schedule.id } }),
    prisma.auditLog.create({
      data: buildAuditLog({
        actorId: actor.id,
        action: "STORE_SCHEDULE_DELETED",
        entity: "StoreSchedule",
        entityId: schedule.id,
        metadata: { weekday: schedule.weekday, openTime: schedule.openTime, closeTime: schedule.closeTime },
      }),
    }),
  ]);

  revalidateStorePaths(schedule.store.slug);
  redirect("/lojista/horarios?deleted=1");
}

export async function createProductCategoryAction(formData: FormData) {
  const storeId = text(formData, "storeId");
  const actor = await requireManagedStore(storeId);
  const input = { name: text(formData, "name"), sortOrder: int(formData, "sortOrder", 0) };
  validateProductCategory(input);

  const prisma = getPrisma();
  const existing = await prisma.productCategory.findFirst({
    where: { storeId, name: { equals: input.name, mode: "insensitive" } },
  });
  if (existing) {
    throw new DomainError("VALIDATION_ERROR", "Categoria ja existe nesta loja.");
  }

  const category = await prisma.productCategory.create({ data: { storeId, ...input } });
  await prisma.auditLog.create({
    data: buildAuditLog({
      actorId: actor.id,
      action: "PRODUCT_CATEGORY_CREATED",
      entity: "ProductCategory",
      entityId: category.id,
      metadata: input,
    }),
  });

  revalidatePath("/lojista/categorias");
  revalidatePath("/lojista/produtos");
  redirect("/lojista/categorias?created=1");
}

export async function updateProductCategoryAction(formData: FormData) {
  const categoryId = text(formData, "categoryId");
  const prisma = getPrisma();
  const category = await prisma.productCategory.findUnique({ where: { id: categoryId }, include: { store: true } });
  if (!category) {
    redirect("/lojista/categorias");
  }
  const actor = await requireManagedStore(category.storeId);
  const input = {
    name: text(formData, "name"),
    sortOrder: int(formData, "sortOrder", category.sortOrder),
    isActive: bool(formData, "isActive"),
  };
  validateProductCategory(input);

  await prisma.$transaction([
    prisma.productCategory.update({ where: { id: category.id }, data: input }),
    prisma.auditLog.create({
      data: buildAuditLog({
        actorId: actor.id,
        action: "PRODUCT_CATEGORY_UPDATED",
        entity: "ProductCategory",
        entityId: category.id,
        metadata: { before: { name: category.name, isActive: category.isActive }, after: input },
      }),
    }),
  ]);

  revalidateStorePaths(category.store.slug);
  redirect("/lojista/categorias?updated=1");
}

async function uniqueProductSlug(storeId: string, name: string, productId?: string) {
  const prisma = getPrisma();
  const base = slugify(name);
  for (let index = 0; index < 20; index += 1) {
    const slug = index === 0 ? base : `${base}-${index + 1}`;
    const existing = await prisma.product.findFirst({ where: { storeId, slug } });
    if (!existing || existing.id === productId) {
      return slug;
    }
  }
  return `${base}-${Date.now()}`;
}

export async function createProductAction(formData: FormData) {
  const storeId = text(formData, "storeId");
  const actor = await requireManagedStore(storeId);
  const categoryId = text(formData, "categoryId");
  const prisma = getPrisma();
  const category = await prisma.productCategory.findUnique({ where: { id: categoryId } });
  const price = moneyToCents(formData, "price");
  const promoRaw = text(formData, "promoPrice");
  const promoPrice = promoRaw ? moneyToCents(formData, "promoPrice") : null;
  const input = {
    name: text(formData, "name"),
    description: text(formData, "description") || null,
    price,
    promoPrice,
    imageUrl: normalizeImageUrl(text(formData, "imageUrl")),
    categoryId,
    isAvailable: bool(formData, "isAvailable"),
    ageRestricted: bool(formData, "ageRestricted"),
    categoryBelongsToStore: category?.storeId === storeId,
  };
  validateProductInput(input);

  const product = await prisma.product.create({
    data: {
      storeId,
      categoryId,
      name: input.name,
      slug: await uniqueProductSlug(storeId, input.name),
      description: input.description,
      price: input.price,
      promoPrice: input.promoPrice,
      imageUrl: input.imageUrl,
      isAvailable: input.isAvailable,
      ageRestricted: input.ageRestricted,
    },
  });

  await prisma.$transaction([
    ...(product.imageUrl
      ? [
          prisma.mediaAsset.create({
            data: {
              actorId: actor.id,
              storeId,
              productId: product.id,
              type: "PRODUCT_IMAGE",
              url: product.imageUrl,
              ...extractImageMetadata(product.imageUrl),
            },
          }),
        ]
      : []),
    prisma.auditLog.create({
      data: buildAuditLog({
        actorId: actor.id,
        action: "PRODUCT_CREATED",
        entity: "Product",
        entityId: product.id,
        metadata: input,
      }),
    }),
  ]);

  revalidatePath("/lojista/produtos");
  redirect(`/lojista/produtos/${product.id}?created=1`);
}

export async function updateProductAction(formData: FormData) {
  const productId = text(formData, "productId");
  const prisma = getPrisma();
  const product = await prisma.product.findUnique({ where: { id: productId }, include: { store: true } });
  if (!product) {
    redirect("/lojista/produtos");
  }
  const actor = await requireManagedStore(product.storeId);
  const categoryId = text(formData, "categoryId");
  const category = await prisma.productCategory.findUnique({ where: { id: categoryId } });
  const price = moneyToCents(formData, "price");
  const promoRaw = text(formData, "promoPrice");
  const promoPrice = promoRaw ? moneyToCents(formData, "promoPrice") : null;
  const input = {
    name: text(formData, "name"),
    description: text(formData, "description") || null,
    price,
    promoPrice,
    imageUrl: normalizeImageUrl(text(formData, "imageUrl")),
    categoryId,
    isAvailable: bool(formData, "isAvailable"),
    ageRestricted: bool(formData, "ageRestricted"),
    categoryBelongsToStore: category?.storeId === product.storeId,
  };
  validateProductInput(input);

  await prisma.$transaction([
    prisma.product.update({
      where: { id: product.id },
      data: {
        name: input.name,
        description: input.description,
        price: input.price,
        promoPrice: input.promoPrice,
        imageUrl: input.imageUrl,
        isAvailable: input.isAvailable,
        ageRestricted: input.ageRestricted,
        category: { connect: { id: input.categoryId } },
        slug: await uniqueProductSlug(product.storeId, input.name, product.id),
      },
    }),
    ...(input.imageUrl && input.imageUrl !== product.imageUrl
      ? [
          prisma.mediaAsset.create({
            data: {
              actorId: actor.id,
              storeId: product.storeId,
              productId: product.id,
              type: "PRODUCT_IMAGE",
              url: input.imageUrl,
              ...extractImageMetadata(input.imageUrl),
            },
          }),
        ]
      : []),
    prisma.auditLog.create({
      data: buildAuditLog({
        actorId: actor.id,
        action: "PRODUCT_UPDATED",
        entity: "Product",
        entityId: product.id,
        metadata: {
          before: {
            name: product.name,
            price: product.price,
            promoPrice: product.promoPrice,
            isAvailable: product.isAvailable,
            ageRestricted: product.ageRestricted,
          },
          after: input,
        },
      }),
    }),
  ]);

  revalidateStorePaths(product.store.slug);
  redirect(`/lojista/produtos/${product.id}?updated=1`);
}

export async function createAddonGroupAction(formData: FormData) {
  const productId = text(formData, "productId");
  const prisma = getPrisma();
  const product = await prisma.product.findUnique({ where: { id: productId } });
  if (!product) {
    redirect("/lojista/produtos");
  }
  const actor = await requireManagedStore(product.storeId);
  const input = {
    name: text(formData, "name"),
    isActive: true,
    required: bool(formData, "required"),
    minSelect: int(formData, "minSelect", 0),
    maxSelect: int(formData, "maxSelect", 1),
  };
  validateAddonGroupInput(input);

  const group = await prisma.addonGroup.create({ data: { productId, ...input } });
  await prisma.auditLog.create({
    data: buildAuditLog({
      actorId: actor.id,
      action: "ADDON_GROUP_CREATED",
      entity: "AddonGroup",
      entityId: group.id,
      metadata: input,
    }),
  });

  revalidatePath(`/lojista/produtos/${productId}`);
  redirect(`/lojista/produtos/${productId}?addonGroup=created`);
}

export async function updateAddonGroupAction(formData: FormData) {
  const groupId = text(formData, "addonGroupId");
  const prisma = getPrisma();
  const group = await prisma.addonGroup.findUnique({ where: { id: groupId }, include: { product: true } });
  if (!group) {
    redirect("/lojista/produtos");
  }
  const actor = await requireManagedStore(group.product.storeId);
  const input = {
    name: text(formData, "name"),
    isActive: bool(formData, "isActive"),
    required: bool(formData, "required"),
    minSelect: int(formData, "minSelect", 0),
    maxSelect: int(formData, "maxSelect", 1),
  };
  validateAddonGroupInput(input);

  await prisma.$transaction([
    prisma.addonGroup.update({ where: { id: group.id }, data: input }),
    prisma.auditLog.create({
      data: buildAuditLog({
        actorId: actor.id,
        action: "ADDON_GROUP_UPDATED",
        entity: "AddonGroup",
        entityId: group.id,
        metadata: input,
      }),
    }),
  ]);

  revalidatePath(`/lojista/produtos/${group.productId}`);
  redirect(`/lojista/produtos/${group.productId}?addonGroup=updated`);
}

export async function createAddonOptionAction(formData: FormData) {
  const addonGroupId = text(formData, "addonGroupId");
  const prisma = getPrisma();
  const group = await prisma.addonGroup.findUnique({ where: { id: addonGroupId }, include: { product: true } });
  if (!group) {
    redirect("/lojista/produtos");
  }
  const actor = await requireManagedStore(group.product.storeId);
  const input = { name: text(formData, "name"), price: moneyToCents(formData, "price") };
  validateAddonOptionInput(input);

  const option = await prisma.addonOption.create({ data: { addonGroupId, ...input } });
  await prisma.auditLog.create({
    data: buildAuditLog({
      actorId: actor.id,
      action: "ADDON_OPTION_CREATED",
      entity: "AddonOption",
      entityId: option.id,
      metadata: input,
    }),
  });

  revalidatePath(`/lojista/produtos/${group.productId}`);
  redirect(`/lojista/produtos/${group.productId}?addonOption=created`);
}

export async function updateAddonOptionAction(formData: FormData) {
  const optionId = text(formData, "addonOptionId");
  const prisma = getPrisma();
  const option = await prisma.addonOption.findUnique({
    where: { id: optionId },
    include: { addonGroup: { include: { product: true } } },
  });
  if (!option) {
    redirect("/lojista/produtos");
  }
  const actor = await requireManagedStore(option.addonGroup.product.storeId);
  const input = {
    name: text(formData, "name"),
    price: moneyToCents(formData, "price"),
    isAvailable: bool(formData, "isAvailable"),
  };
  validateAddonOptionInput(input);

  await prisma.$transaction([
    prisma.addonOption.update({ where: { id: option.id }, data: input }),
    prisma.auditLog.create({
      data: buildAuditLog({
        actorId: actor.id,
        action: "ADDON_OPTION_UPDATED",
        entity: "AddonOption",
        entityId: option.id,
        metadata: input,
      }),
    }),
  ]);

  revalidatePath(`/lojista/produtos/${option.addonGroup.productId}`);
  redirect(`/lojista/produtos/${option.addonGroup.productId}?addonOption=updated`);
}

export async function adminUpdateStoreAction(formData: FormData) {
  const actor = await requireActor();
  if (actor.role !== "ADMIN") {
    throw new DomainError("FORBIDDEN", "Apenas admin altera status e comissao de lojas.");
  }

  const storeId = text(formData, "storeId");
  const status = text(formData, "status") as "PENDING" | "ACTIVE" | "SUSPENDED";
  const commissionRate = Number(text(formData, "commissionRate").replace(",", "."));

  if (!["PENDING", "ACTIVE", "SUSPENDED"].includes(status)) {
    throw new DomainError("VALIDATION_ERROR", "Status de loja invalido.");
  }

  if (!Number.isFinite(commissionRate) || commissionRate < 0 || commissionRate > 1) {
    throw new DomainError("VALIDATION_ERROR", "Comissao deve ficar entre 0 e 100%.");
  }

  const prisma = getPrisma();
  const before = await prisma.store.findUnique({ where: { id: storeId }, include: { city: true } });
  if (!before) {
    redirect("/admin/lojas");
  }

  if (status === "ACTIVE" && !before.city.isActive) {
    throw new DomainError("VALIDATION_ERROR", "Loja ativa exige cidade ativa.");
  }

  await prisma.$transaction([
    prisma.store.update({ where: { id: storeId }, data: { status, commissionRate } }),
    prisma.auditLog.create({
      data: buildAuditLog({
        actorId: actor.id,
        action: "ADMIN_STORE_UPDATED",
        entity: "Store",
        entityId: storeId,
        metadata: {
          before: { status: before.status, commissionRate: before.commissionRate.toString() },
          after: { status, commissionRate },
        },
      }),
    }),
  ]);

  revalidateStorePaths(before.slug);
  revalidatePath("/admin/lojas");
  redirect("/admin/lojas?updated=1");
}

async function resolveStoreOwner(formData: FormData) {
  const prisma = getPrisma();
  const ownerId = text(formData, "ownerId");
  if (ownerId) {
    const owner = await prisma.user.findUnique({ where: { id: ownerId } });
    if (!owner) {
      throw new DomainError("VALIDATION_ERROR", "Dono selecionado nao existe.");
    }
    return owner;
  }

  const ownerEmail = text(formData, "ownerEmail").toLowerCase();
  const ownerName = text(formData, "ownerName");
  const ownerPhone = text(formData, "ownerPhone");
  const temporaryPassword = text(formData, "temporaryPassword") || "VemDeBufalo@2026";

  if (!ownerEmail || !ownerName || !ownerPhone) {
    throw new DomainError("VALIDATION_ERROR", "Informe dono existente ou dados basicos do novo dono.");
  }

  const existing = await prisma.user.findUnique({ where: { email: ownerEmail } });
  if (existing) {
    if (existing.role !== "ADMIN" && existing.role !== "MERCHANT_OWNER" && existing.role !== "MERCHANT_STAFF") {
      return prisma.user.update({ where: { id: existing.id }, data: { role: "MERCHANT_OWNER" } });
    }
    return existing;
  }

  return prisma.user.create({
    data: {
      name: ownerName,
      email: ownerEmail,
      phone: ownerPhone,
      role: "MERCHANT_OWNER",
      passwordHash: await hashPassword(temporaryPassword),
    },
  });
}

function storeFormInput(formData: FormData, ownerId: string) {
  const acceptsDelivery = bool(formData, "acceptsDelivery");
  const acceptsPickup = bool(formData, "acceptsPickup");
  const name = text(formData, "name");
  const slug = slugify(text(formData, "slug") || name);

  return {
    ownerId,
    cityId: text(formData, "cityId"),
    categoryId: text(formData, "categoryId"),
    name,
    slug,
    description: text(formData, "description") || null,
    phone: text(formData, "phone") || null,
    whatsapp: text(formData, "whatsapp") || null,
    document: text(formData, "document") || null,
    logoUrl: normalizeImageUrl(text(formData, "logoUrl")),
    coverUrl: normalizeImageUrl(text(formData, "coverUrl")),
    status: text(formData, "status") as "PENDING" | "ACTIVE" | "SUSPENDED",
    isOpen: bool(formData, "isOpen"),
    serviceMode: (acceptsDelivery && acceptsPickup ? "DELIVERY_AND_PICKUP" : acceptsPickup ? "PICKUP" : "DELIVERY") as
      | "DELIVERY"
      | "PICKUP"
      | "DELIVERY_AND_PICKUP",
    deliveryMode: (acceptsDelivery ? "OWN_DELIVERY" : "PICKUP_ONLY") as "OWN_DELIVERY" | "PICKUP_ONLY",
    minOrderValue: moneyToCents(formData, "minOrderValue"),
    avgPrepTimeMinutes: int(formData, "avgPrepTimeMinutes", 30),
    commissionRate: percent(formData, "commissionRate", 0.1),
    acceptsCash: bool(formData, "acceptsCash"),
    acceptsPixManual: bool(formData, "acceptsPixManual"),
    acceptsCardOnDelivery: bool(formData, "acceptsCardOnDelivery"),
    acceptsOnlinePayment: false,
    pixKey: text(formData, "pixKey") || null,
  };
}

export async function adminCreateStoreAction(formData: FormData) {
  const actor = await requireActor();
  if (actor.role !== "ADMIN") {
    throw new DomainError("FORBIDDEN", "Apenas admin cria lojas.");
  }

  const prisma = getPrisma();
  const owner = await resolveStoreOwner(formData);
  const input = storeFormInput(formData, owner.id);
  const city = await prisma.city.findUnique({ where: { id: input.cityId } });
  if (!city) {
    throw new DomainError("VALIDATION_ERROR", "Cidade nao encontrada.");
  }
  const inputForValidation = { ...input, cityIsActive: city.isActive };
  validateAdminStoreInput(inputForValidation);

  const existingSlug = await prisma.store.findUnique({ where: { slug: input.slug } });
  if (existingSlug) {
    throw new DomainError("VALIDATION_ERROR", "Slug ja esta em uso.");
  }

  const store = await prisma.store.create({ data: input });
  await prisma.$transaction([
    prisma.storeMember.upsert({
      where: { storeId_userId: { storeId: store.id, userId: owner.id } },
      update: { role: "OWNER" },
      create: { storeId: store.id, userId: owner.id, role: "OWNER" },
    }),
    ...(store.logoUrl
      ? [prisma.mediaAsset.create({ data: { actorId: actor.id, storeId: store.id, type: "STORE_LOGO", url: store.logoUrl, ...extractImageMetadata(store.logoUrl) } })]
      : []),
    ...(store.coverUrl
      ? [prisma.mediaAsset.create({ data: { actorId: actor.id, storeId: store.id, type: "STORE_COVER", url: store.coverUrl, ...extractImageMetadata(store.coverUrl) } })]
      : []),
    prisma.auditLog.create({
      data: buildAuditLog({
        actorId: actor.id,
        action: "ADMIN_STORE_CREATED",
        entity: "Store",
        entityId: store.id,
        metadata: { name: store.name, slug: store.slug, ownerId: owner.id, status: store.status },
      }),
    }),
  ]);

  revalidatePath("/admin/lojas");
  revalidatePath("/delivery");
  redirect(`/admin/lojas/${store.id}?created=1`);
}

export async function adminUpdateStoreDetailsAction(formData: FormData) {
  const actor = await requireActor();
  if (actor.role !== "ADMIN") {
    throw new DomainError("FORBIDDEN", "Apenas admin edita lojas.");
  }

  const storeId = text(formData, "storeId");
  const prisma = getPrisma();
  const before = await prisma.store.findUnique({ where: { id: storeId } });
  if (!before) {
    redirect("/admin/lojas");
  }

  const owner = await resolveStoreOwner(formData);
  const input = storeFormInput(formData, owner.id);
  const city = await prisma.city.findUnique({ where: { id: input.cityId } });
  if (!city) {
    throw new DomainError("VALIDATION_ERROR", "Cidade nao encontrada.");
  }
  validateAdminStoreInput({ ...input, cityIsActive: city.isActive });

  const existingSlug = await prisma.store.findUnique({ where: { slug: input.slug } });
  if (existingSlug && existingSlug.id !== storeId) {
    throw new DomainError("VALIDATION_ERROR", "Slug ja esta em uso.");
  }

  await prisma.$transaction([
    prisma.store.update({ where: { id: storeId }, data: input }),
    prisma.storeMember.upsert({
      where: { storeId_userId: { storeId, userId: owner.id } },
      update: { role: "OWNER" },
      create: { storeId, userId: owner.id, role: "OWNER" },
    }),
    ...(input.logoUrl && input.logoUrl !== before.logoUrl
      ? [prisma.mediaAsset.create({ data: { actorId: actor.id, storeId, type: "STORE_LOGO", url: input.logoUrl, ...extractImageMetadata(input.logoUrl) } })]
      : []),
    ...(input.coverUrl && input.coverUrl !== before.coverUrl
      ? [prisma.mediaAsset.create({ data: { actorId: actor.id, storeId, type: "STORE_COVER", url: input.coverUrl, ...extractImageMetadata(input.coverUrl) } })]
      : []),
    prisma.auditLog.create({
      data: buildAuditLog({
        actorId: actor.id,
        action: "ADMIN_STORE_DETAILS_UPDATED",
        entity: "Store",
        entityId: storeId,
        metadata: {
          before: { name: before.name, slug: before.slug, status: before.status, ownerId: before.ownerId, commissionRate: before.commissionRate.toString() },
          after: { name: input.name, slug: input.slug, status: input.status, ownerId: owner.id, commissionRate: input.commissionRate },
        },
      }),
    }),
  ]);

  revalidateStorePaths(before.slug);
  revalidateStorePaths(input.slug);
  revalidatePath("/admin/lojas");
  redirect(`/admin/lojas/${storeId}?updated=1`);
}
