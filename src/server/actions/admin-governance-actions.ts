"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { hashPassword } from "@/lib/auth/password";
import { getCurrentSessionUser } from "@/lib/auth/session";
import { getPrisma } from "@/lib/db/prisma";
import { DomainError } from "@/lib/domain-error";
import {
  assertCanChangeAdminCount,
  validateAdminUserInput,
  validateCityInput,
  validateGlobalCategoryInput,
  validateNeighborhoodInput,
  validatePlatformSetting,
  validateUserRole,
  isSensitivePlatformSetting,
  type AdminUserRole,
} from "@/lib/admin/governance";
import { slugify } from "@/lib/stores/management";
import { buildAuditLog } from "@/server/services/audit-log-service";

async function requireAdminActor() {
  const actor = await getCurrentSessionUser();
  if (!actor) {
    redirect("/login?next=/admin");
  }
  if (actor.role !== "ADMIN") {
    throw new DomainError("FORBIDDEN", "Apenas ADMIN pode executar esta acao.");
  }
  return actor;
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

async function ensureUniqueUser(input: { email?: string | null; phone: string; ignoreUserId?: string }) {
  const prisma = getPrisma();
  if (input.email) {
    const existingEmail = await prisma.user.findUnique({ where: { email: input.email } });
    if (existingEmail && existingEmail.id !== input.ignoreUserId) {
      throw new DomainError("VALIDATION_ERROR", "Email ja esta em uso.");
    }
  }
  const existingPhone = await prisma.user.findUnique({ where: { phone: input.phone } });
  if (existingPhone && existingPhone.id !== input.ignoreUserId) {
    throw new DomainError("VALIDATION_ERROR", "Telefone ja esta em uso.");
  }
}

export async function adminCreateUserAction(formData: FormData) {
  const actor = await requireAdminActor();
  const role = text(formData, "role");
  validateUserRole(role);
  const input = {
    name: text(formData, "name"),
    email: text(formData, "email").toLowerCase() || null,
    phone: text(formData, "phone"),
    role,
    temporaryPassword: text(formData, "temporaryPassword") || "VemDeBufalo@2026",
  };
  validateAdminUserInput(input);
  await ensureUniqueUser(input);

  const user = await getPrisma().user.create({
    data: {
      name: input.name,
      email: input.email,
      phone: input.phone,
      role: input.role,
      passwordHash: await hashPassword(input.temporaryPassword),
      isActive: true,
    },
  });

  await getPrisma().auditLog.create({
    data: buildAuditLog({
      actorId: actor.id,
      action: "ADMIN_USER_CREATED",
      entity: "User",
      entityId: user.id,
      metadata: { name: user.name, email: user.email, phone: user.phone, role: user.role },
    }),
  });

  revalidatePath("/admin/usuarios");
  redirect(`/admin/usuarios/${user.id}?created=1`);
}

export async function adminUpdateUserAction(formData: FormData) {
  const actor = await requireAdminActor();
  const userId = text(formData, "userId");
  const prisma = getPrisma();
  const before = await prisma.user.findUnique({ where: { id: userId } });
  if (!before) {
    redirect("/admin/usuarios");
  }

  const role = text(formData, "role");
  validateUserRole(role);
  const input = {
    name: text(formData, "name"),
    email: text(formData, "email").toLowerCase() || null,
    phone: text(formData, "phone"),
    role,
    temporaryPassword: text(formData, "temporaryPassword"),
  };
  validateAdminUserInput(input);
  await ensureUniqueUser({ ...input, ignoreUserId: userId });

  const activeAdminCount = await prisma.user.count({ where: { role: "ADMIN", isActive: true } });
  assertCanChangeAdminCount({
    currentRole: before.role as AdminUserRole,
    nextRole: input.role,
    currentIsActive: before.isActive,
    nextIsActive: bool(formData, "isActive"),
    activeAdminCount,
    targetUserId: before.id,
    actorId: actor.id,
  });

  const passwordHash = input.temporaryPassword ? await hashPassword(input.temporaryPassword) : undefined;
  const user = await prisma.user.update({
    where: { id: userId },
    data: {
      name: input.name,
      email: input.email,
      phone: input.phone,
      role: input.role,
      isActive: bool(formData, "isActive"),
      ...(passwordHash ? { passwordHash } : {}),
    },
  });

  await prisma.auditLog.create({
    data: buildAuditLog({
      actorId: actor.id,
      action: passwordHash ? "ADMIN_USER_UPDATED_WITH_PASSWORD_RESET" : "ADMIN_USER_UPDATED",
      entity: "User",
      entityId: user.id,
      metadata: {
        before: { name: before.name, email: before.email, phone: before.phone, role: before.role, isActive: before.isActive },
        after: { name: user.name, email: user.email, phone: user.phone, role: user.role, isActive: user.isActive },
        passwordReset: Boolean(passwordHash),
      },
    }),
  });

  revalidatePath("/admin/usuarios");
  redirect(`/admin/usuarios/${user.id}?updated=1`);
}

export async function adminUpsertStoreMemberAction(formData: FormData) {
  const actor = await requireAdminActor();
  const userId = text(formData, "userId");
  const storeId = text(formData, "storeId");
  const role = text(formData, "memberRole") as "OWNER" | "MANAGER" | "STAFF";
  if (!["OWNER", "MANAGER", "STAFF"].includes(role)) {
    throw new DomainError("VALIDATION_ERROR", "Papel de loja invalido.");
  }

  const prisma = getPrisma();
  const [user, store] = await Promise.all([
    prisma.user.findUnique({ where: { id: userId } }),
    prisma.store.findUnique({ where: { id: storeId } }),
  ]);
  if (!user || !store) {
    throw new DomainError("VALIDATION_ERROR", "Usuario ou loja inexistente.");
  }

  const membership = await prisma.storeMember.upsert({
    where: { storeId_userId: { storeId, userId } },
    update: { role },
    create: { storeId, userId, role },
  });

  const nextRole = role === "STAFF" ? "MERCHANT_STAFF" : "MERCHANT_OWNER";
  if (user.role !== "ADMIN") {
    await prisma.user.update({ where: { id: userId }, data: { role: nextRole } });
  }

  await prisma.auditLog.create({
    data: buildAuditLog({
      actorId: actor.id,
      action: "ADMIN_STORE_MEMBER_UPSERTED",
      entity: "StoreMember",
      entityId: membership.id,
      metadata: { userId, storeId, role },
    }),
  });

  revalidatePath(`/admin/usuarios/${userId}`);
  redirect(`/admin/usuarios/${userId}?storeLinked=1`);
}

export async function adminUpsertCourierAction(formData: FormData) {
  const actor = await requireAdminActor();
  const userId = text(formData, "userId");
  const cityId = text(formData, "cityId");
  const status = text(formData, "courierStatus") as "PENDING" | "ACTIVE" | "SUSPENDED" | "OFFLINE";
  if (!["PENDING", "ACTIVE", "SUSPENDED", "OFFLINE"].includes(status)) {
    throw new DomainError("VALIDATION_ERROR", "Status de entregador invalido.");
  }

  const prisma = getPrisma();
  const [user, city] = await Promise.all([
    prisma.user.findUnique({ where: { id: userId } }),
    prisma.city.findUnique({ where: { id: cityId } }),
  ]);
  if (!user || !city) {
    throw new DomainError("VALIDATION_ERROR", "Usuario ou cidade inexistente.");
  }

  const courier = await prisma.courier.upsert({
    where: { userId },
    update: { cityId, status, vehicleType: text(formData, "vehicleType") || null, phone: text(formData, "courierPhone") || user.phone },
    create: { userId, cityId, status, vehicleType: text(formData, "vehicleType") || null, phone: text(formData, "courierPhone") || user.phone },
  });

  if (user.role !== "ADMIN") {
    await prisma.user.update({ where: { id: userId }, data: { role: "COURIER" } });
  }

  await prisma.auditLog.create({
    data: buildAuditLog({
      actorId: actor.id,
      action: "ADMIN_COURIER_UPSERTED",
      entity: "Courier",
      entityId: courier.id,
      metadata: { userId, cityId, status },
    }),
  });

  revalidatePath(`/admin/usuarios/${userId}`);
  redirect(`/admin/usuarios/${userId}?courierLinked=1`);
}

export async function adminUpsertCityAction(formData: FormData) {
  const actor = await requireAdminActor();
  const cityId = text(formData, "cityId");
  const input = { name: text(formData, "name"), state: text(formData, "state").toUpperCase() || "PA", isActive: bool(formData, "isActive") };
  validateCityInput(input);
  const prisma = getPrisma();

  if (!input.isActive && cityId) {
    const activeStores = await prisma.store.count({ where: { cityId, status: "ACTIVE" } });
    if (activeStores > 0) {
      throw new DomainError("VALIDATION_ERROR", "Nao desative cidade com lojas ativas.");
    }
  }

  const city = cityId
    ? await prisma.city.update({ where: { id: cityId }, data: input })
    : await prisma.city.create({ data: input });

  await prisma.auditLog.create({
    data: buildAuditLog({
      actorId: actor.id,
      action: cityId ? "ADMIN_CITY_UPDATED" : "ADMIN_CITY_CREATED",
      entity: "City",
      entityId: city.id,
      metadata: input,
    }),
  });

  revalidatePath("/admin/cidades");
  revalidatePath("/delivery");
  redirect("/admin/cidades?updated=1");
}

export async function adminUpsertNeighborhoodAction(formData: FormData) {
  const actor = await requireAdminActor();
  const neighborhoodId = text(formData, "neighborhoodId");
  const cityId = text(formData, "cityId");
  const prisma = getPrisma();
  const city = await prisma.city.findUnique({ where: { id: cityId } });
  if (!city) {
    throw new DomainError("VALIDATION_ERROR", "Cidade nao encontrada.");
  }
  const input = {
    cityId,
    name: text(formData, "name"),
    deliveryBaseFee: moneyToCents(formData, "deliveryBaseFee"),
    minOrderExtra: moneyToCents(formData, "minOrderExtra"),
    estimatedDeliveryMinutes: int(formData, "estimatedDeliveryMinutes", 0),
    sortOrder: int(formData, "sortOrder", 0),
    isActive: bool(formData, "isActive"),
    cityIsActive: city.isActive,
  };
  validateNeighborhoodInput(input);
  const data = {
    cityId: input.cityId,
    name: input.name,
    deliveryBaseFee: input.deliveryBaseFee,
    minOrderExtra: input.minOrderExtra,
    estimatedDeliveryMinutes: input.estimatedDeliveryMinutes,
    sortOrder: input.sortOrder,
    isActive: input.isActive,
  };

  const neighborhood = neighborhoodId
    ? await prisma.neighborhood.update({ where: { id: neighborhoodId }, data })
    : await prisma.neighborhood.create({ data });

  await prisma.auditLog.create({
    data: buildAuditLog({
      actorId: actor.id,
      action: neighborhoodId ? "ADMIN_NEIGHBORHOOD_UPDATED" : "ADMIN_NEIGHBORHOOD_CREATED",
      entity: "Neighborhood",
      entityId: neighborhood.id,
      metadata: input,
    }),
  });

  revalidatePath("/admin/bairros");
  revalidatePath("/checkout");
  redirect("/admin/bairros?updated=1");
}

export async function adminUpsertGlobalCategoryAction(formData: FormData) {
  const actor = await requireAdminActor();
  const categoryId = text(formData, "categoryId");
  const name = text(formData, "name");
  const input = {
    name,
    slug: slugify(text(formData, "slug") || name),
    icon: text(formData, "icon") || null,
    sortOrder: int(formData, "sortOrder", 0),
    isActive: bool(formData, "isActive"),
  };
  validateGlobalCategoryInput(input);
  const prisma = getPrisma();
  const existing = await prisma.globalCategory.findUnique({ where: { slug: input.slug } });
  if (existing && existing.id !== categoryId) {
    throw new DomainError("VALIDATION_ERROR", "Slug de categoria ja existe.");
  }

  const category = categoryId
    ? await prisma.globalCategory.update({ where: { id: categoryId }, data: input })
    : await prisma.globalCategory.create({ data: input });

  await prisma.auditLog.create({
    data: buildAuditLog({
      actorId: actor.id,
      action: categoryId ? "ADMIN_GLOBAL_CATEGORY_UPDATED" : "ADMIN_GLOBAL_CATEGORY_CREATED",
      entity: "GlobalCategory",
      entityId: category.id,
      metadata: input,
    }),
  });

  revalidatePath("/admin/categorias");
  revalidatePath("/delivery");
  redirect("/admin/categorias?updated=1");
}

export async function adminUpsertPlatformSettingAction(formData: FormData) {
  const actor = await requireAdminActor();
  const input = { key: text(formData, "key"), value: text(formData, "value") };
  validatePlatformSetting(input);

  const setting = await getPrisma().platformSetting.upsert({
    where: { key: input.key },
    update: { value: input.value },
    create: { key: input.key, value: input.value },
  });

  await getPrisma().auditLog.create({
    data: buildAuditLog({
      actorId: actor.id,
      action: "ADMIN_PLATFORM_SETTING_UPSERTED",
      entity: "PlatformSetting",
      entityId: setting.id,
      metadata: { key: input.key, sensitive: isSensitivePlatformSetting(input.key) },
    }),
  });

  revalidatePath("/admin/configuracoes");
  redirect("/admin/configuracoes?updated=1");
}
