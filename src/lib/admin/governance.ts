import { DomainError } from "@/lib/domain-error";
import { validateMoneyCents } from "@/lib/stores/management";

export const userRoles = ["CUSTOMER", "MERCHANT_OWNER", "MERCHANT_STAFF", "COURIER", "ADMIN"] as const;
export type AdminUserRole = (typeof userRoles)[number];

export const editablePlatformSettings = [
  "platform.public_name",
  "support.whatsapp",
  "support.email",
  "finance.default_commission_percent",
  "finance.default_service_fee",
  "payment.platform_pix_key",
  "payment.pix_manual_message",
  "operations.closed_store_policy",
  "operations.public_merchant_signup",
] as const;

export const sensitivePlatformSettings = ["payment.platform_pix_key"] as const;

export function isSensitivePlatformSetting(key: string) {
  return sensitivePlatformSettings.includes(key as (typeof sensitivePlatformSettings)[number]);
}

export function validateUserRole(role: string): asserts role is AdminUserRole {
  if (!userRoles.includes(role as AdminUserRole)) {
    throw new DomainError("VALIDATION_ERROR", "Papel de usuario invalido.");
  }
}

export function validateAdminUserInput(input: {
  name: string;
  email?: string | null;
  phone: string;
  role: string;
  temporaryPassword?: string | null;
}) {
  if (input.name.trim().length < 2) {
    throw new DomainError("VALIDATION_ERROR", "Nome do usuario e obrigatorio.");
  }

  if (input.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email)) {
    throw new DomainError("VALIDATION_ERROR", "Email invalido.");
  }

  if (input.phone.trim().length < 8) {
    throw new DomainError("VALIDATION_ERROR", "Telefone e obrigatorio.");
  }

  validateUserRole(input.role);

  if (input.temporaryPassword && input.temporaryPassword.length < 8) {
    throw new DomainError("VALIDATION_ERROR", "Senha temporaria deve ter pelo menos 8 caracteres.");
  }

  return true;
}

export function assertCanChangeAdminCount(input: {
  currentRole: AdminUserRole;
  nextRole: AdminUserRole;
  currentIsActive: boolean;
  nextIsActive: boolean;
  activeAdminCount: number;
  targetUserId: string;
  actorId: string;
}) {
  const removesAdminRole = input.currentRole === "ADMIN" && input.nextRole !== "ADMIN";
  const deactivatesAdmin = input.currentRole === "ADMIN" && input.currentIsActive && !input.nextIsActive;

  if ((removesAdminRole || deactivatesAdmin) && input.activeAdminCount <= 1) {
    throw new DomainError("VALIDATION_ERROR", "Nao e permitido deixar o sistema sem ADMIN ativo.");
  }

  if (input.targetUserId === input.actorId && (removesAdminRole || deactivatesAdmin) && input.activeAdminCount <= 1) {
    throw new DomainError("VALIDATION_ERROR", "Admin nao pode remover o proprio acesso se for o ultimo ADMIN ativo.");
  }

  return true;
}

export function validateCityInput(input: { name: string; state: string }) {
  if (input.name.trim().length < 2) {
    throw new DomainError("VALIDATION_ERROR", "Nome da cidade e obrigatorio.");
  }

  if (!/^[A-Z]{2}$/.test(input.state.trim().toUpperCase())) {
    throw new DomainError("VALIDATION_ERROR", "Estado deve usar UF com 2 letras.");
  }

  return true;
}

export function validateNeighborhoodInput(input: {
  cityIsActive: boolean;
  name: string;
  deliveryBaseFee: number;
  minOrderExtra: number;
  estimatedDeliveryMinutes: number;
  isActive: boolean;
  sortOrder: number;
}) {
  if (input.name.trim().length < 2) {
    throw new DomainError("VALIDATION_ERROR", "Nome do bairro e obrigatorio.");
  }

  if (input.isActive && !input.cityIsActive) {
    throw new DomainError("VALIDATION_ERROR", "Bairro ativo exige cidade ativa.");
  }

  validateMoneyCents(input.deliveryBaseFee, "Taxa de entrega");
  validateMoneyCents(input.minOrderExtra, "Pedido minimo adicional");

  if (!Number.isInteger(input.estimatedDeliveryMinutes) || input.estimatedDeliveryMinutes < 0 || input.estimatedDeliveryMinutes > 240) {
    throw new DomainError("VALIDATION_ERROR", "Tempo adicional de entrega invalido.");
  }

  if (!Number.isInteger(input.sortOrder) || input.sortOrder < 0) {
    throw new DomainError("VALIDATION_ERROR", "Ordem invalida.");
  }

  return true;
}

export function validateGlobalCategoryInput(input: { name: string; slug: string; sortOrder: number }) {
  if (input.name.trim().length < 2) {
    throw new DomainError("VALIDATION_ERROR", "Nome da categoria e obrigatorio.");
  }

  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(input.slug)) {
    throw new DomainError("VALIDATION_ERROR", "Slug da categoria invalido.");
  }

  if (!Number.isInteger(input.sortOrder) || input.sortOrder < 0) {
    throw new DomainError("VALIDATION_ERROR", "Ordem da categoria invalida.");
  }

  return true;
}

export function validatePlatformSetting(input: { key: string; value: string }) {
  if (!/^[a-z0-9_.-]+$/.test(input.key)) {
    throw new DomainError("VALIDATION_ERROR", "Chave de configuracao invalida.");
  }

  if (!editablePlatformSettings.includes(input.key as (typeof editablePlatformSettings)[number])) {
    throw new DomainError("VALIDATION_ERROR", "Chave de configuracao nao editavel pelo painel.");
  }

  if (input.key.includes("commission")) {
    const value = Number(input.value.replace(",", "."));
    if (!Number.isFinite(value) || value < 0 || value > 100) {
      throw new DomainError("VALIDATION_ERROR", "Comissao padrao deve ficar entre 0 e 100.");
    }
  }

  if (input.key.includes("fee")) {
    const value = Number(input.value.replace(",", "."));
    if (!Number.isFinite(value) || value < 0) {
      throw new DomainError("VALIDATION_ERROR", "Taxa nao pode ser negativa.");
    }
  }

  if (input.key === "support.email" && input.value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value)) {
    throw new DomainError("VALIDATION_ERROR", "Email de suporte invalido.");
  }

  if (input.key === "operations.closed_store_policy" && !["show_closed", "hide_closed"].includes(input.value)) {
    throw new DomainError("VALIDATION_ERROR", "Politica de loja fechada invalida.");
  }

  if (input.key === "operations.public_merchant_signup" && !["true", "false"].includes(input.value)) {
    throw new DomainError("VALIDATION_ERROR", "Cadastro publico de lojista deve ser true ou false.");
  }

  return true;
}
