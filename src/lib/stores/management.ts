import { DomainError } from "@/lib/domain-error";
import { normalizeImageUrl } from "@/lib/media/media";
import type { DomainUser } from "@/types/domain";

export function assertMerchantCanManageStore(user: DomainUser, storeId: string) {
  if (user.role === "ADMIN") {
    return true;
  }

  const isMerchant = user.role === "MERCHANT_OWNER" || user.role === "MERCHANT_STAFF";
  const hasStore = user.storeIds?.includes(storeId) ?? false;

  if (!isMerchant || !hasStore) {
    throw new DomainError("FORBIDDEN", "Lojista nao tem acesso a esta loja.");
  }

  return true;
}

export function assertAdmin(user: DomainUser) {
  if (user.role !== "ADMIN") {
    throw new DomainError("FORBIDDEN", "Acesso restrito ao admin.");
  }

  return true;
}

export function validateMoneyCents(value: number, field = "Valor") {
  if (!Number.isInteger(value) || value < 0) {
    throw new DomainError("VALIDATION_ERROR", `${field} nao pode ser negativo.`);
  }

  return value;
}

export function validateStoreSettings(input: {
  name: string;
  minOrderValue: number;
  avgPrepTimeMinutes: number;
  acceptsPixManual: boolean;
  acceptsCash: boolean;
  acceptsCardOnDelivery: boolean;
  acceptsOnlinePayment: boolean;
}) {
  if (input.name.trim().length < 2) {
    throw new DomainError("VALIDATION_ERROR", "Nome da loja e obrigatorio.");
  }

  validateMoneyCents(input.minOrderValue, "Pedido minimo");

  if (!Number.isInteger(input.avgPrepTimeMinutes) || input.avgPrepTimeMinutes < 1 || input.avgPrepTimeMinutes > 240) {
    throw new DomainError("VALIDATION_ERROR", "Tempo de preparo deve ficar entre 1 e 240 minutos.");
  }

  if (input.acceptsOnlinePayment) {
    throw new DomainError("VALIDATION_ERROR", "Pagamento online ainda nao esta habilitado na plataforma.");
  }

  if (!input.acceptsPixManual && !input.acceptsCash && !input.acceptsCardOnDelivery) {
    throw new DomainError("VALIDATION_ERROR", "A loja precisa aceitar ao menos uma forma de pagamento offline.");
  }

  return true;
}

export function validateAdminStoreInput(input: {
  name: string;
  slug: string;
  cityId: string;
  categoryId: string;
  ownerId: string;
  status: "PENDING" | "ACTIVE" | "SUSPENDED";
  commissionRate: number;
  minOrderValue: number;
  avgPrepTimeMinutes: number;
  acceptsPixManual: boolean;
  acceptsCash: boolean;
  acceptsCardOnDelivery: boolean;
  acceptsOnlinePayment: boolean;
  logoUrl?: string | null;
  coverUrl?: string | null;
  cityIsActive?: boolean;
}) {
  validateStoreSettings(input);

  if (!input.cityId) {
    throw new DomainError("VALIDATION_ERROR", "Cidade e obrigatoria.");
  }

  if (!input.categoryId) {
    throw new DomainError("VALIDATION_ERROR", "Categoria principal e obrigatoria.");
  }

  if (!input.ownerId && input.status === "ACTIVE") {
    throw new DomainError("VALIDATION_ERROR", "Loja ativa exige dono vinculado.");
  }

  if (input.status === "ACTIVE" && input.cityIsActive === false) {
    throw new DomainError("VALIDATION_ERROR", "Loja ativa exige cidade ativa.");
  }

  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(input.slug)) {
    throw new DomainError("VALIDATION_ERROR", "Slug deve conter apenas letras, numeros e hifens.");
  }

  if (!Number.isFinite(input.commissionRate) || input.commissionRate < 0 || input.commissionRate > 1) {
    throw new DomainError("VALIDATION_ERROR", "Comissao deve ficar entre 0 e 100%.");
  }

  normalizeImageUrl(input.logoUrl);
  normalizeImageUrl(input.coverUrl);

  return true;
}

export function validateProductCategory(input: { name: string; sortOrder: number }) {
  if (input.name.trim().length < 2) {
    throw new DomainError("VALIDATION_ERROR", "Nome da categoria e obrigatorio.");
  }

  if (!Number.isInteger(input.sortOrder) || input.sortOrder < 0) {
    throw new DomainError("VALIDATION_ERROR", "Ordem da categoria invalida.");
  }

  return true;
}

export function validateProductInput(input: {
  name: string;
  price: number;
  promoPrice?: number | null;
  categoryBelongsToStore: boolean;
  imageUrl?: string | null;
}) {
  if (input.name.trim().length < 2) {
    throw new DomainError("VALIDATION_ERROR", "Nome do produto e obrigatorio.");
  }

  validateMoneyCents(input.price, "Preco");

  if (input.promoPrice !== null && input.promoPrice !== undefined) {
    validateMoneyCents(input.promoPrice, "Preco promocional");
    if (input.promoPrice > input.price) {
      throw new DomainError("VALIDATION_ERROR", "Preco promocional deve ser menor ou igual ao preco normal.");
    }
  }

  if (!input.categoryBelongsToStore) {
    throw new DomainError("FORBIDDEN", "Categoria nao pertence a loja.");
  }

  normalizeImageUrl(input.imageUrl);

  return true;
}

export function validateAddonGroupInput(input: {
  name: string;
  required: boolean;
  minSelect: number;
  maxSelect: number;
}) {
  if (input.name.trim().length < 2) {
    throw new DomainError("VALIDATION_ERROR", "Nome do grupo de adicionais e obrigatorio.");
  }

  if (!Number.isInteger(input.minSelect) || input.minSelect < 0) {
    throw new DomainError("VALIDATION_ERROR", "Minimo de adicionais invalido.");
  }

  if (!Number.isInteger(input.maxSelect) || input.maxSelect < input.minSelect) {
    throw new DomainError("VALIDATION_ERROR", "Maximo de adicionais deve ser maior ou igual ao minimo.");
  }

  if (input.required && input.minSelect < 1) {
    throw new DomainError("VALIDATION_ERROR", "Grupo obrigatorio exige minimo de pelo menos 1.");
  }

  return true;
}

export function validateAddonOptionInput(input: { name: string; price: number }) {
  if (input.name.trim().length < 2) {
    throw new DomainError("VALIDATION_ERROR", "Nome da opcao de adicional e obrigatorio.");
  }

  validateMoneyCents(input.price, "Preco do adicional");
  return true;
}

export function slugify(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60) || "item";
}
