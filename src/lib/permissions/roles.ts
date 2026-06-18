import { requireUser, type SessionContext } from "@/lib/auth/session";
import { DomainError } from "@/lib/domain-error";

export function requireAdmin(context: SessionContext) {
  const user = requireUser(context);

  if (user.role !== "ADMIN") {
    throw new DomainError("FORBIDDEN", "Acesso restrito ao administrador.");
  }

  return user;
}

export function requireMerchantStoreAccess(context: SessionContext, storeId: string) {
  const user = requireUser(context);

  if (user.role === "ADMIN") {
    return user;
  }

  const isMerchant = user.role === "MERCHANT_OWNER" || user.role === "MERCHANT_STAFF";
  const hasStore = user.storeIds?.includes(storeId) ?? false;

  if (!isMerchant || !hasStore) {
    throw new DomainError("FORBIDDEN", "Usuário não tem acesso a esta loja.");
  }

  return user;
}

export function requireCourierAccess(context: SessionContext, courierId: string) {
  const user = requireUser(context);

  if (user.role === "ADMIN") {
    return user;
  }

  if (user.role !== "COURIER" || user.courierId !== courierId) {
    throw new DomainError("FORBIDDEN", "Entregador não tem acesso a esta entrega.");
  }

  return user;
}

export function canReadOrder(input: {
  userId?: string | null;
  storeId: string;
  courierId?: string | null;
  actor: {
    id: string;
    role: string;
    storeIds?: string[];
    courierId?: string;
  };
}) {
  if (input.actor.role === "ADMIN") {
    return true;
  }

  if (input.actor.role === "CUSTOMER") {
    return input.userId === input.actor.id;
  }

  if (input.actor.role === "MERCHANT_OWNER" || input.actor.role === "MERCHANT_STAFF") {
    return input.actor.storeIds?.includes(input.storeId) ?? false;
  }

  if (input.actor.role === "COURIER") {
    return input.courierId === input.actor.courierId;
  }

  return false;
}
